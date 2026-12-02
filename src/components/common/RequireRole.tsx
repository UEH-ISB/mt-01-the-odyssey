import { Outlet } from 'react-router-dom'
import type { Role } from '../../lib/api'

// Placeholder — FE_PLAN.md. Later: redirect to /login (no user) or /forbidden (wrong role).
// This is navigation only (UX) — the server still enforces permissions and returns 403 (de-bai.md:88).
export function RequireRole({ role }: { role: Role }) {
  return (
    <div data-placeholder="RequireRole">
      <p>
        <strong>RequireRole</strong> <small>requires role: {role} (not enforced yet)</small>
      </p>
      <Outlet />
    </div>
  )
}
