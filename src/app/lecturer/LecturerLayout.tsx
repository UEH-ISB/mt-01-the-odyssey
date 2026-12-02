import { Outlet } from 'react-router-dom'
import { AppHeader } from '../../components/common/AppHeader'

// Placeholder layout — FE_PLAN.md. Header + the current child page.
export function LecturerLayout() {
  return (
    <div data-placeholder="LecturerLayout">
      <p><strong>LecturerLayout</strong> <small>role: lecturer</small></p>
      <AppHeader />
      <main>
        <Outlet />
      </main>
    </div>
  )
}
