import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UIState {
  sidebarOpen: boolean
  sidebarCollapsed: boolean
  theme: 'light' | 'dark' | 'system'
  commandPaletteOpen: boolean
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  setCommandPaletteOpen: (open: boolean) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      sidebarCollapsed: false,
      theme: 'dark',
      commandPaletteOpen: false,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setTheme: (theme) => set({ theme }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
    }),
    {
      name: 'trackr-ui-storage',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        theme: state.theme,
      }),
    }
  )
)

interface AuthState {
  user: { id: string; name: string; email: string; avatar?: string } | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  register: (name: string, email: string, password: string) => Promise<boolean>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: async (email: string, _password: string) => {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500))
        set({
          user: {
            id: '1',
            name: email.split('@')[0],
            email,
            avatar: undefined,
          },
          isAuthenticated: true,
        })
        return true
      },
      logout: () => {
        set({ user: null, isAuthenticated: false })
      },
      register: async (name: string, email: string, _password: string) => {
        await new Promise((resolve) => setTimeout(resolve, 500))
        set({
          user: {
            id: '1',
            name,
            email,
            avatar: undefined,
          },
          isAuthenticated: true,
        })
        return true
      },
    }),
    {
      name: 'trackr-auth-storage',
    }
  )
)
