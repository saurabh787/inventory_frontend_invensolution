import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Grid,
  Typography,
  Box,
  Alert
} from '@mui/material'

const DISPATCH_STATUSES = [
  'PENDING',
  'PACKED',
  'DISPATCHED',
  'IN_TRANSIT',
  'DELIVERED',
  'CANCELLED'
]

function DispatchPlanningModal({ open, onClose, selectedRows, onDispatch }) {
  const [formData, setFormData] = useState({
    dispatchStatus: 'PENDING',
    dispatchDate: '',
    dispatchPacking: '',
    dispatchSlipNo: '',
    dispatchLrNumber: '',
    dispatchTotalQty: 0,
    dispatchTotalWeight: 0,
    dispatchLrDate: ''
  })
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (open && selectedRows?.length > 0) {
      // Auto-calculate defaults
      const totalQty = selectedRows.reduce((sum, row) => sum + (Number(row.quantity) || 0), 0)
      const today = new Date().toISOString().split('T')[0]
      
      setFormData(prev => ({
        ...prev,
        dispatchStatus: 'PENDING',
        dispatchDate: today,
        dispatchLrDate: today,
        dispatchTotalQty: totalQty,
        dispatchTotalWeight: 0, // No weight field available by default in total stock
        dispatchPacking: '',
        dispatchSlipNo: '',
        dispatchLrNumber: ''
      }))
      setError(null)
    }
  }, [open, selectedRows])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const payload = {
        ...formData,
        stockIds: selectedRows.map(row => row.id),
        dispatchTotalQty: Number(formData.dispatchTotalQty) || 0,
        dispatchTotalWeight: Number(formData.dispatchTotalWeight) || 0
      }
      
      await onDispatch(payload)
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to dispatch')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={!loading ? onClose : undefined} maxWidth="sm" fullWidth>
      <DialogTitle>Dispatch Planning</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Selected Items: {selectedRows?.length || 0}
            </Typography>
          </Box>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Dispatch Status"
                name="dispatchStatus"
                value={formData.dispatchStatus}
                onChange={handleChange}
                required
                disabled={loading}
              >
                {DISPATCH_STATUSES.map(status => (
                  <MenuItem key={status} value={status}>{status}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                type="date"
                fullWidth
                label="Dispatch Date"
                name="dispatchDate"
                value={formData.dispatchDate}
                onChange={handleChange}
                slotProps={{ inputLabel: { shrink: true } }}
                InputLabelProps={{ shrink: true }} // Fallback for older MUI versions
                required
                disabled={loading}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Dispatch Packing"
                name="dispatchPacking"
                value={formData.dispatchPacking}
                onChange={handleChange}
                placeholder="Box / Pallet / Bag"
                disabled={loading}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Dispatch Slip No"
                name="dispatchSlipNo"
                value={formData.dispatchSlipNo}
                onChange={handleChange}
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Dispatch LR Number"
                name="dispatchLrNumber"
                value={formData.dispatchLrNumber}
                onChange={handleChange}
                disabled={loading}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                type="date"
                fullWidth
                label="Dispatch LR Date"
                name="dispatchLrDate"
                value={formData.dispatchLrDate}
                onChange={handleChange}
                slotProps={{ inputLabel: { shrink: true } }}
                InputLabelProps={{ shrink: true }} // Fallback for older MUI versions
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                type="number"
                fullWidth
                label="Dispatch Total Qty"
                name="dispatchTotalQty"
                value={formData.dispatchTotalQty}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                type="number"
                fullWidth
                label="Dispatch Total Weight"
                name="dispatchTotalWeight"
                value={formData.dispatchTotalWeight}
                onChange={handleChange}
                disabled={loading}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Dispatching...' : 'Dispatch'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default DispatchPlanningModal
