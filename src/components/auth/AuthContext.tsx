import { useState, type ReactNode } from 'react'
import type { User } from '../../lib/api'
import { AuthContext } from '../../lib/auth'

// Placeholder — FE_PLAN.md section 3: logged-in user kept in memory only (not localStorage).
// Where the token finally lives is decided with the back-end in Exercise 1.3.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>
}
