import { createFileRoute } from '@tanstack/react-router'
import { ApplicationDetailPage } from '@/components/pages/application-detail-page'

export const Route = createFileRoute('/_app/applications/$id')({
  component: ApplicationDetailPage,
})
