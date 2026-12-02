import { Navigate, Route, Routes } from 'react-router-dom'
import { RequireRole } from '../components/common/RequireRole'
import { LoginPage } from './LoginPage'
import { ForbiddenPage } from './ForbiddenPage'
import { NotFoundPage } from './NotFoundPage'
import { LecturerLayout } from './lecturer/LecturerLayout'
import { TestBankPage } from './lecturer/TestBankPage'
import { UploadCoursePage } from './lecturer/UploadCoursePage'
import { ClassResultsPage } from './lecturer/ClassResultsPage'
import { StudentLayout } from './student/StudentLayout'
import { AssignmentPage } from './student/AssignmentPage'
import { MyPloResultPage } from './student/MyPloResultPage'

// Route tree — docs/systems/FE_PLAN.md section 1.
// "/" will redirect by role (UX Q1) once login works; for now it goes to /login.
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forbidden" element={<ForbiddenPage />} />

      <Route path="/lecturer" element={<RequireRole role="lecturer" />}>
        <Route element={<LecturerLayout />}>
          <Route index element={<Navigate to="test-bank" replace />} />
          <Route path="test-bank" element={<TestBankPage />} />
          <Route path="upload" element={<UploadCoursePage />} />
          <Route path="results" element={<ClassResultsPage />} />
        </Route>
      </Route>

      <Route path="/student" element={<RequireRole role="student" />}>
        <Route element={<StudentLayout />}>
          <Route index element={<Navigate to="assignment" replace />} />
          <Route path="assignment" element={<AssignmentPage />} />
          <Route path="results" element={<MyPloResultPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
