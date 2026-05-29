import { Navigate, Outlet } from 'react-router-dom'
import { ROLES } from '../../config/authConfig'
import { useAuth } from '../../contexts/AuthContext'

function RequireAuth({ allowedRoles }) {
  const { isAuthenticated, role, defaultRoute } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to={defaultRoute || (role === ROLES.SUPER_ADMIN ? '/dashboard' : '/data/fail-part-claims')} replace />
  }

  return <Outlet />
}

export default RequireAuth
