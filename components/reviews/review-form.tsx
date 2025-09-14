'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Star } from 'lucide-react'
import { toast } from 'sonner'

interface ReviewFormProps {
  booking: {
    id: string
    expert_id: string
    scheduled_at: string
    duration: number
    experts: {
      domain: string
      users: {
        name: string
      }
    }
  }
  user: {
    id: string
    name: string
    email: string
  }
}

export function ReviewForm({ booking, user }: ReviewFormProps) {
  const [rating, setRating] = useState<string>('')
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase
        .from('reviews')
        .insert({
          booking_id: booking.id,
          rating: parseInt(rating),
          comment: comment.trim()
        })

      if (error) throw error

      toast.success('Review submitted successfully!')
      router.push('/dashboard')
    } catch (error: any) {
      setError(error.message)
      toast.error('Failed to submit review')
    } finally {
      setLoading(false)
    }
  }

  const StarRating = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
    return (
      <RadioGroup value={value} onValueChange={onChange} className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <div key={star} className="flex items-center space-x-1">
            <RadioGroupItem value={star.toString()} id={`star-${star}`} className="sr-only" />
            <Label htmlFor={`star-${star}`} className="cursor-pointer">
              <Star
                className={`h-8 w-8 ${
                  parseInt(value) >= star
                    ? 'text-yellow-400 fill-current'
                    : 'text-gray-300'
                }`}
              />
            </Label>
          </div>
        ))}
      </RadioGroup>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Review Your Consultation</CardTitle>
        <CardDescription>
          How was your consultation with {booking.experts.users.name}?
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-2">Consultation Details</h3>
          <div className="space-y-1 text-sm text-gray-600">
            <p><strong>Expert:</strong> {booking.experts.users.name}</p>
            <p><strong>Domain:</strong> {booking.experts.domain}</p>
            <p><strong>Date:</strong> {new Date(booking.scheduled_at).toLocaleDateString()}</p>
            <p><strong>Duration:</strong> {booking.duration} minutes</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-3">
            <Label>Rating *</Label>
            <StarRating value={rating} onChange={setRating} />
            <p className="text-sm text-gray-500">
              {rating && `${rating} out of 5 stars`}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="comment">Your Review *</Label>
            <Textarea
              id="comment"
              placeholder="Share your experience with this expert. What did you like? How did they help you?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              required
            />
            <p className="text-sm text-gray-500">
              {comment.length}/500 characters
            </p>
          </div>

          <div className="flex space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/dashboard')}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !rating || !comment.trim()}
              className="flex-1"
            >
              {loading ? 'Submitting...' : 'Submit Review'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
