import { useQuery } from '@tanstack/react-query'
import { applications, interviews } from '@/constant/dummy-data'
import type { DashboardStats, ApplicationStatus } from '@/types'
import { delay } from '@/lib/utils'

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async (): Promise<DashboardStats> => {
      await delay(300)

      const totalApplications = applications.length
      const activeApplications = applications.filter(
        (a) => !['rejected', 'withdrawn'].includes(a.status)
      ).length

      // Count interviews this week
      const now = new Date()
      const weekStart = new Date(now)
      weekStart.setDate(now.getDate() - now.getDay())
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekStart.getDate() + 7)

      const interviewsThisWeek = interviews.filter((i) => {
        const date = new Date(i.date)
        return date >= weekStart && date <= weekEnd && i.status === 'scheduled'
      }).length

      // Calculate response rate (applications that moved past 'applied')
      const appliedOrBeyond = applications.filter((a) => a.status !== 'saved')
      const gotResponse = appliedOrBeyond.filter((a) =>
        ['interviewing', 'offer', 'rejected'].includes(a.status)
      )
      const responseRate = appliedOrBeyond.length > 0
        ? Math.round((gotResponse.length / appliedOrBeyond.length) * 100)
        : 0

      // Status breakdown
      const statusBreakdown = applications.reduce(
        (acc, app) => {
          acc[app.status] = (acc[app.status] || 0) + 1
          return acc
        },
        {} as Record<ApplicationStatus, number>
      )

      // Recent activity (last 10 timeline events across all applications)
      const recentActivity = applications
        .flatMap((a) => a.timeline.map((t) => ({ ...t, applicationId: a.id })))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 10)

      // Upcoming interviews
      const upcomingInterviews = interviews
        .filter((i) => i.status === 'scheduled' && new Date(i.date) >= now)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 5)

      return {
        totalApplications,
        activeApplications,
        interviewsThisWeek,
        responseRate,
        statusBreakdown,
        recentActivity,
        upcomingInterviews,
      }
    },
  })
}
