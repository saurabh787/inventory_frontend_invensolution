import React, { useState } from 'react'
import { Box, Toolbar } from '@mui/material'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import PageContainer from '../components/layout/PageContainer'

function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleMobileToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', bgcolor: '#f3f4f6' }}>
      <Header onMobileMenuToggle={handleMobileToggle} />
      <Sidebar mobileOpen={mobileOpen} onMobileClose={handleMobileToggle} />
      
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          height: '100vh',
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          width: { lg: `calc(100% - 260px)` }
        }}
      >
        <Toolbar /> {/* Spacer for fixed header */}
        <PageContainer>
          <Outlet />
        </PageContainer>
      </Box>
    </Box>
  )
}

export default AppLayout
