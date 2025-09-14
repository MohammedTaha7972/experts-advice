'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { toast } from 'sonner'

const expertFormSchema = z.object({
  domain: z.string().min(5, 'Domain must be at least 5 characters.'),
  bio: z.string().min(20, 'Bio must be at least 20 characters.'),
  hourly_rate: z.coerce.number().min(0, 'Hourly rate cannot be negative.'),
  availability: z.string().min(10, 'Availability must be at least 10 characters.'),
})

interface ExpertSettingsFormProps {
  expertProfile: any
  userId: string
}

export function ExpertSettingsForm({ expertProfile, userId }: ExpertSettingsFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<z.infer<typeof expertFormSchema>>({
    resolver: zodResolver(expertFormSchema),
    defaultValues: {
      domain: expertProfile?.domain || '',
      bio: expertProfile?.bio || '',
      hourly_rate: expertProfile?.hourly_rate || 0,
      availability: expertProfile?.availability || '',
    },
  })

  async function onSubmit(values: z.infer<typeof expertFormSchema>) {
    setLoading(true)
    try {
      const { error } = await supabase
        .from('experts')
        .upsert({ 
          user_id: userId,
          ...values 
        })
        .eq('user_id', userId)

      if (error) throw error

      toast.success('Expert profile updated successfully!')
    } catch (error: any) {
      console.error('Expert profile update error:', error)
      toast.error(error.message || 'Failed to update expert profile.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="domain"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Domain of Expertise</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Software Development, Marketing" {...field} />
              </FormControl>
              <FormDescription>Your primary area of professional expertise.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Biography</FormLabel>
              <FormControl>
                <Textarea placeholder="Tell us about your experience and skills." {...field} />
              </FormControl>
              <FormDescription>A brief bio that will be displayed on your public profile.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="hourly_rate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Hourly Rate ($)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g., 50" {...field} />
              </FormControl>
              <FormDescription>Your consultation rate per hour in USD.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="availability"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Availability</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Weekdays 9 AM - 5 PM EST" {...field} />
              </FormControl>
              <FormDescription>Let clients know when you are generally available.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700">
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>
    </Form>
  )
}
