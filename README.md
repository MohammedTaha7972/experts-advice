# Expert Advice Platform

A modern video consultation platform built with Next.js, Supabase, and WebRTC. This platform allows users to book and conduct video consultations with experts across various domains.

## 🚀 Features

- **User Authentication**: Role-based authentication (User/Expert) with Supabase Auth
- **Expert Profiles**: Experts can create and manage their profiles with domain expertise
- **Booking System**: Users can book consultations with experts
- **Video Calls**: WebRTC-powered video consultations with Supabase Realtime signaling
- **Reviews**: Post-consultation rating and review system
- **Responsive Design**: Modern UI built with ShadCN UI components

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, TailwindCSS
- **Backend**: Supabase (Database, Auth, Realtime)
- **UI Components**: ShadCN UI
- **Video**: WebRTC with Supabase Realtime for signaling
- **Deployment**: Vercel (Frontend) + Supabase (Backend)

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

## ⚙️ Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd experts-advice
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Go to SQL Editor and run the schema from `supabase/schema.sql`

### 3. Environment Variables

1. Copy `env.example` to `.env.local`:
```bash
cp env.example .env.local
```

2. Fill in your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Database Setup

The `supabase/schema.sql` file contains:
- Database tables (users, experts, bookings, reviews)
- Row Level Security (RLS) policies
- Sample data for testing
- Triggers and functions

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 🧪 Demo Accounts

Use these credentials to test the platform:

**Expert Account:**
- Email: `expert1@example.com`
- Password: `password123`

**User Account:**
- Email: `user1@example.com`  
- Password: `password123`

## 📱 Usage Flow

1. **Registration**: Users sign up as either "User" or "Expert"
2. **Expert Setup**: Experts complete their profile (domain, bio, rates)
3. **Browse Experts**: Users browse available experts
4. **Book Consultation**: Users book time slots with experts
5. **Video Call**: Both parties join the video call at scheduled time
6. **Review**: Users leave reviews after completed consultations

## 🏗️ Project Structure

```
experts-advice/
├── app/                    # Next.js App Router pages
│   ├── call/[bookingId]/  # Video call page
│   ├── dashboard/         # Role-based dashboard
│   ├── reviews/           # Review submission
│   └── page.tsx           # Home/Auth page
├── components/            # React components
│   ├── auth/             # Authentication forms
│   ├── booking/          # Booking system
│   ├── dashboard/        # Dashboard components
│   ├── expert/           # Expert profile management
│   ├── layout/           # Navigation components
│   ├── reviews/          # Review system
│   ├── ui/               # ShadCN UI components
│   └── video/            # WebRTC video call
├── lib/                  # Utility functions
│   ├── supabase/         # Supabase client & types
│   ├── auth.ts           # Authentication helpers
│   └── utils.ts          # General utilities
└── supabase/
    └── schema.sql        # Database schema
```

## 🔧 Key Components

### Authentication
- Role-based auth with Supabase
- Middleware for session management
- Protected routes

### Video Calls
- WebRTC peer-to-peer connections
- Supabase Realtime for signaling
- Camera/microphone controls

### Database Schema
- `users`: User profiles and roles
- `experts`: Expert-specific information
- `bookings`: Consultation bookings
- `reviews`: Post-consultation reviews

## 🚀 Deployment

### Frontend (Vercel)
1. Connect your GitHub repo to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push

### Backend (Supabase)
- Already hosted when you create a Supabase project
- Configure RLS policies for security
- Set up authentication providers if needed

## 🔒 Security Features

- Row Level Security (RLS) on all tables
- JWT-based authentication
- Protected API routes
- Input validation with Zod

## 🎯 College Project Notes

This project demonstrates:
- **Full-stack development** with modern technologies
- **Real-time communication** using WebRTC
- **Database design** with proper relationships
- **Authentication & authorization** implementation
- **Responsive UI/UX** design
- **Code organization** and best practices

## 🐛 Troubleshooting

**Video calls not working?**
- Check browser permissions for camera/microphone
- Ensure HTTPS in production (required for WebRTC)
- Verify Supabase Realtime is enabled

**Authentication issues?**
- Check environment variables
- Verify Supabase project settings
- Ensure RLS policies are correctly set

**Database errors?**
- Run the schema.sql file in Supabase SQL Editor
- Check if all tables and policies are created
- Verify service role key permissions

## 📝 License

This project is for educational purposes as part of a college submission.

## 🤝 Contributing

This is a college project, but feel free to fork and improve upon it!
