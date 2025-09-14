import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { VideoCall } from '@/components/video/video-call'

interface CallPageProps {
  params: Promise<{
    bookingId: string
  }>
}

export default async function CallPage({ params }: CallPageProps) {
  const resolvedParams = await params
  const supabase = await createClient()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect('/')
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) {
    redirect('/')
  }

  // Get booking details
  const { data: booking, error: bookingError } = await supabase
    .from('bookings')
    .select(`
      *,
      users (name, email),
      experts (
        users (name, email)
      )
    `)
    .eq('id', resolvedParams.bookingId)
    .single()

  if (bookingError || !booking) {
    redirect('/dashboard')
  }

  // Check if user has access to this call
  const isUser = booking.user_id === user.id
  const isExpert = booking.experts && booking.experts.users && 
    await supabase
      .from('experts')
      .select('user_id')
      .eq('id', booking.expert_id)
      .single()
      .then(({ data }) => data?.user_id === user.id)

  if (!isUser && !isExpert) {
    redirect('/dashboard')
  }

  // Check if booking is confirmed
  if (booking.status !== 'confirmed') {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <VideoCall 
        bookingId={resolvedParams.bookingId}
        currentUser={profile}
        booking={booking}
        isExpert={!!isExpert}
      />
    </div>
  )
}
