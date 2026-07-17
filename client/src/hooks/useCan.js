import { useAuth } from '../context/AuthContext.jsx'
import { can as canFn } from '../utils/permissions.js'

// Hook de permissões RBAC para uso em componentes/páginas.
export const useCan = () => {
  const { role } = useAuth()
  return {
    can: (module, action = 'view') => canFn(role, module, action),
    role,
  }
}

export default useCan