'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { UserDashboard } from '@/components/dashboard/user-dashboard'
import { ExpertDashboard } from '@/components/dashboard/expert-dashboard'
import { Loading } from '@/components/ui/loading'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function getUser() {
      try {
        const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
        
        if (authError || !authUser) {
          router.push('/')
          return
        }

        // First check if users table exists and is accessible
        console.log('Checking database connection and table access...')
        
        // Test basic connection
        const { data: testData, error: testError } = await supabase
          .from('users')
          .select('count')
          .limit(1)
        
        console.log('Database test result:', { testData, testError })
        
        // Get user profile from our users table
        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('*')
          .eq('id', authUser.id)
          .single()

        console.log('Profile query result:', { 
          profile, 
          profileError,
          authUserId: authUser.id,
          errorType: typeof profileError,
          errorKeys: profileError ? Object.keys(profileError) : null
        })

        // Handle no profile found (either error or null profile)
        if (!profile) {
          console.log('No profile found, creating new user profile...')
          
          const { data: newProfile, error: createError } = await supabase
            .from('users')
            .insert({
              id: authUser.id,
              email: authUser.email || '',
              name: authUser.user_metadata?.name || authUser.email || 'User',
              role: 'user',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })
            .select()
            .single()
          
          if (createError) {
            console.error('Profile creation failed:', createError)
            
            // Try one more time to fetch in case it was created by trigger
            const { data: retryProfile } = await supabase
              .from('users')
              .select('*')
              .eq('id', authUser.id)
              .single()
            
            if (retryProfile) {
              console.log('Found profile on retry:', retryProfile)
              setUser(retryProfile)
              return
            }
            
            router.push('/')
            return
          }
          
          console.log('Profile created successfully:', newProfile)
          setUser(newProfile)
          return
        }

        setUser(profile)
      } catch (error) {
        console.error('Dashboard error:', error)
        router.push('/')
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [router])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[50vh]">
        <Loading />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {user.role === 'expert' ? (
        <ExpertDashboard user={user} />
      ) : (
        <UserDashboard user={user} />
      )}
    </div>
  )
}
