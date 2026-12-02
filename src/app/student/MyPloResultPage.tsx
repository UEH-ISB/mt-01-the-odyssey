import { PloBars } from '../../components/student/PloBars'
import { TraceList } from '../../components/student/TraceList'
import { ReadingCard } from '../../components/student/ReadingCard'
import { SourceChip } from '../../components/student/SourceChip'
import { NextAssignmentButton } from '../../components/student/NextAssignmentButton'

// Placeholder page — FE_PLAN.md. Renders its name, role and child placeholders; no real data.
export function MyPloResultPage() {
  return (
    <section data-placeholder="MyPloResultPage">
      <h1>MyPloResultPage</h1>
      <p>role: student</p>
      <PloBars />
      <TraceList />
      <ReadingCard />
      <SourceChip />
      <NextAssignmentButton />
    </section>
  )
}
