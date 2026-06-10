import React, { useState } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Alert,
  Stack,
} from '@mui/material'
import { addWarehouseStock } from '../../services/dataService'

export default function WarehouseStockAddModal({ open, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    skuCode: '',
    productName: '',
    warehouseCode: '',
    availableQuantity: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async () => {
    setError('')
    if (!formData.skuCode.trim()) {
      setError('SKU / Part Number is required.')
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        skuCode: formData.skuCode.trim(),
        productName: formData.productName.trim(),
        warehouseCode: formData.warehouseCode.trim(),
        availableQuantity: formData.availableQuantity === '' ? null : parseInt(formData.availableQuantity, 10),
      }
      
      const result = await addWarehouseStock(payload)
      onSuccess(result)
      handleClose()
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to add warehouse stock.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!submitting) {
      setFormData({
        skuCode: '',
        productName: '',
        warehouseCode: '',
        availableQuantity: '',
      })
      setError('')
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add Manual Warehouse Stock</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            autoFocus
            label="SKU / Part Number (Required)"
            name="skuCode"
            value={formData.skuCode}
            onChange={handleChange}
            fullWidth
            required
            disabled={submitting}
          />
          <TextField
            label="Product Name"
            name="productName"
            value={formData.productName}
            onChange={handleChange}
            fullWidth
            disabled={submitting}
          />
          <TextField
            label="Warehouse Code"
            name="warehouseCode"
            value={formData.warehouseCode}
            onChange={handleChange}
            fullWidth
            disabled={submitting}
          />
          <TextField
            label="Available Quantity"
            name="availableQuantity"
            type="number"
            value={formData.availableQuantity}
            onChange={handleChange}
            fullWidth
            disabled={submitting}
          />
        </Stack>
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
          Save Entry
        </Button>
      </DialogActions>
    </Dialog>
  )
}
