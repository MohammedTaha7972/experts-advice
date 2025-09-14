'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'

interface User {
  id: string
  name: string
  email: string
  role: 'user' | 'expert'
}

interface ExpertProfile {
  id: string
  user_id: string
  domain: string
  bio: string
  hourly_rate: number
  availability: string
}

interface ExpertProfileFormProps {
  user: User
  profile: ExpertProfile | null
  onSuccess: () => void
}

const domains = [
  'Software Development',
  'Digital Marketing',
  'Business Strategy',
  'Financial Planning',
  'Career Coaching',
  'Health & Fitness',
  'Legal Advice',
  'Design & Creative',
  'Education & Training',
  'Other'
]

export function ExpertProfileForm({ user, profile, onSuccess }: ExpertProfileFormProps) {
  const [formData, setFormData] = useState({
    domain: profile?.domain || '',
    bio: profile?.bio || '',
    hourly_rate: profile?.hourly_rate || 50,
    availability: profile?.availability || 'Available weekdays 9AM-5PM'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (profile) {
        // Update existing profile
        const { error } = await supabase
          .from('experts')
          .update({
            domain: formData.domain,
            bio: formData.bio,
            hourly_rate: formData.hourly_rate,
            availability: formData.availability,
            updated_at: new Date().toISOString()
          })
          .eq('id', profile.id)

        if (error) throw error
        toast.success('Profile updated successfully!')
      } else {
        // Create new profile
        const { error } = await supabase
          .from('experts')
          .insert({
            user_id: user.id,
            domain: formData.domain,
            bio: formData.bio,
            hourly_rate: formData.hourly_rate,
            availability: formData.availability
          })

        if (error) throw error
        toast.success('Profile created successfully!')
      }

      onSuccess()
    } catch (error: any) {
      setError(error.message)
      toast.error('Failed to save profile')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {profile ? 'Update Your Profile' : 'Create Your Expert Profile'}
        </CardTitle>
        <CardDescription>
          {profile 
            ? 'Update your information to attract more clients'
            : 'Complete your profile to start receiving consultation requests'
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="domain">Domain of Expertise</Label>
            <Select 
              value={formData.domain} 
              onValueChange={(value) => handleChange('domain', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your domain" />
              </SelectTrigger>
              <SelectContent>
                {domains.map((domain) => (
                  <SelectItem key={domain} value={domain}>
                    {domain}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              placeholder="Tell potential clients about your expertise, experience, and what you can help them with..."
              value={formData.bio}
              onChange={(e) => handleChange('bio', e.target.value)}
              rows={4}
              required
            />
            <p className="text-sm text-gray-500">
              {formData.bio.length}/500 characters
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hourly_rate">Hourly Rate (USD)</Label>
            <Input
              id="hourly_rate"
              type="number"
              min="1"
              max="1000"
              step="0.01"
              value={formData.hourly_rate}
              onChange={(e) => handleChange('hourly_rate', parseFloat(e.target.value))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="availability">Availability</Label>
            <Textarea
              id="availability"
              placeholder="e.g., Available Monday-Friday 9AM-5PM EST, Weekends by appointment"
              value={formData.availability}
              onChange={(e) => handleChange('availability', e.target.value)}
              rows={2}
              required
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading 
              ? (profile ? 'Updating...' : 'Creating...') 
              : (profile ? 'Update Profile' : 'Create Profile')
            }
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
