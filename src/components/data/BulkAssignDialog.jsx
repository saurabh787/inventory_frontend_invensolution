import React, { useState } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  Alert,
} from '@mui/material'
import { bulkAssignTotalStockSerials } from '../../services/dataService'

export default function BulkAssignDialog({ open, onClose, onSuccess }) {
  const [partNumber, setPartNumber] = useState('')
  const [serialText, setSerialText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    setError('')
    if (!partNumber.trim()) {
      setError('Part number is required.')
      return
    }

    const serials = serialText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    if (serials.length === 0) {
      setError('Please provide at least one serial number.')
      return
    }

    setSubmitting(true)
    try {
      const result = await bulkAssignTotalStockSerials(partNumber.trim(), serials)
      onSuccess(result)
      handleClose()
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to bulk assign serials.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!submitting) {
      setPartNumber('')
      setSerialText('')
      setError('')
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Bulk Assign Serial Numbers</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2, mt: 1 }}>
          Paste a list of serial numbers (one per line) to assign them to available total stock items.
        </DialogContentText>
        <TextField
          autoFocus
          margin="dense"
          label="Part Number"
          type="text"
          fullWidth
          variant="outlined"
          value={partNumber}
          onChange={(e) => setPartNumber(e.target.value)}
          disabled={submitting}
          sx={{ mb: 2 }}
        />
        <TextField
          margin="dense"
          label="Serial Numbers (One per line)"
          type="text"
          fullWidth
          multiline
          rows={6}
          variant="outlined"
          value={serialText}
          onChange={(e) => setSerialText(e.target.value)}
          disabled={submitting}
        />
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={submitting}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={submitting}>
          Assign Serials
        </Button>
      </DialogActions>
    </Dialog>
  )
}
