import { Outlet } from 'react-router-dom'
import { AppHeader } from '../../components/common/AppHeader'

// Placeholder layout — FE_PLAN.md. Header + the current child page.
export function StudentLayout() {
  return (
    <div data-placeholder="StudentLayout">
      <p><strong>StudentLayout</strong> <small>role: student</small></p>
      <AppHeader />
      <main>
        <Outlet />
      </main>
    </div>
  )
}
