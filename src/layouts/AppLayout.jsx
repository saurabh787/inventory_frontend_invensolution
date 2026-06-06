import { AppBar, Box, Button, Chip, Container, Stack, Toolbar, Typography } from '@mui/material'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { NAV_ITEMS_BY_ROLE, ROLES } from '../config/authConfig'
import { useAuth } from '../contexts/AuthContext'
import NotificationBell from '../components/notifications/NotificationBell'

function AppLayout() {
  const navigate = useNavigate()
  const { role, displayName, city, logout } = useAuth()
  const navItems = NAV_ITEMS_BY_ROLE[role] || NAV_ITEMS_BY_ROLE[ROLES.CITY_USER]

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: 'rgba(255, 250, 243, 0.84)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid rgba(31, 41, 55, 0.08)',
          color: 'text.primary',
        }}
      >
        <Toolbar sx={{ py: 1, gap: 2, flexWrap: 'wrap' }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexGrow: 1 }}>
            <Box
              sx={{
                width: 46,
                height: 46,
                display: 'grid',
                placeItems: 'center',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #0f766e 0%, #134e4a 100%)',
                color: '#fff',
                boxShadow: '0 14px 28px rgba(15, 118, 110, 0.26)',
              }}
            >
              <Typography sx={{ fontWeight: 800 }}>IS</Typography>
            </Box>
            <Box>
              <Typography variant="h6">Inventory System</Typography>
              <Typography variant="body2" color="text.secondary">
                {displayName} {city ? `• ${city}` : ''}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
            {navItems.map((item) => (
              <Button
                key={item.to}
                component={NavLink}
                to={item.to}
                sx={{
                  px: 2,
                  py: 1,
                  borderRadius: '999px',
                  color: 'text.secondary',
                  '&.active': {
                    color: '#fff',
                    backgroundColor: 'primary.main',
                  },
                }}
              >
                {item.label}
              </Button>
            ))}
            <NotificationBell />
            <Chip label={role || ROLES.CITY_USER} variant="outlined" />
            <Button
              variant="outlined"
              onClick={() => {
                logout()
                navigate('/login', { replace: true })
              }}
            >
              Logout
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Outlet />
      </Container>
    </Box>
  )
}

export default AppLayout
