import React, { useEffect, useState, useMemo } from 'react'
import {
  Box,
  Typography,
  Button,
  Stack,
  Alert,
  Chip
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import SectionCard from '../../components/SectionCard'
import DynamicDataTable from '../../components/data/DynamicDataTable'
import CreateUserModal from '../../components/admin/CreateUserModal'
import { getUsers } from '../../services/userService'
import { getTableFilterOptions } from '../../services/dataService'

const UserManagement = () => {
  const [users, setUsers] = useState([])
  const [cities, setCities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  const fetchData = async () => {
    try {
      setLoading(true)
      const [usersData, filtersData] = await Promise.all([
        getUsers(),
        getTableFilterOptions('warehouseStock') // Borrowing city list from existing filter endpoint
      ])
      
      setUsers(usersData)
      setCities(filtersData.cities || [])
    } catch (err) {
      setError('Failed to load user management data.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const columns = useMemo(() => [
    { field: 'username', headerName: 'Username', flex: 1, minWidth: 150 },
    { field: 'displayName', headerName: 'Display Name', flex: 1, minWidth: 200 },
    { 
      field: 'role', 
      headerName: 'Role', 
      width: 150,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          size="small" 
          color={params.value === 'SUPER_ADMIN' ? 'secondary' : 'primary'} 
          variant="outlined" 
        />
      )
    },
    { field: 'city', headerName: 'City', width: 150 },
    { 
      field: 'enabled', 
      headerName: 'Status', 
      width: 120,
      renderCell: (params) => (
        <Chip 
          label={params.value ? 'Active' : 'Disabled'} 
          size="small" 
          color={params.value ? 'success' : 'error'} 
        />
      )
    },
    { 
      field: 'createdAt', 
      headerName: 'Created At', 
      width: 180,
      valueFormatter: (params) => {
        if (!params.value) return ''
        return new Date(params.value).toLocaleString()
      }
    }
  ], [])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flexGrow: 1, overflow: 'hidden' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h6">User Management</Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />}
          onClick={() => setModalOpen(true)}
        >
          Create User
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <SectionCard
        eyebrow="Users"
        title="Administered Accounts"
        description="Manage system access and city assignments."
        sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
      >
        <Box sx={{ flex: 1, minHeight: 0, mt: 2 }}>
          <DynamicDataTable
            columns={columns}
            rows={users}
            loading={loading}
            emptyMessage="No users found."
          />
        </Box>
      </SectionCard>

      <CreateUserModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchData}
        cities={cities}
      />
    </Box>
  )
}

export default UserManagement
