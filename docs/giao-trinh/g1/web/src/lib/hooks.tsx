import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from './api'
import type { User } from './types'

// ---- Đăng nhập ----
const AuthCtx = createContext<{ user: User | null; setUser: (u: User | null) => void }>({ user: null, setUser: () => {} })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(api.currentUser())
  return <AuthCtx.Provider value={{ user, setUser }}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)

// ---- Trạng thái ép qua ?state= để xem từng màn hình của Gate 1 (loading · empty · error · confirm…) ----
export function useForced() {
  const [params] = useSearchParams()
  return params.get('state') ?? 'ok'
}

type Load<T> = { status: 'loading' | 'ok' | 'error'; data?: T; error?: unknown }

/** failOnForced = false: trang tự vẽ lỗi (ví dụ banner) trên dữ liệu đã tải, thay vì lỗi cả trang. */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = [], failOnForced = true) {
  const forced = useForced()
  const [state, setState] = useState<Load<T>>({ status: 'loading' })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let live = true
    setState({ status: 'loading' })
    if (forced === 'loading') return
    if (forced === 'error' && failOnForced) return setState({ status: 'error' })
    fn().then(
      (data) => live && setState({ status: 'ok', data }),
      (error) => live && setState({ status: 'error', error }),
    )
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, forced])

  return { ...state, forced, reload: () => setTick((n) => n + 1) }
}
