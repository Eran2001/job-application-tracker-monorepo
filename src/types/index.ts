export type ApplicationStatus =
  | 'saved'
  | 'applied'
  | 'interviewing'
  | 'offer'
  | 'rejected'
  | 'withdrawn'

export interface Application {
  id: string
  companyId: string
  companyName: string
  companyLogo?: string
  position: string
  location: string
  locationType: 'remote' | 'hybrid' | 'onsite'
  salary?: {
    min: number
    max: number
  }
  status: ApplicationStatus
  appliedDate?: string
  lastActivity: string
  notes?: string
  url?: string
  contacts: string[]
  documents: string[]
  interviews: Interview[]
  timeline: TimelineEvent[]
}

export interface Company {
  id: string
  name: string
  logo?: string
  website?: string
  industry?: string
  size?: string
  location?: string
  description?: string
  applications: string[]
  contacts: string[]
}

export interface Contact {
  id: string
  name: string
  email?: string
  phone?: string
  role?: string
  companyId?: string
  companyName?: string
  linkedIn?: string
  notes?: string
  lastContacted?: string
  applications: string[]
}

export interface Document {
  id: string
  name: string
  type: 'resume' | 'cover_letter' | 'portfolio' | 'other'
  url: string
  uploadedAt: string
  applications: string[]
}

export interface Interview {
  id: string
  applicationId: string
  type: 'phone' | 'video' | 'onsite' | 'technical' | 'behavioral'
  date: string
  time?: string
  location?: string
  notes?: string
  status: 'scheduled' | 'completed' | 'cancelled'
  feedback?: string
}

export interface TimelineEvent {
  id: string
  type: 'status_change' | 'note' | 'interview' | 'document' | 'contact'
  date: string
  title: string
  description?: string
}

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

export interface DashboardStats {
  totalApplications: number
  activeApplications: number
  interviewsThisWeek: number
  responseRate: number
  statusBreakdown: Record<ApplicationStatus, number>
  recentActivity: TimelineEvent[]
  upcomingInterviews: Interview[]
}
