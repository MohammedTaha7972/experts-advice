'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Phone, 
  PhoneOff,
  Monitor,
  Settings
} from 'lucide-react'
import { toast } from 'sonner'

interface VideoCallProps {
  bookingId: string
  currentUser: {
    id: string
    name: string
    email: string
    role: 'user' | 'expert'
  }
  booking: {
    id: string
    user_id: string
    expert_id: string
    status: string
    scheduled_at: string
    duration: number
    users: { name: string; email: string }
    experts: {
      users: { name: string; email: string }
    }
  }
  isExpert: boolean
}

interface SignalData {
  type: 'offer' | 'answer' | 'ice-candidate' | 'join' | 'leave'
  data?: any
  from: string
  to?: string
}

export function VideoCall({ bookingId, currentUser, booking, isExpert }: VideoCallProps) {
  const [isCallActive, setIsCallActive] = useState(false)
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [participants, setParticipants] = useState<string[]>([])

  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const channelRef = useRef<any>(null)

  const otherParticipant = isExpert ? booking.users : booking.experts.users

  useEffect(() => {
    initializeCall()
    return () => {
      cleanup()
    }
  }, [])

  const initializeCall = async () => {
    try {
      // Subscribe to signaling channel
      const channel = supabase.channel(`call-${bookingId}`)
      channelRef.current = channel

      channel
        .on('broadcast', { event: 'signal' }, ({ payload }: { payload: SignalData }) => {
          handleSignal(payload)
        })
        .subscribe()

      // Announce presence
      await channel.send({
        type: 'broadcast',
        event: 'signal',
        payload: {
          type: 'join',
          from: currentUser.id
        }
      })

      setIsConnecting(true)
    } catch (error: any) {
      setError('Failed to initialize call: ' + error.message)
    }
  }

  const startCall = async () => {
    try {
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      })

      localStreamRef.current = stream
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }

      // Create peer connection
      const peerConnection = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      })

      peerConnectionRef.current = peerConnection

      // Add local stream to peer connection
      stream.getTracks().forEach(track => {
        peerConnection.addTrack(track, stream)
      })

      // Handle remote stream
      peerConnection.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0]
        }
      }

      // Handle ICE candidates
      peerConnection.onicecandidate = (event) => {
        if (event.candidate && channelRef.current) {
          channelRef.current.send({
            type: 'broadcast',
            event: 'signal',
            payload: {
              type: 'ice-candidate',
              data: event.candidate,
              from: currentUser.id
            }
          })
        }
      }

      // Create and send offer if this is the initiator (expert)
      if (isExpert) {
        const offer = await peerConnection.createOffer()
        await peerConnection.setLocalDescription(offer)

        await channelRef.current.send({
          type: 'broadcast',
          event: 'signal',
          payload: {
            type: 'offer',
            data: offer,
            from: currentUser.id
          }
        })
      }

      setIsCallActive(true)
      setIsConnecting(false)
      toast.success('Call started successfully!')
    } catch (error: any) {
      setError('Failed to start call: ' + error.message)
      setIsConnecting(false)
    }
  }

  const handleSignal = async (signal: SignalData) => {
    if (signal.from === currentUser.id) return

    try {
      const peerConnection = peerConnectionRef.current

      switch (signal.type) {
        case 'join':
          setParticipants(prev => [...prev.filter(p => p !== signal.from), signal.from])
          break

        case 'offer':
          if (!peerConnection) return
          
          await peerConnection.setRemoteDescription(signal.data)
          const answer = await peerConnection.createAnswer()
          await peerConnection.setLocalDescription(answer)

          await channelRef.current.send({
            type: 'broadcast',
            event: 'signal',
            payload: {
              type: 'answer',
              data: answer,
              from: currentUser.id
            }
          })
          break

        case 'answer':
          if (!peerConnection) return
          await peerConnection.setRemoteDescription(signal.data)
          break

        case 'ice-candidate':
          if (!peerConnection) return
          await peerConnection.addIceCandidate(signal.data)
          break

        case 'leave':
          setParticipants(prev => prev.filter(p => p !== signal.from))
          break
      }
    } catch (error: any) {
      console.error('Error handling signal:', error)
    }
  }

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        setIsVideoEnabled(videoTrack.enabled)
      }
    }
  }

  const toggleAudio = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        setIsAudioEnabled(audioTrack.enabled)
      }
    }
  }

  const endCall = async () => {
    try {
      // Notify other participant
      if (channelRef.current) {
        await channelRef.current.send({
          type: 'broadcast',
          event: 'signal',
          payload: {
            type: 'leave',
            from: currentUser.id
          }
        })
      }

      // Update booking status to completed
      await supabase
        .from('bookings')
        .update({ status: 'completed' })
        .eq('id', bookingId)

      cleanup()
      window.location.href = '/dashboard'
    } catch (error: any) {
      console.error('Error ending call:', error)
      cleanup()
      window.location.href = '/dashboard'
    }
  }

  const cleanup = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop())
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close()
    }
    if (channelRef.current) {
      channelRef.current.unsubscribe()
    }
    setIsCallActive(false)
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Video Consultation</h1>
              <p className="text-gray-400">
                {isExpert ? `with ${otherParticipant.name}` : `with ${otherParticipant.name}`}
              </p>
            </div>
            <Badge variant={isCallActive ? "default" : "secondary"}>
              {isCallActive ? 'Connected' : 'Waiting'}
            </Badge>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Video Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Remote Video */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">
                {otherParticipant.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                {!isCallActive && (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-center">
                      <Video className="h-16 w-16 mx-auto mb-4 text-gray-500" />
                      <p className="text-gray-400">Waiting for connection...</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Local Video */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">You ({currentUser.name})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden relative">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {!isVideoEnabled && (
                  <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
                    <VideoOff className="h-16 w-16 text-gray-500" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls */}
        <div className="flex justify-center space-x-4">
          {!isCallActive ? (
            <Button
              onClick={startCall}
              disabled={isConnecting}
              className="bg-green-600 hover:bg-green-700"
            >
              <Phone className="h-4 w-4 mr-2" />
              {isConnecting ? 'Connecting...' : 'Start Call'}
            </Button>
          ) : (
            <>
              <Button
                onClick={toggleVideo}
                variant={isVideoEnabled ? "default" : "destructive"}
              >
                {isVideoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              </Button>

              <Button
                onClick={toggleAudio}
                variant={isAudioEnabled ? "default" : "destructive"}
              >
                {isAudioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              </Button>

              <Button
                onClick={endCall}
                variant="destructive"
              >
                <PhoneOff className="h-4 w-4 mr-2" />
                End Call
              </Button>
            </>
          )}
        </div>

        {/* Call Info */}
        <div className="mt-6 text-center text-gray-400 text-sm">
          <p>Duration: {booking.duration} minutes</p>
          <p>Scheduled: {new Date(booking.scheduled_at).toLocaleString()}</p>
        </div>
      </div>
    </div>
  )
}
