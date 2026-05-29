import { Button, Stack } from '@mui/material'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { tableOrder, tableConfig } from '../../config/tableConfig'

function DataTypeButtons() {
  const { accessibleDataTypes } = useAuth()
  const visibleTableOrder = tableOrder.filter((key) => accessibleDataTypes.includes(key))

  return (
    <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
      {visibleTableOrder.map((key) => {
        const config = tableConfig[key]

        return (
          <Button
            key={key}
            component={NavLink}
            to={config.route}
            variant="outlined"
            sx={{
              px: 2,
              py: 1.1,
              borderRadius: '999px',
              fontWeight: 700,
              '&.active': {
                color: '#fff',
                borderColor: 'primary.main',
                backgroundColor: 'primary.main',
                boxShadow: '0 12px 24px rgba(15, 118, 110, 0.18)',
              },
            }}
          >
            {config.label}
          </Button>
        )
      })}
    </Stack>
  )
}

export default DataTypeButtons