import { ClassTable } from '../../components/lecturer/ClassTable'
import { PloBar } from '../../components/lecturer/PloBar'

// Placeholder page — FE_PLAN.md. Renders its name, role and child placeholders; no real data.
export function ClassResultsPage() {
  return (
    <section data-placeholder="ClassResultsPage">
      <h1>ClassResultsPage</h1>
      <p>role: lecturer (later)</p>
      <ClassTable />
      <PloBar />
    </section>
  )
}
