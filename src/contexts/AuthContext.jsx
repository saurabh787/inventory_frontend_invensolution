/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  clearAuthSession,
  getDefaultRouteForRole,
  getLoginCities,
  getStoredAuthSession,
  isSuperAdminRole,
  loginWithCredentials,
  saveAuthSession,
} from '../services/authService'
import { AUTH_SESSION_CHANGED_EVENT } from '../config/authConfig'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getStoredAuthSession())

  useEffect(() => {
    const syncSession = () => {
      setSession(getStoredAuthSession())
    }

    window.addEventListener('storage', syncSession)
    window.addEventListener(AUTH_SESSION_CHANGED_EVENT, syncSession)

    return () => {
      window.removeEventListener('storage', syncSession)
      window.removeEventListener(AUTH_SESSION_CHANGED_EVENT, syncSession)
    }
  }, [])

  const value = useMemo(() => {
    const role = session?.role || ''

    return {
      session,
      isAuthenticated: Boolean(session?.token),
      role,
      username: session?.username || '',
      displayName: session?.displayName || session?.username || '',
      city: session?.city || '',
      token: session?.token || '',
      defaultRoute: getDefaultRouteForRole(role),
      accessibleDataTypes: session?.accessibleDataTypes || [],
      isSuperAdmin: isSuperAdminRole(role),
      login: async ({ username, password, city }) => {
        const nextSession = await loginWithCredentials(username, password, city)
        setSession(nextSession)
        return nextSession
      },
      getLoginCities,
      logout: () => {
        clearAuthSession()
        setSession(null)
      },
      replaceSession: (nextSession) => {
        saveAuthSession(nextSession)
        setSession(nextSession)
      },
    }
  }, [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
