import { create } from "zustand";
import { persist } from "zustand/middleware";

type AuthUser = { id: string; name: string; email: string; avatar?: string };

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (user: AuthUser) => void;
  logout: () => void;
  register: (name: string, email: string, password: string) => Promise<boolean>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (user) => {
        set({ user, isAuthenticated: true });
      },
      logout: () => {
        set({ user: null, isAuthenticated: false });
      },
      register: async (name: string, email: string, _password: string) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        set({
          user: { id: "1", name, email, avatar: undefined },
          isAuthenticated: true,
        });
        return true;
      },
    }),
    {
      name: "trackr-auth-storage",
    },
  ),
);
