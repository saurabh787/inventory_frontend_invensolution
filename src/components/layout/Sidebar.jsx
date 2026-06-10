import React from 'react'
import { Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, useTheme, Collapse } from '@mui/material'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { NAV_ITEMS_BY_ROLE, ROLES } from '../../config/authConfig'

export const SIDEBAR_WIDTH = 260

function Sidebar({ mobileOpen, onMobileClose }) {
  const theme = useTheme()
  const { role } = useAuth()
  const navItems = NAV_ITEMS_BY_ROLE[role] || NAV_ITEMS_BY_ROLE[ROLES.CITY_USER]
  const [openSubMenus, setOpenSubMenus] = React.useState({})

  const handleSubMenuClick = (label) => {
    setOpenSubMenus((prev) => ({ ...prev, [label]: !prev[label] }))
  }

  const getIconForLabel = (label) => {
    switch (label) {
      case 'Dashboard': return '📊'
      case 'Total Stock': return '📦'
      case 'Warehouse': return '🏭'
      case 'Fail Parts': return '⚠'
      case 'Dispatch': return '🚚'
      case 'Receive': return '📥'
      case 'Upload': return '☁'
      case 'History': return '🕒'
      case 'Admin Dispatches': return '🏢'
      default: return '📄'
    }
  }
  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            display: 'grid',
            placeItems: 'center',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #0f766e 0%, #134e4a 100%)',
            color: '#fff',
            fontWeight: 800,
            boxShadow: '0 4px 12px rgba(15, 118, 110, 0.2)'
          }}
        >
          IS
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 700, color: '#111827' }}>
          Inventory
        </Typography>
      </Box>

      <List sx={{ px: 2, flex: 1 }}>
        {navItems.map((item) => (
          <React.Fragment key={item.to || item.label}>
            {item.children ? (
              <>
                <ListItem disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    onClick={() => handleSubMenuClick(item.label)}
                    sx={{
                      borderRadius: '8px',
                      py: 1,
                      color: '#4b5563',
                      '&:hover': { backgroundColor: '#f3f4f6' }
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 40, color: 'inherit', fontSize: '1.2rem' }}>
                      {item.icon || getIconForLabel(item.label)}
                    </ListItemIcon>
                    <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 500, fontSize: '0.95rem' }} />
                    <Typography variant="body2" sx={{ ml: 1, color: 'inherit' }}>
                      {openSubMenus[item.label] ? '▲' : '▼'}
                    </Typography>
                  </ListItemButton>
                </ListItem>
                <Collapse in={openSubMenus[item.label]} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {item.children.map((child) => (
                      <ListItem key={child.to} disablePadding sx={{ mb: 0.5, pl: 3 }}>
                        <ListItemButton
                          component={NavLink}
                          to={child.to}
                          onClick={onMobileClose}
                          sx={{
                            borderRadius: '8px',
                            py: 1,
                            color: '#4b5563',
                            '&.active': {
                              backgroundColor: '#0f766e',
                              color: '#fff',
                              '& .MuiListItemIcon-root': { color: '#fff' }
                            },
                            '&:hover:not(.active)': { backgroundColor: '#f3f4f6' }
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: 40, color: 'inherit', fontSize: '1.2rem' }}>
                            {child.icon || getIconForLabel(child.label)}
                          </ListItemIcon>
                          <ListItemText primary={child.label} primaryTypographyProps={{ fontWeight: 500, fontSize: '0.95rem' }} />
                        </ListItemButton>
                      </ListItem>
                    ))}
                  </List>
                </Collapse>
              </>
            ) : (
              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={NavLink}
                  to={item.to}
                  onClick={onMobileClose}
                  sx={{
                    borderRadius: '8px',
                    py: 1,
                    color: '#4b5563',
                    '&.active': {
                      backgroundColor: '#0f766e',
                      color: '#fff',
                      '& .MuiListItemIcon-root': { color: '#fff' }
                    },
                    '&:hover:not(.active)': { backgroundColor: '#f3f4f6' }
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40, color: 'inherit', fontSize: '1.2rem' }}>
                    {item.icon || getIconForLabel(item.label)}
                  </ListItemIcon>
                  <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 500, fontSize: '0.95rem' }} />
                </ListItemButton>
              </ListItem>
            )}
          </React.Fragment>
        ))}
      </List>
      
      <Box sx={{ p: 3 }}>
        <Typography variant="caption" color="text.secondary">
          Role: {role}
        </Typography>
      </Box>
    </Box>
  )

  return (
    <Box component="nav" sx={{ width: { lg: SIDEBAR_WIDTH }, flexShrink: { lg: 0 } }}>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }} // Better open performance on mobile
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: SIDEBAR_WIDTH,
            borderRight: '1px solid #e5e7eb',
            bgcolor: '#ffffff'
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: SIDEBAR_WIDTH,
            borderRight: '1px solid #e5e7eb',
            bgcolor: '#ffffff'
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  )
}

export default Sidebar
