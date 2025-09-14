export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          role: 'user' | 'expert'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name: string
          role: 'user' | 'expert'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          role?: 'user' | 'expert'
          created_at?: string
          updated_at?: string
        }
      }
      experts: {
        Row: {
          id: string
          user_id: string
          domain: string
          bio: string
          hourly_rate: number
          availability: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          domain: string
          bio: string
          hourly_rate: number
          availability: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          domain?: string
          bio?: string
          hourly_rate?: number
          availability?: string
          created_at?: string
          updated_at?: string
        }
      }
      bookings: {
        Row: {
          id: string
          user_id: string
          expert_id: string
          status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
          scheduled_at: string
          duration: number
          video_link: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          expert_id: string
          status?: 'pending' | 'confirmed' | 'completed' | 'cancelled'
          scheduled_at: string
          duration: number
          video_link?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          expert_id?: string
          status?: 'pending' | 'confirmed' | 'completed' | 'cancelled'
          scheduled_at?: string
          duration?: number
          video_link?: string
          created_at?: string
          updated_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          booking_id: string
          rating: number
          comment: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          booking_id: string
          rating: number
          comment: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          booking_id?: string
          rating?: number
          comment?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'user' | 'expert'
      booking_status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
    }
  }
}
