import { CourseSelect } from '../../components/lecturer/CourseSelect'
import { BulkApproveBar } from '../../components/lecturer/BulkApproveBar'
import { QuestionTable } from '../../components/lecturer/QuestionTable'
import { QuestionReviewCard } from '../../components/lecturer/QuestionReviewCard'
import { WeightEditor } from '../../components/lecturer/WeightEditor'
import { StatusBadge } from '../../components/lecturer/StatusBadge'
import { ApproveButton } from '../../components/lecturer/ApproveButton'
import { EmptyState } from '../../components/common/EmptyState'

// Placeholder page — FE_PLAN.md. Renders its name, role and child placeholders; no real data.
export function TestBankPage() {
  return (
    <section data-placeholder="TestBankPage">
      <h1>TestBankPage</h1>
      <p>role: lecturer</p>
      <CourseSelect />
      <BulkApproveBar />
      <QuestionTable />
      <QuestionReviewCard />
      <WeightEditor />
      <StatusBadge />
      <ApproveButton />
      <EmptyState />
    </section>
  )
}
