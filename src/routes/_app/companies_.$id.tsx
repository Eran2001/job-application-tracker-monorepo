import { createFileRoute } from '@tanstack/react-router'
import { CompanyDetailPage } from '@/components/pages/company-detail-page'

export const Route = createFileRoute('/_app/companies_/$id')({
  component: CompanyDetailPage,
})
