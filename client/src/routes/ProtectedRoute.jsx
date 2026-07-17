import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { can } from '../utils/permissions.js'
import { FullScreenLoader } from '../components/ui/Spinner.jsx'
import Forbidden from '../pages/Forbidden.jsx'

// Guarda rota: exige autenticação e (opcional) permissão de módulo.
export default function ProtectedRoute({ children, module, action = 'view' }) {
  const { isAuthenticated, loading, role } = useAuth()
  const location = useLocation()

  if (loading) return <FullScreenLoader />
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />

  if (module && !can(role, module, action)) return <Forbidden />

  return children
}