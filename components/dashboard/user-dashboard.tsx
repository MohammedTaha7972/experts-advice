'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { BookingDialog } from '@/components/booking/booking-dialog'
import { Star, Calendar, Video, Clock, Search } from 'lucide-react'

interface User {
  id: string
  name: string
  email: string
  role: 'user' | 'expert'
}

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

interface Booking {
  id: string
  expert_id: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  scheduled_at: string
  duration: number
  video_link: string
  experts: {
    domain: string
    users: {
      name: string
    }
  }
}

export function UserDashboard({ user }: { user: User }) {
  const [experts, setExperts] = useState<Expert[]>([])
  const [filteredExperts, setFilteredExperts] = useState<Expert[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [selectedExpert, setSelectedExpert] = useState<Expert | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchData()
  }, [user.id])

  const fetchData = async () => {
    try {
      // Fetch experts
      const { data: expertsData } = await supabase
        .from('experts')
        .select(`
          *,
          users (name, email)
        `)

      // Fetch user's bookings
      const { data: bookingsData } = await supabase
        .from('bookings')
        .select(`
          *,
          experts (
            domain,
            users (name)
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      setExperts(expertsData || [])
      setFilteredExperts(expertsData || [])
      setBookings(bookingsData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Filter experts based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredExperts(experts)
    } else {
      const filtered = experts.filter(expert => 
        expert.users.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        expert.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
        expert.bio.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredExperts(filtered)
    }
  }, [searchQuery, experts])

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-gray-200 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome, {user.name}!</h1>
        <p className="text-gray-600">Find and book consultations with experts</p>
      </div>

      <Tabs defaultValue="experts" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="experts">Browse Experts</TabsTrigger>
          <TabsTrigger value="bookings">My Bookings</TabsTrigger>
        </TabsList>

        <TabsContent value="experts" className="space-y-6">
          {/* Search Bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Search experts by name, domain, or expertise..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Results count */}
          <div className="text-sm text-gray-600">
            {searchQuery ? (
              `Found ${filteredExperts.length} expert${filteredExperts.length !== 1 ? 's' : ''} matching "${searchQuery}"`
            ) : (
              `Showing ${filteredExperts.length} expert${filteredExperts.length !== 1 ? 's' : ''}`
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExperts.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Search className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold mb-2">No experts found</h3>
                <p className="text-gray-600">Try adjusting your search terms</p>
              </div>
            ) : (
              filteredExperts.map((expert) => (
                <Card key={expert.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <Avatar>
                        <AvatarFallback>
                          {expert.users.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg">{expert.users.name}</CardTitle>
                        <CardDescription>{expert.domain}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-gray-600 line-clamp-3">{expert.bio}</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm">4.8 (12 reviews)</span>
                      </div>
                      <Badge variant="secondary">${expert.hourly_rate}/hr</Badge>
                    </div>

                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span className="text-xs">{expert.availability}</span>
                    </div>

                    <Button 
                      className="w-full" 
                      onClick={() => setSelectedExpert(expert)}
                    >
                      Book Consultation
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="bookings" className="space-y-6">
          {bookings.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold mb-2">No bookings yet</h3>
                <p className="text-gray-600 mb-4">Start by booking a consultation with an expert</p>
                <Button onClick={() => setSelectedExpert(experts[0])}>
                  Browse Experts
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bookings.map((booking) => (
                <Card key={booking.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {booking.experts.users.name}
                      </CardTitle>
                      <Badge className={getStatusColor(booking.status)}>
                        {booking.status}
                      </Badge>
                    </div>
                    <CardDescription>{booking.experts.domain}</CardDescription>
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
                      <Clock className="h-4 w-4" />
                      <span>{booking.duration} minutes</span>
                    </div>

                    {booking.status === 'confirmed' && booking.video_link && (
                      <Button className="w-full" asChild>
                        <a href={booking.video_link} target="_blank" rel="noopener noreferrer">
                          <Video className="h-4 w-4 mr-2" />
                          Join Video Call
                        </a>
                      </Button>
                    )}

                    {booking.status === 'completed' && (
                      <Button className="w-full" variant="outline" asChild>
                        <a href={`/reviews?bookingId=${booking.id}`}>
                          <Star className="h-4 w-4 mr-2" />
                          Leave Review
                        </a>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {selectedExpert && (
        <BookingDialog
          expert={selectedExpert}
          userId={user.id}
          open={!!selectedExpert}
          onClose={() => setSelectedExpert(null)}
          onSuccess={fetchData}
        />
      )}
    </div>
  )
}
