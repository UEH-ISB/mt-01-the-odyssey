import { Link } from 'react-router-dom'
import { LoginForm } from '../components/auth/LoginForm'
import { RolePicker } from '../components/auth/RolePicker'

// Placeholder page — FE_PLAN.md. Renders its name, role and child placeholders; no real data.
export function LoginPage() {
  return (
    <section data-placeholder="LoginPage">
      <h1>LoginPage</h1>
      <p>role: all</p>
      <LoginForm />
      <RolePicker />
      {/* Placeholder navigation until auth works — remove when LoginForm calls login() */}
      <nav aria-label="Placeholder pages">
        <ul>
          <li><Link to="/lecturer/test-bank">Lecturer · Test bank</Link></li>
          <li><Link to="/lecturer/upload">Lecturer · Upload course</Link></li>
          <li><Link to="/lecturer/results">Lecturer · Class results (later)</Link></li>
          <li><Link to="/student/assignment">Student · Assignment</Link></li>
          <li><Link to="/student/results">Student · My PLO result</Link></li>
          <li><Link to="/forbidden">Forbidden (403)</Link></li>
        </ul>
      </nav>
    </section>
  )
}
