import { useEffect, useState } from 'react'
import { Badge, Box, Button, CircularProgress, Divider, List, ListItemButton, ListItemText, Popover, Stack, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { getNotifications, getUnreadNotificationCount, markNotificationRead } from '../../services/dataService'
import { NOTIFICATION_STATE_CHANGED_EVENT } from '../../config/notificationConfig'

function NotificationBell() {
  const navigate = useNavigate()
  const [anchorEl, setAnchorEl] = useState(null)
  const [count, setCount] = useState(0)
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)

  const loadCount = async () => {
    try {
      const response = await getUnreadNotificationCount()
      setCount(response.count || 0)
    } catch {
      setCount(0)
    }
  }

  const loadNotifications = async () => {
    try {
      setLoading(true)
      const response = await getNotifications({ page: 0, size: 10 })
      setNotifications(response.content || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    const loadInitialCount = async () => {
      try {
        const response = await getUnreadNotificationCount()
        if (active) {
          setCount(response.count || 0)
        }
      } catch {
        if (active) {
          setCount(0)
        }
      }
    }

    loadInitialCount()

    const handleRefresh = () => {
      loadInitialCount()
      if (anchorEl) {
        loadNotifications()
      }
    }

    window.addEventListener(NOTIFICATION_STATE_CHANGED_EVENT, handleRefresh)

    return () => {
      active = false
      window.removeEventListener(NOTIFICATION_STATE_CHANGED_EVENT, handleRefresh)
    }
  }, [anchorEl])

  const handleOpen = async (event) => {
    setAnchorEl(event.currentTarget)
    await Promise.all([loadCount(), loadNotifications()])
  }

  const handleNotificationClick = async (notification) => {
    const updated = notification.isRead ? notification : await markNotificationRead(notification.id)
    setAnchorEl(null)
    await loadCount()
    navigate(updated.targetUrl || notification.targetUrl || '/dashboard')
  }

  const open = Boolean(anchorEl)

  return (
    <>
      <Badge badgeContent={count} color="secondary" max={99}>
        <Button variant="outlined" onClick={handleOpen} sx={{ minWidth: 44, px: 1.25 }}>
          Bell
        </Button>
      </Badge>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box sx={{ width: 360, maxWidth: 'calc(100vw - 32px)' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Notifications</Typography>
            <Typography variant="body2" color="text.secondary">{count} unread</Typography>
          </Stack>
          <Divider />
          {loading ? (
            <Box sx={{ p: 3, display: 'grid', placeItems: 'center' }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <List disablePadding>
              {notifications.length === 0 ? (
                <Box sx={{ p: 2 }}>
                  <Typography color="text.secondary">No notifications yet.</Typography>
                </Box>
              ) : notifications.map((notification) => (
                <ListItemButton
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  sx={{ alignItems: 'flex-start', bgcolor: notification.isRead ? 'transparent' : 'action.hover' }}
                >
                  <ListItemText
                    primary={notification.title}
                    secondary={notification.message}
                    primaryTypographyProps={{ fontWeight: notification.isRead ? 500 : 800 }}
                  />
                </ListItemButton>
              ))}
            </List>
          )}
        </Box>
      </Popover>
    </>
  )
}

export default NotificationBell
