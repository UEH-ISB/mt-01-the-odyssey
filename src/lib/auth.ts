import { createContext, useContext } from 'react'
import type { User } from './api'

// Auth state shape + hook (FE_PLAN.md section 3). The provider component is in src/components/auth/AuthContext.tsx.
export interface AuthState {
  user: User | null
  setUser: (user: User | null) => void
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
