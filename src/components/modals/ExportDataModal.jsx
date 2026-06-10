import { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControlLabel,
  Checkbox,
  FormGroup,
  Typography,
  Box,
  TextField,
  CircularProgress,
  Alert
} from '@mui/material'
import { generateExport } from '../../services/exportService'
import { useAuth } from '../../contexts/AuthContext'

const MODULES = [
  { id: 'CLAIMS', label: 'Fail Part Claims' },
  { id: 'DISPATCH', label: 'Dispatch Data' },
  { id: 'WAREHOUSE', label: 'Warehouse Stock' },
  { id: 'TOTAL_STOCK', label: 'Total Stock' },
  { id: 'REMOVED_PARTS', label: 'Removed Parts' }
]

function ExportDataModal({ open, onClose }) {
  const { isSuperAdmin } = useAuth()

  const [selectedModules, setSelectedModules] = useState(['CLAIMS', 'DISPATCH'])
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleModuleChange = (id) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    )
  }

  const handleExport = async () => {
    if (selectedModules.length === 0) {
      setError('Please select at least one module to export.')
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const modulesToExport = [...selectedModules]
      if (isSuperAdmin && selectedModules.includes('USERS_CHECK')) {
        modulesToExport.push('USERS')
      }

      await generateExport({
        startDate: startDate || null,
        endDate: endDate || null,
        modules: modulesToExport
      })
      onClose()
    } catch (err) {
      console.error('Export failed:', err)
      setError('Failed to generate export. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={!loading ? onClose : undefined} maxWidth="sm" fullWidth>
      <DialogTitle>Export Data</DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        <Typography variant="subtitle2" gutterBottom>
          Select Data to Export
        </Typography>
        <FormGroup sx={{ mb: 3 }}>
          {MODULES.map((mod) => (
            <FormControlLabel
              key={mod.id}
              control={
                <Checkbox
                  checked={selectedModules.includes(mod.id)}
                  onChange={() => handleModuleChange(mod.id)}
                  disabled={loading}
                />
              }
              label={mod.label}
            />
          ))}
          {isSuperAdmin && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={selectedModules.includes('USERS_CHECK')}
                  onChange={() => handleModuleChange('USERS_CHECK')}
                  disabled={loading}
                />
              }
              label="Users (Admin Only)"
            />
          )}
        </FormGroup>

        <Typography variant="subtitle2" gutterBottom>
          Date Range (Optional)
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            label="Start Date"
            type="date"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            disabled={loading}
          />
          <TextField
            label="End Date"
            type="date"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            disabled={loading}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button 
          onClick={handleExport} 
          variant="contained" 
          disabled={loading || selectedModules.length === 0}
          startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
        >
          {loading ? 'Generating...' : 'Download Excel'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ExportDataModal
