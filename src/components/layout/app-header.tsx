import { useRouterState } from '@tanstack/react-router'
import { Search, Plus, Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/board': 'Board',
  '/applications': 'Applications',
  '/companies': 'Companies',
  '/contacts': 'Contacts',
  '/documents': 'Documents',
  '/settings': 'Settings',
}

export function AppHeader() {
  const router = useRouterState()
  const currentPath = router.location.pathname

  // Get title for current page
  const getTitle = () => {
    // Exact match first
    if (pageTitles[currentPath]) {
      return pageTitles[currentPath]
    }
    // Check for detail pages
    if (currentPath.startsWith('/applications/')) {
      return 'Application Details'
    }
    if (currentPath.startsWith('/companies/')) {
      return 'Company Details'
    }
    return 'Trackr'
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background px-4 lg:px-6">
      <h1 className="text-lg font-semibold">{getTitle()}</h1>

      <div className="flex items-center gap-2">
        {/* Search - hidden on mobile */}
        <div className="relative hidden md:block">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search..." className="w-64 pl-9" />
        </div>

        {/* Add new button */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm">
              <Plus className="size-4" />
              <span className="hidden sm:inline">Add New</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>New Application</DropdownMenuItem>
            <DropdownMenuItem>New Company</DropdownMenuItem>
            <DropdownMenuItem>New Contact</DropdownMenuItem>
            <DropdownMenuItem>Upload Document</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="size-4" />
          <span className="absolute right-1 top-1 size-2 rounded-full bg-destructive" />
        </Button>
      </div>
    </header>
  )
}
