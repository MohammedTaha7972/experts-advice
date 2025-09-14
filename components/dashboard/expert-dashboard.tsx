'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ExpertProfileForm } from '@/components/expert/expert-profile-form'
import { ReviewDisplay } from '@/components/reviews/review-display'
import { Calendar, Video, DollarSign, Users, Star } from 'lucide-react'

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

interface Booking {
  id: string
  user_id: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  scheduled_at: string
  duration: number
  video_link: string
  users: {
    name: string
    email: string
  }
}

interface Review {
  id: string
  rating: number
  comment: string
  created_at: string
  bookings: {
    users: {
      name: string
    }
  }
}

export function ExpertDashboard({ user }: { user: User }) {
  const [profile, setProfile] = useState<ExpertProfile | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [stats, setStats] = useState({
    totalBookings: 0,
    completedBookings: 0,
    pendingBookings: 0,
    totalEarnings: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [user.id])

  const fetchData = async () => {
    try {
      // Fetch expert profile
      const { data: profileData } = await supabase
        .from('experts')
        .select('*')
        .eq('user_id', user.id)
        .single()

      setProfile(profileData)

      if (profileData) {
        // Fetch bookings for this expert
        const { data: bookingsData } = await supabase
          .from('bookings')
          .select(`
            *,
            users (name, email)
          `)
          .eq('expert_id', profileData.id)
          .order('created_at', { ascending: false })

        setBookings(bookingsData || [])

        // Fetch reviews for this expert
        const { data: reviewsData } = await supabase
          .from('reviews')
          .select(`
            *,
            bookings!inner (
              expert_id,
              users (name)
            )
          `)
          .eq('bookings.expert_id', profileData.id)
          .order('created_at', { ascending: false })

        setReviews(reviewsData || [])

        // Calculate stats
        const totalBookings = bookingsData?.length || 0
        const completedBookings = bookingsData?.filter(b => b.status === 'completed').length || 0
        const pendingBookings = bookingsData?.filter(b => b.status === 'pending').length || 0
        const totalEarnings = bookingsData
          ?.filter(b => b.status === 'completed')
          .reduce((sum, b) => sum + (profileData.hourly_rate * b.duration / 60), 0) || 0

        setStats({
          totalBookings,
          completedBookings,
          pendingBookings,
          totalEarnings
        })
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateBookingStatus = async (bookingId: string, status: 'confirmed' | 'cancelled') => {
    try {
      const updates: any = { status }
      
      // Generate video link when confirming
      if (status === 'confirmed') {
        updates.video_link = `/call/${bookingId}`
      }

      const { error } = await supabase
        .from('bookings')
        .update(updates)
        .eq('id', bookingId)

      if (error) throw error

      // Refresh data
      fetchData()
    } catch (error) {
      console.error('Error updating booking:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-gray-200 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Expert Dashboard</h1>
        <p className="text-gray-600">Manage your profile and consultations</p>
      </div>

      {/* Stats Cards */}
      {profile && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.totalBookings}</p>
                  <p className="text-sm text-gray-600">Total Bookings</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.completedBookings}</p>
                  <p className="text-sm text-gray-600">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.pendingBookings}</p>
                  <p className="text-sm text-gray-600">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold">${stats.totalEarnings.toFixed(2)}</p>
                  <p className="text-sm text-gray-600">Total Earnings</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue={profile ? "bookings" : "profile"} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <ExpertProfileForm 
            user={user} 
            profile={profile} 
            onSuccess={fetchData} 
          />
        </TabsContent>

        <TabsContent value="bookings" className="space-y-6">
          {bookings.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold mb-2">No bookings yet</h3>
                <p className="text-gray-600">Your consultation requests will appear here</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bookings.map((booking) => (
                <Card key={booking.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {booking.users.name}
                      </CardTitle>
                      <Badge className={getStatusColor(booking.status)}>
                        {booking.status}
                      </Badge>
                    </div>
                    <CardDescription>{booking.users.email}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-2 text-sm">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(booking.scheduled_at).toLocaleDateString()} at{' '}
                        {new Date(booking.scheduled_at).toLocaleTimeString()}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-sm">
                      <DollarSign className="h-4 w-4" />
                      <span>
                        ${((profile?.hourly_rate || 0) * booking.duration / 60).toFixed(2)} 
                        ({booking.duration} min)
                      </span>
                    </div>

                    {booking.status === 'pending' && (
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                        >
                          Accept
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                        >
                          Decline
                        </Button>
                      </div>
                    )}

                    {booking.status === 'confirmed' && booking.video_link && (
                      <Button className="w-full" asChild>
                        <a href={booking.video_link} target="_blank" rel="noopener noreferrer">
                          <Video className="h-4 w-4 mr-2" />
                          Join Video Call
                        </a>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reviews">
          <ReviewDisplay reviews={reviews} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
