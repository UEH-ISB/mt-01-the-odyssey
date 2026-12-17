import { Navigate, Route, Routes } from 'react-router-dom'
import { DevStates, HOME, Shell } from './components/Shell'
import { useAuth } from './lib/hooks'
import { AssignmentList, AssignmentRun } from './pages/Assignment'
import ClassResults, { StudentProgress } from './pages/ClassResults'
import Forbidden from './pages/Forbidden'
import Login from './pages/Login'
import MyUlo from './pages/MyUlo'
import TestBank from './pages/TestBank'
import Upload from './pages/Upload'

export default function App() {
  const { user } = useAuth()
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/403" element={<Forbidden />} />
        <Route path="/lecturer" element={<Shell role="lecturer" />}>
          <Route path="test-bank" element={<TestBank />} />
          <Route path="upload" element={<Upload />} />
          <Route path="results" element={<ClassResults />} />
          <Route path="results/:id" element={<StudentProgress />} />
        </Route>
        <Route path="/student" element={<Shell role="student" />}>
          <Route path="assignment" element={<AssignmentList />} />
          <Route path="assignment/:key" element={<AssignmentRun />} />
          <Route path="results" element={<MyUlo />} />
        </Route>
        <Route path="*" element={<Navigate to={user ? HOME[user.role] : '/login'} replace />} />
      </Routes>
      <DevStates />
    </>
  )
}
