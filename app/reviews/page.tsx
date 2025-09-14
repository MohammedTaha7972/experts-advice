import { redirect } from 'next/navigation'
import { getUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { ReviewForm } from '@/components/reviews/review-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface ReviewPageProps {
  searchParams: Promise<{
    bookingId?: string
  }>
}

export default async function ReviewPage({ searchParams }: ReviewPageProps) {
  const resolvedSearchParams = await searchParams
  const user = await getUser()
  
  if (!user) {
    redirect('/')
  }

  const supabase = await createClient()
  let booking = null

  if (resolvedSearchParams.bookingId) {
    const { data } = await supabase
      .from('bookings')
      .select(`
        *,
        experts (
          domain,
          users (name)
        )
      `)
      .eq('id', resolvedSearchParams.bookingId)
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .single()

    booking = data
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Leave a Review</h1>
          <p className="text-gray-600">Share your experience with the expert</p>
        </div>

        {booking ? (
          <ReviewForm booking={booking} user={user} />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>No Booking Found</CardTitle>
              <CardDescription>
                Please access this page through a completed booking to leave a review.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                You can find completed bookings in your dashboard and leave reviews from there.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
