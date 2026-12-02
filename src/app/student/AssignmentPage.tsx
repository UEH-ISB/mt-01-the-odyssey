import { SessionSelect } from '../../components/student/SessionSelect'
import { QuestionCard } from '../../components/student/QuestionCard'
import { AnswerOptions } from '../../components/student/AnswerOptions'
import { SubmitBar } from '../../components/student/SubmitBar'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { EmptyState } from '../../components/common/EmptyState'

// Placeholder page — FE_PLAN.md. Renders its name, role and child placeholders; no real data.
export function AssignmentPage() {
  return (
    <section data-placeholder="AssignmentPage">
      <h1>AssignmentPage</h1>
      <p>role: student</p>
      <SessionSelect />
      <QuestionCard />
      <AnswerOptions />
      <SubmitBar />
      <ConfirmDialog />
      <EmptyState />
    </section>
  )
}
