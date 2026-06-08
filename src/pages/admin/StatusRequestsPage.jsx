import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material'
import SectionCard from '../../components/SectionCard'
import {
  getSystemSettings,
  updateSystemSettings,
  getStatusHistory,
  grantEditWindow
} from '../../services/dataService'

function StatusRequestsPage() {
  const [settingsLoading, setSettingsLoading] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [defaultDays, setDefaultDays] = useState(10)
  const [savingSettings, setSavingSettings] = useState(false)
  const [settingsError, setSettingsError] = useState('')
  const [settingsSuccess, setSettingsSuccess] = useState(false)

  const [history, setHistory] = useState([])
  const [historyError, setHistoryError] = useState('')

  // Custom Grant Dialog state
  const [customGrantRow, setCustomGrantRow] = useState(null) // holds row object
  const [customDays, setCustomDays] = useState('')
  const [granting, setGranting] = useState(false)
  const [grantError, setGrantError] = useState('')
  const [grantSuccess, setGrantSuccess] = useState('')

  const loadSettings = async () => {
    try {
      setSettingsLoading(true)
      const data = await getSystemSettings()
      setDefaultDays(data.defaultEditableDays || 10)
    } catch (err) {
      setSettingsError('Failed to load system settings.')
    } finally {
      setSettingsLoading(false)
    }
  }

  const loadHistory = async () => {
    try {
      setHistoryLoading(true)
      const data = await getStatusHistory()
      setHistory(data || [])
    } catch (err) {
      setHistoryError('Failed to load status change history.')
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    loadSettings()
    loadHistory()
  }, [])

  const handleSaveSettings = async () => {
    try {
      setSavingSettings(true)
      setSettingsError('')
      setSettingsSuccess(false)
      await updateSystemSettings(defaultDays)
      setSettingsSuccess(true)
    } catch (err) {
      setSettingsError(err.response?.data?.message || err.message || 'Failed to save settings.')
    } finally {
      setSavingSettings(false)
    }
  }

  const handleGrantWindow = async (itemId, days, partNo) => {
    try {
      setGrantError('')
      setGrantSuccess('')
      await grantEditWindow(itemId, days)
      setGrantSuccess(`Successfully granted ${days} days edit window to item ${partNo}`)
      loadHistory()
    } catch (err) {
      setGrantError(err.response?.data?.message || err.message || 'Failed to grant edit window.')
    }
  }

  const handleOpenCustomGrant = (row) => {
    setCustomGrantRow(row)
    setCustomDays('')
    setGrantError('')
    setGrantSuccess('')
  }

  const handleConfirmCustomGrant = async () => {
    if (!customGrantRow || !customDays) return
    const days = parseInt(customDays, 10)
    if (isNaN(days) || days <= 0) {
      setGrantError('Please enter a valid positive number of days.')
      return
    }

    setGranting(true)
    try {
      await grantEditWindow(customGrantRow.itemId, days)
      setCustomGrantRow(null)
      setGrantSuccess(`Successfully granted ${days} days edit window to item ${customGrantRow.partNumber}`)
      loadHistory()
    } catch (err) {
      setGrantError(err.response?.data?.message || err.message || 'Failed to grant edit window.')
    } finally {
      setGranting(false)
    }
  }

  return (
    <Stack spacing={4}>
      <SectionCard
        eyebrow="Admin Actions"
        title="Status Change & Request Management"
        description="Configure default permission windows and view/respond to status updates from regular users."
      >
        <Alert severity="info" variant="outlined">
          Regular users can always report short-supply by changing status from GENUINE to BOGUS. Reverting BOGUS back to GENUINE is locked after the edit window expires.
        </Alert>
      </SectionCard>

      {/* Global settings section */}
      <SectionCard eyebrow="System Configuration" title="Global Status Setting">
        {settingsLoading ? (
          <CircularProgress size={24} />
        ) : (
          <Stack spacing={2} sx={{ maxWidth: 500 }}>
            <Typography variant="body2" color="text.secondary">
              Set the default duration (in days) that regular users are allowed to revert an item's status back to GENUINE after reporting it as BOGUS.
            </Typography>

            <Stack direction="row" spacing={2} alignItems="center">
              <FormControl sx={{ minWidth: 200 }} size="small">
                <InputLabel id="default-days-label">Default Edit Window</InputLabel>
                <Select
                  labelId="default-days-label"
                  label="Default Edit Window"
                  value={defaultDays}
                  onChange={(e) => setDefaultDays(e.target.value)}
                  disabled={savingSettings}
                >
                  <MenuItem value={5}>5 Days</MenuItem>
                  <MenuItem value={10}>10 Days</MenuItem>
                  <MenuItem value={15}>15 Days</MenuItem>
                  <MenuItem value={30}>30 Days</MenuItem>
                </Select>
              </FormControl>

              <Button
                variant="contained"
                onClick={handleSaveSettings}
                disabled={savingSettings}
              >
                {savingSettings ? 'Saving...' : 'Save Default'}
              </Button>
            </Stack>

            {settingsError && <Alert severity="error">{settingsError}</Alert>}
            {settingsSuccess && <Alert severity="success">Default editable window successfully updated to {defaultDays} days.</Alert>}
          </Stack>
        )}
      </SectionCard>

      {/* Audit History / Requests table */}
      <SectionCard
        eyebrow="Audit Trail & Controls"
        title="Status Change Requests History"
        action={<Chip label={`${history.length} records`} size="small" variant="outlined" />}
      >
        {grantSuccess && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setGrantSuccess('')}>{grantSuccess}</Alert>}
        {grantError && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setGrantError('')}>{grantError}</Alert>}

        {historyLoading ? (
          <Box sx={{ p: 4, display: 'grid', placeItems: 'center' }}>
            <CircularProgress />
          </Box>
        ) : historyError ? (
          <Alert severity="error">{historyError}</Alert>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table sx={{ minWidth: 650 }}>
              <TableHead sx={{ bgcolor: 'rgba(15, 118, 110, 0.06)' }}>
                <TableRow>
                  <TableCell><strong>Part No</strong></TableCell>
                  <TableCell><strong>JC Number</strong></TableCell>
                  <TableCell><strong>User</strong></TableCell>
                  <TableCell><strong>Old Status</strong></TableCell>
                  <TableCell><strong>New Status</strong></TableCell>
                  <TableCell><strong>Date</strong></TableCell>
                  <TableCell><strong>Remarks / Reason</strong></TableCell>
                  <TableCell align="center"><strong>Set Editable Days (Restore Window)</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {history.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <Typography color="text.secondary" sx={{ py: 3 }}>
                        No status change history recorded yet.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  history.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.partNumber}</TableCell>
                      <TableCell>{row.jobCardNumber || '—'}</TableCell>
                      <TableCell>{row.changedBy}</TableCell>
                      <TableCell>
                        <Chip
                          label={row.oldStatus}
                          size="small"
                          color={row.oldStatus === 'GENUINE' ? 'success' : 'default'}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={row.newStatus}
                          size="small"
                          color={row.newStatus === 'BOGUS' ? 'error' : 'success'}
                        />
                      </TableCell>
                      <TableCell>
                        {new Intl.DateTimeFormat('en-GB', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }).format(new Date(row.changedAt))}
                      </TableCell>
                      <TableCell>{row.remarks || '—'}</TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleGrantWindow(row.itemId, 5, row.partNumber)}
                          >
                            5 Days
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleGrantWindow(row.itemId, 10, row.partNumber)}
                          >
                            10 Days
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleGrantWindow(row.itemId, 15, row.partNumber)}
                          >
                            15 Days
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            color="secondary"
                            onClick={() => handleOpenCustomGrant(row)}
                          >
                            Custom
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </SectionCard>

      {/* Custom Grant Window Dialog */}
      <Dialog open={Boolean(customGrantRow)} onClose={() => setCustomGrantRow(null)}>
        <DialogTitle>Grant Custom Edit Window</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Set a custom number of days for user restore window for part{' '}
            <strong>{customGrantRow?.partNumber}</strong>.
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            label="Restore Window (Days)"
            type="number"
            fullWidth
            variant="outlined"
            value={customDays}
            onChange={(e) => setCustomDays(e.target.value)}
            disabled={granting}
          />
          {grantError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {grantError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCustomGrantRow(null)} disabled={granting}>Cancel</Button>
          <Button onClick={handleConfirmCustomGrant} variant="contained" disabled={granting || !customDays}>
            Grant Window
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}

export default StatusRequestsPage
