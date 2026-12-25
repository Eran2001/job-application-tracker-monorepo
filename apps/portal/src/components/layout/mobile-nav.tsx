import { Link, useRouterState } from '@tanstack/react-router'
import {
  LayoutDashboard,
  Kanban,
  Briefcase,
  Building2,
  Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Home' },
  { to: '/board', icon: Kanban, label: 'Board' },
  { to: '/applications', icon: Briefcase, label: 'Apps' },
  { to: '/companies', icon: Building2, label: 'Companies' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export function MobileNav() {
  const router = useRouterState()
  const currentPath = router.location.pathname

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background lg:hidden">
      <ul className="flex h-16 items-center justify-around">
        {navItems.map((item) => {
          const isActive = item.to === '/' ? currentPath === '/' : currentPath.startsWith(item.to)
          const Icon = item.icon

          return (
            <li key={item.to}>
              <Link
                to={item.to}
                className={cn(
                  'flex flex-col items-center gap-1 px-3 py-2 text-xs transition-colors',
                  isActive
                    ? 'text-foreground'
                    : 'text-muted-foreground'
                )}
              >
                <Icon className={cn('size-5', isActive && 'text-primary')} />
                <span>{item.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
