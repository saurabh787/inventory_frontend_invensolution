import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import Dashboard from './pages/Dashboard'
import UploadPage from './pages/UploadPage'
import DataManagement from './pages/DataManagement'
import UploadHistoryPage from './pages/UploadHistoryPage'
import LoginPage from './pages/LoginPage'
import DispatchListPage from './pages/dispatch/DispatchListPage'
import DispatchDetailsPage from './pages/dispatch/DispatchDetailsPage'
import AdminDispatchListPage from './pages/admin/AdminDispatchListPage'
import AdminDispatchDetailsPage from './pages/admin/AdminDispatchDetailsPage'
import RemovedParts from './pages/RemovedParts'
import StatusRequestsPage from './pages/admin/StatusRequestsPage'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import RequireAuth from './components/auth/RequireAuth'
import PublicOnlyRoute from './components/auth/PublicOnlyRoute'
import { ROLES } from './config/authConfig'

function HomeRedirect() {
  const { defaultRoute } = useAuth()
  return <Navigate to={defaultRoute} replace />
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />

          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route index element={<HomeRedirect />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/data" element={<Navigate to="/data/fail-part-claims" replace />} />
              <Route path="/data/:dataType" element={<DataManagement />} />

              <Route element={<RequireAuth allowedRoles={[ROLES.CITY_USER]} />}>
                <Route path="/dispatches" element={<DispatchListPage />} />
                <Route path="/dispatches/:id" element={<DispatchDetailsPage />} />
              </Route>

              <Route element={<RequireAuth allowedRoles={[ROLES.SUPER_ADMIN]} />}>
                <Route path="/upload" element={<UploadPage />} />
                <Route path="/upload-history" element={<UploadHistoryPage />} />
                <Route path="/removed-parts" element={<RemovedParts />} />
                <Route path="/admin/status-requests" element={<StatusRequestsPage />} />
                <Route path="/admin/dispatches" element={<AdminDispatchListPage />} />
                <Route path="/admin/dispatches/:id" element={<AdminDispatchDetailsPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
