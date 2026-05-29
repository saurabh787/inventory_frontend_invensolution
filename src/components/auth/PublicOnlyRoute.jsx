import { Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, defaultRoute } = useAuth()

  if (isAuthenticated) {
    return <Navigate to={defaultRoute} replace />
  }

  return children
}

export default PublicOnlyRoute
