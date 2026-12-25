import { createFileRoute } from '@tanstack/react-router'
import { ApplicationDetailPage } from '@/components/pages/application-detail-page'

export const Route = createFileRoute('/_app/applications_/$id')({
  component: ApplicationDetailPage,
})
