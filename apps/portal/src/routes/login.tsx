import { createFileRoute, redirect } from '@tanstack/react-router'
import { LoginPage } from '@/components/pages/login-page'
import { useStore } from '@/store'

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    const { isAuthenticated } = useStore.getState()
    if (isAuthenticated) {
      throw redirect({ to: '/' })
    }
  },
  component: LoginPage,
})
