import { createFileRoute, redirect } from '@tanstack/react-router'
import { RegisterPage } from '@/components/pages/register-page'
import { useAuthStore } from '@/store'

export const Route = createFileRoute('/register')({
  beforeLoad: () => {
    const { isAuthenticated } = useAuthStore.getState()
    if (isAuthenticated) {
      throw redirect({ to: '/' })
    }
  },
  component: RegisterPage,
})
