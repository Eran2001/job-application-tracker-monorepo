import { createFileRoute } from '@tanstack/react-router'
import { ContactsPage } from '@/components/pages/contacts-page'

export const Route = createFileRoute('/_app/contacts')({
  component: ContactsPage,
})
