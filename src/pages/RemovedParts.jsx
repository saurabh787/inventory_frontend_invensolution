import { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import SectionCard from '../components/SectionCard'
import SearchBar from '../components/data/SearchBar'
import {
  getRemovedParts,
  addRemovedPart,
  updateRemovedPart,
  toggleRemovedPart,
  deleteRemovedPart,
  uploadRemovedPartsFile,
} from '../services/removedPartsService'
import { formatBytes } from '../utils/formatBytes'

function formatDate(value) {
  if (!value) {
    return '-'
  }

  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function RemovedParts() {
  const [rows, setRows] = useState([])
  const [rowCount, setRowCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 20 })

  // Dialog State
  const [formOpen, setFormOpen] = useState(false)
  const [editingPart, setEditingPart] = useState(null)
  const [formPartNumber, setFormPartNumber] = useState('')
  const [formReason, setFormReason] = useState('')
  const [formError, setFormError] = useState('')
  const [formSaving, setFormSaving] = useState(false)

  // Upload Dialog State
  const [uploadOpen, setUploadOpen] = useState(false)
  const [uploadFile, setUploadFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadResult, setUploadResult] = useState(null)
  const [uploadError, setUploadError] = useState('')

  // Delete Confirmation Dialog State
  const [deleteId, setDeleteId] = useState(null)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const fetchRows = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await getRemovedParts({
        page: paginationModel.page,
        size: paginationModel.pageSize,
        search,
      })
      setRows(response.content || [])
      setRowCount(response.totalElements || 0)
    } catch (fetchError) {
      setError(
        fetchError.response?.data?.message || fetchError.message || 'Unable to load removed parts.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Reload when pagination, search change
  useEffect(() => {
    let active = true
    const timeoutId = window.setTimeout(() => {
      if (active) {
        fetchRows()
      }
    }, 250)

    return () => {
      active = false
      window.clearTimeout(timeoutId)
    }
  }, [paginationModel.page, paginationModel.pageSize, search])

  const handleToggleActive = async (id, currentActive) => {
    try {
      setError('')
      await toggleRemovedPart(id, !currentActive)
      fetchRows()
    } catch (toggleError) {
      setError(
        toggleError.response?.data?.message || toggleError.message || 'Unable to change status.'
      )
    }
  }

  const handleOpenAdd = () => {
    setEditingPart(null)
    setFormPartNumber('')
    setFormReason('')
    setFormError('')
    setFormOpen(true)
  }

  const handleOpenEdit = (part) => {
    setEditingPart(part)
    setFormPartNumber(part.partNumber)
    setFormReason(part.reason || '')
    setFormError('')
    setFormOpen(true)
  }

  const handleSavePart = async () => {
    if (!formPartNumber.trim()) {
      setFormError('Part number is required.')
      return
    }

    setFormSaving(true)
    setFormError('')

    try {
      if (editingPart) {
        await updateRemovedPart(editingPart.id, {
          partNumber: formPartNumber.trim(),
          reason: formReason.trim(),
        })
      } else {
        await addRemovedPart({
          partNumber: formPartNumber.trim(),
          reason: formReason.trim(),
        })
      }
      setFormOpen(false)
      fetchRows()
    } catch (saveError) {
      setFormError(
        saveError.response?.data?.message || saveError.message || 'Unable to save removed part.'
      )
    } finally {
      setFormSaving(false)
    }
  }

  const handleOpenDelete = (id) => {
    setDeleteId(id)
    setDeleteConfirmOpen(true)
  }

  const handleDeletePart = async () => {
    if (!deleteId) return

    setDeleting(true)
    try {
      await deleteRemovedPart(deleteId)
      setDeleteConfirmOpen(false)
      fetchRows()
    } catch (deleteError) {
      setError(
        deleteError.response?.data?.message ||
          deleteError.message ||
          'Unable to delete removed part.'
      )
      setDeleteConfirmOpen(false)
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  const handleUploadFileChange = (event) => {
    const file = event.target.files?.[0] ?? null
    setUploadFile(file)
    setUploadProgress(0)
    setUploadResult(null)
    setUploadError('')
  }

  const handleUploadRemoveList = async () => {
    if (!uploadFile) {
      setUploadError('Choose an Excel file before uploading.')
      return
    }

    setUploading(true)
    setUploadProgress(0)
    setUploadResult(null)
    setUploadError('')

    try {
      const result = await uploadRemovedPartsFile(uploadFile, (progress) => {
        setUploadProgress(progress)
      })
      setUploadResult(result)
      setUploadFile(null)
      fetchRows()
    } catch (error) {
      setUploadError(
        error.response?.data?.message ||
          error.message ||
          'Upload failed. Check backend server and file format.'
      )
    } finally {
      setUploading(false)
    }
  }

  const columns = useMemo(
    () => [
      {
        field: 'partNumber',
        headerName: 'Part Number',
        flex: 1,
        minWidth: 150,
      },
      {
        field: 'reason',
        headerName: 'Reason',
        flex: 1.5,
        minWidth: 200,
        renderCell: (params) => params.value || '-',
      },
      {
        field: 'active',
        headerName: 'Status',
        width: 140,
        renderCell: (params) => (
          <FormControlLabel
            control={
              <Switch
                checked={Boolean(params.value)}
                onChange={() => handleToggleActive(params.row.id, params.value)}
                color="primary"
                size="small"
              />
            }
            label={params.value ? 'Active' : 'Inactive'}
            sx={{ m: 0 }}
          />
        ),
      },
      {
        field: 'createdAt',
        headerName: 'Removed At',
        width: 170,
        renderCell: (params) => formatDate(params.value),
      },
      {
        field: 'createdBy',
        headerName: 'Removed By',
        width: 150,
        renderCell: (params) => params.value || '-',
      },
      {
        field: 'actions',
        headerName: 'Actions',
        width: 160,
        sortable: false,
        renderCell: (params) => (
          <Stack direction="row" spacing={1}>
            <Button size="small" variant="outlined" onClick={() => handleOpenEdit(params.row)}>
              Edit
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={() => handleOpenDelete(params.row.id)}
            >
              Delete
            </Button>
          </Stack>
        ),
      },
    ],
    []
  )

  const visibleErrors = uploadResult?.errors?.slice(0, 6) ?? []
  const hiddenErrorCount = Math.max((uploadResult?.errors?.length ?? 0) - visibleErrors.length, 0)

  return (
    <Stack spacing={3}>
      <SectionCard
        eyebrow="Master Data"
        title="Removed Parts Management"
        description="Parts listed here will be dynamically excluded from Fail Part Claims search, counts, exports, and dispatch lists."
        action={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={() => setUploadOpen(true)}>
              Upload Remove List
            </Button>
            <Button variant="contained" onClick={handleOpenAdd}>
              Add Removed Part
            </Button>
          </Stack>
        }
      >
        <Alert severity="info" variant="outlined">
          Hiding part numbers here controls their visibility across all modules globally. You do not need to delete the original inventory claims.
        </Alert>

        <Box sx={{ maxWidth: 600 }}>
          <SearchBar
            value={search}
            placeholder="Search by Part Number or Reason"
            onChange={(value) => {
              setSearch(value)
              setPaginationModel((current) => ({ ...current, page: 0 }))
            }}
          />
        </Box>
      </SectionCard>

      <SectionCard
        eyebrow="Listings"
        title="Blocked Parts"
        action={<Chip label={`${rowCount.toLocaleString()} parts`} size="small" variant="outlined" />}
      >
        {error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : null}
        <Box sx={{ minHeight: 520 }}>
          <DataGrid
            autoHeight
            rows={rows}
            columns={columns}
            loading={loading}
            rowCount={rowCount}
            paginationMode="server"
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            pageSizeOptions={[10, 20, 50]}
            disableRowSelectionOnClick
            disableColumnFilter
            disableColumnMenu
            localeText={{ noRowsLabel: 'No removed parts found.' }}
            sx={{
              border: '1px solid rgba(31, 41, 55, 0.08)',
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: 'rgba(15, 118, 110, 0.06)',
                position: 'sticky',
                top: 0,
                zIndex: 1,
              },
            }}
          />
        </Box>
      </SectionCard>

      {/* Add / Edit Dialog */}
      <Dialog open={formOpen} onClose={() => !formSaving && setFormOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{editingPart ? 'Edit Removed Part' : 'Add Removed Part'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Part Number"
              required
              fullWidth
              value={formPartNumber}
              onChange={(e) => setFormPartNumber(e.target.value)}
              disabled={formSaving}
              autoFocus
            />
            <TextField
              label="Reason / Remarks"
              fullWidth
              multiline
              rows={3}
              value={formReason}
              onChange={(e) => setFormReason(e.target.value)}
              disabled={formSaving}
              placeholder="e.g. Obsolete, Part no longer available, Recalled"
            />
            {formError ? <Alert severity="error">{formError}</Alert> : null}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFormOpen(false)} disabled={formSaving}>
            Cancel
          </Button>
          <Button onClick={handleSavePart} variant="contained" disabled={formSaving}>
            {formSaving ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Excel Upload Dialog */}
      <Dialog open={uploadOpen} onClose={() => !uploading && setUploadOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload Removed Parts List</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <DialogContentText>
              Select an Excel spreadsheet containing removed part numbers. Only one column is required (with header like: <strong>Part Number</strong>, <strong>Part No</strong>, <strong>Part_No</strong>, or <strong>Part#</strong>). Optional <strong>Reason</strong> column will be imported if present.
            </DialogContentText>
            
            <Stack direction="row" spacing={1.5}>
              <Button component="label" variant="outlined" disabled={uploading}>
                Select File
                <Box
                  component="input"
                  type="file"
                  hidden
                  accept=".xlsx,.xls"
                  onChange={handleUploadFileChange}
                />
              </Button>
              <Button
                variant="contained"
                onClick={handleUploadRemoveList}
                disabled={uploading || !uploadFile}
              >
                {uploading ? 'Uploading...' : 'Upload List'}
              </Button>
            </Stack>

            {uploadFile ? (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip label={uploadFile.name} color="primary" variant="outlined" />
                <Chip label={formatBytes(uploadFile.size)} variant="outlined" />
              </Stack>
            ) : null}

            {uploading ? (
              <Stack spacing={1}>
                <LinearProgress variant="determinate" value={uploadProgress} color="primary" />
                <Typography variant="body2" color="text.secondary">
                  Upload progress: {uploadProgress}%
                </Typography>
              </Stack>
            ) : null}

            {uploadError ? <Alert severity="error">{uploadError}</Alert> : null}

            {uploadResult ? (
              <Stack spacing={2}>
                <Alert severity={uploadResult.failedRows > 0 ? 'warning' : 'success'}>
                  {uploadResult.failedRows > 0
                    ? `${uploadResult.successRows} parts saved, ${uploadResult.failedRows} entries failed validation.`
                    : `Successfully imported ${uploadResult.successRows} parts from sheet.`}
                </Alert>

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip label={`Total Rows: ${uploadResult.totalRows}`} />
                  <Chip label={`Success: ${uploadResult.successRows}`} color="success" variant="outlined" />
                  <Chip label={`Failed: ${uploadResult.failedRows}`} color="warning" variant="outlined" />
                  <Chip label={`Duplicates: ${uploadResult.duplicateRows}`} color="info" variant="outlined" />
                </Stack>

                {uploadResult.errors?.length ? (
                  <>
                    <Divider />
                    <Stack spacing={1}>
                      <Typography variant="subtitle2">Import Validation Errors</Typography>
                      <List dense sx={{ p: 0 }}>
                        {visibleErrors.map((error, idx) => (
                          <ListItem key={`err-${idx}`} sx={{ px: 0 }}>
                            <ListItemText
                              primary={`Row ${error.row}: ${error.reason}`}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                      {hiddenErrorCount > 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          {hiddenErrorCount} more errors returned.
                        </Typography>
                      ) : null}
                    </Stack>
                  </>
                ) : null}
              </Stack>
            ) : null}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadOpen(false)} disabled={uploading}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteConfirmOpen} onClose={() => !deleting && setDeleteConfirmOpen(false)}>
        <DialogTitle>Delete Removed Part</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete this part from the removed list? This will immediately make it visible to all users again.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)} disabled={deleting}>
            Cancel
          </Button>
          <Button onClick={handleDeletePart} color="error" variant="contained" disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}

export default RemovedParts
