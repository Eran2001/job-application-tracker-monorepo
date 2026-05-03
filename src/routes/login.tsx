import { createFileRoute, redirect } from '@tanstack/react-router'
import { LoginPage } from '@/components/pages/login-page'
import { useAuthStore } from '@/store'

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    const { isAuthenticated } = useAuthStore.getState()
    if (isAuthenticated) {
      throw redirect({ to: '/' })
    }
  },
  component: LoginPage,
})
