import { FileDrop } from '../../components/lecturer/FileDrop'
import { ProgressBar } from '../../components/lecturer/ProgressBar'
import { ErrorBanner } from '../../components/common/ErrorBanner'

// Placeholder page — FE_PLAN.md. Renders its name, role and child placeholders; no real data.
export function UploadCoursePage() {
  return (
    <section data-placeholder="UploadCoursePage">
      <h1>UploadCoursePage</h1>
      <p>role: lecturer</p>
      <FileDrop />
      <ProgressBar />
      <ErrorBanner />
    </section>
  )
}
