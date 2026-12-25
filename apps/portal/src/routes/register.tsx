import { createFileRoute, redirect } from '@tanstack/react-router'
import { RegisterPage } from '@/components/pages/register-page'
import { useStore } from '@/store'

export const Route = createFileRoute('/register')({
  beforeLoad: () => {
    const { isAuthenticated } = useStore.getState()
    if (isAuthenticated) {
      throw redirect({ to: '/' })
    }
  },
  component: RegisterPage,
})
