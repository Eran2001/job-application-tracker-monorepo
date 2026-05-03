import type { ApplicationStatus } from '@/types'
import { cn } from '@/lib/utils'

const statusConfig: Record<ApplicationStatus, { label: string; className: string }> = {
  saved: {
    label: 'Saved',
    className: 'status-saved',
  },
  applied: {
    label: 'Applied',
    className: 'status-applied',
  },
  interviewing: {
    label: 'Interviewing',
    className: 'status-interviewing',
  },
  offer: {
    label: 'Offer',
    className: 'status-offer',
  },
  rejected: {
    label: 'Rejected',
    className: 'status-rejected',
  },
  withdrawn: {
    label: 'Withdrawn',
    className: 'status-withdrawn',
  },
}

interface StatusBadgeProps {
  status: ApplicationStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status]

  return (
    <span className={cn('status-badge', config.className, className)}>
      {config.label}
    </span>
  )
}

export function getStatusLabel(status: ApplicationStatus): string {
  return statusConfig[status].label
}
