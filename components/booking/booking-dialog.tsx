'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar, Clock } from 'lucide-react'
import { toast } from 'sonner'

interface Expert {
  id: string
  user_id: string
  domain: string
  bio: string
  hourly_rate: number
  availability: string
  users: {
    name: string
    email: string
  }
}

interface BookingDialogProps {
  expert: Expert
  userId: string
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

export function BookingDialog({ expert, userId, open, onClose, onSuccess }: BookingDialogProps) {
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [duration, setDuration] = useState(60)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Combine date and time
      const scheduledAt = new Date(`${selectedDate}T${selectedTime}:00`)
      
      const { error } = await supabase
        .from('bookings')
        .insert({
          user_id: userId,
          expert_id: expert.id,
          scheduled_at: scheduledAt.toISOString(),
          duration: duration,
          status: 'pending'
        })

      if (error) throw error

      toast.success('Booking request sent successfully!')
      onSuccess()
      onClose()
      
      // Reset form
      setSelectedDate('')
      setSelectedTime('')
      setDuration(60)
    } catch (error: any) {
      toast.error('Failed to create booking: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Generate time slots (9 AM to 5 PM)
  const timeSlots = []
  for (let hour = 9; hour <= 17; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      timeSlots.push(time)
    }
  }

  // Get minimum date (tomorrow)
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  const totalCost = (expert.hourly_rate * duration / 60).toFixed(2)

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Book Consultation</DialogTitle>
          <DialogDescription>
            Schedule a consultation with {expert.users.name}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              min={minDate}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="time">Time</Label>
            <Select value={selectedTime} onValueChange={setSelectedTime} required>
              <SelectTrigger>
                <SelectValue placeholder="Select time" />
              </SelectTrigger>
              <SelectContent>
                {timeSlots.map((time) => (
                  <SelectItem key={time} value={time}>
                    {time}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="duration">Duration</Label>
            <Select 
              value={duration.toString()} 
              onValueChange={(value) => setDuration(parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="90">1.5 hours</SelectItem>
                <SelectItem value="120">2 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div className="flex justify-between text-sm">
              <span>Expert:</span>
              <span className="font-medium">{expert.users.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Domain:</span>
              <span>{expert.domain}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Rate:</span>
              <span>${expert.hourly_rate}/hour</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Duration:</span>
              <span>{duration} minutes</span>
            </div>
            <div className="flex justify-between font-medium border-t pt-2">
              <span>Total Cost:</span>
              <span>${totalCost}</span>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Booking...' : 'Book Consultation'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
