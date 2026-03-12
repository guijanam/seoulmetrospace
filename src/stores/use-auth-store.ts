import { create } from "zustand"
import type { User } from "@supabase/supabase-js"

interface AuthState {
  user: User | null
  nickname: string | null
  isLoggedIn: boolean
  guidelinesAgreed: boolean
  setUser: (user: User | null) => void
  setNickname: (nickname: string | null) => void
  setGuidelinesAgreed: (agreed: boolean) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  nickname: null,
  isLoggedIn: false,
  guidelinesAgreed: false,
  setUser: (user) => set({ user, isLoggedIn: !!user }),
  setNickname: (nickname) => set({ nickname }),
  setGuidelinesAgreed: (agreed) => set({ guidelinesAgreed: agreed }),
  clear: () =>
    set({
      user: null,
      nickname: null,
      isLoggedIn: false,
      guidelinesAgreed: false,
    }),
}))
