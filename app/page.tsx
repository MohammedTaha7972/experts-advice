'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
import { AuthForm } from '@/components/auth/auth-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, Video, Star, Shield } from 'lucide-react'

export default function Home() {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check if user is already logged in
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        router.push('/dashboard')
      } else {
        setLoading(false)
      }
    }

    checkUser()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
            Expert Advice Platform
          </h1>
          <p className="text-xl text-gray-700 dark:text-gray-300 mb-8">
            Connect with experts for personalized video consultations
          </p>
          
          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <Card className="text-center">
              <CardContent className="pt-6">
                <Users className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <h3 className="font-semibold mb-1">Expert Network</h3>
                <p className="text-sm text-gray-600">Connect with verified experts</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <Video className="h-8 w-8 mx-auto mb-2 text-emerald-600" />
                <h3 className="font-semibold mb-1">Video Calls</h3>
                <p className="text-sm text-gray-600">HD video consultations</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <Star className="h-8 w-8 mx-auto mb-2 text-green-500" />
                <h3 className="font-semibold mb-1">Reviews</h3>
                <p className="text-sm text-gray-600">Rate and review experts</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <Shield className="h-8 w-8 mx-auto mb-2 text-teal-600" />
                <h3 className="font-semibold mb-1">Secure</h3>
                <p className="text-sm text-gray-600">Safe and private platform</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Authentication Form */}
        <div className="max-w-md mx-auto">
          <AuthForm 
            mode={authMode} 
            onToggleMode={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')} 
          />
          
          {/* Signup Options */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 mb-4">Or create a new account:</p>
            <div className="space-y-2">
              <Button asChild className="w-full bg-green-600 hover:bg-green-700">
                <Link href="/signup/user">Join as User</Link>
              </Button>
              <Button asChild variant="outline" className="w-full border-green-600 text-green-600 hover:bg-green-50">
                <Link href="/signup/expert">Join as Expert</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Demo Info */}
        <div className="mt-12 text-center">
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="text-lg">Demo Credentials</CardTitle>
              <CardDescription>Use these credentials to test the platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <Badge className="bg-green-100 text-green-800 border-green-200">Expert Account</Badge>
                  <p><strong>Email:</strong> expert1@example.com</p>
                  <p><strong>Password:</strong> password123</p>
                  <p className="text-xs text-gray-500">Dr. Jane Expert - Technology Consultant</p>
                </div>
                <div className="space-y-2">
                  <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">User Account</Badge>
                  <p><strong>Email:</strong> user1@example.com</p>
                  <p><strong>Password:</strong> password123</p>
                  <p className="text-xs text-gray-500">John User - Regular User</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
