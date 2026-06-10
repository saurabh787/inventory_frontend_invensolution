import React from 'react'
import { Box } from '@mui/material'

export default function PageContainer({ children }) {
  return (
    <Box
      sx={{
        flexGrow: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
        p: { xs: 2, md: 3 },
      }}
    >
      {children}
    </Box>
  )
}
