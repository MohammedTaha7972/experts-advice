'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ProfileSettingsForm } from './profile-settings-form'
import { ExpertSettingsForm } from './expert-settings-form'
import { SecuritySettingsForm } from './security-settings-form'

interface SettingsTabsProps {
  user: {
    id: string
    name: string
    email: string
    role: 'user' | 'expert'
  }
  expertProfile: any
}

export function SettingsTabs({ user, expertProfile }: SettingsTabsProps) {
  return (
    <Tabs defaultValue="profile" className="w-full">
      <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 mb-6">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        {user.role === 'expert' && (
          <TabsTrigger value="expert">Expert Profile</TabsTrigger>
        )}
        <TabsTrigger value="security">Security</TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        <Card>
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>Update your personal information.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileSettingsForm user={user} />
          </CardContent>
        </Card>
      </TabsContent>

      {user.role === 'expert' && (
        <TabsContent value="expert">
          <Card>
            <CardHeader>
              <CardTitle>Expert Profile</CardTitle>
              <CardDescription>Manage your professional details.</CardDescription>
            </CardHeader>
            <CardContent>
              <ExpertSettingsForm expertProfile={expertProfile} userId={user.id} />
            </CardContent>
          </Card>
        </TabsContent>
      )}

      <TabsContent value="security">
        <Card>
          <CardHeader>
            <CardTitle>Security</CardTitle>
            <CardDescription>Change your password.</CardDescription>
          </CardHeader>
          <CardContent>
            <SecuritySettingsForm />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
