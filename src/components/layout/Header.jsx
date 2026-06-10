import React from 'react'
import { AppBar, Box, IconButton, Toolbar, Typography, Chip, Stack, Button } from '@mui/material'
import { useAuth } from '../../contexts/AuthContext'
import NotificationBell from '../notifications/NotificationBell'
import { SIDEBAR_WIDTH } from './Sidebar'

// The header will be simple, with a hamburger icon on mobile, and user details on the right.
function Header({ onMobileMenuToggle }) {
  const { displayName, city, role, logout } = useAuth()

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: { lg: `calc(100% - ${SIDEBAR_WIDTH}px)` },
        ml: { lg: `${SIDEBAR_WIDTH}px` },
        background: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        color: '#111827',
        zIndex: (theme) => theme.zIndex.drawer + 1
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={onMobileMenuToggle}
            sx={{ mr: 2, display: { lg: 'none' } }}
          >
            ☰
          </IconButton>
          {/* We can put a page title here if we want, or just leave it clean */}
        </Box>

        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'right' }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {displayName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {city ? `${city} • ` : ''}{role}
            </Typography>
          </Box>
          <NotificationBell />
          <Button
            variant="outlined"
            size="small"
            onClick={logout}
            sx={{
              borderColor: '#e5e7eb',
              color: '#4b5563',
              '&:hover': {
                borderColor: '#d1d5db',
                background: '#f9fafb'
              }
            }}
          >
            Logout
          </Button>
        </Stack>
      </Toolbar>
    </AppBar>
  )
}

export default Header
