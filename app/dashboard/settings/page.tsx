import { getUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { SettingsTabs } from '@/components/dashboard/settings-tabs'
import { createClient } from '@/lib/supabase/server'

export default async function SettingsPage() {
  const user = await getUser()
  if (!user) {
    redirect('/')
  }

  let expertProfile = null
  if (user.role === 'expert') {
    const supabase = await createClient()
    const { data } = await supabase
      .from('experts')
      .select('*')
      .eq('user_id', user.id)
      .single()
    expertProfile = data
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-gray-600">Manage your account and expert profile settings.</p>
      </div>
      <SettingsTabs user={user} expertProfile={expertProfile} />
    </div>
  )
}
