import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/tokens.css'
import { AuthProvider } from './components/auth/AuthContext'
import { AppRoutes } from './app/router'

// The Vite sample (App.tsx, App.css, index.css, assets/) is kept on disk but no longer imported (FE_PLAN approval, 2026-12-01).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)
