import { createFileRoute } from '@tanstack/react-router'
import { DocumentsPage } from '@/components/pages/documents-page'

export const Route = createFileRoute('/_app/documents')({
  component: DocumentsPage,
})
