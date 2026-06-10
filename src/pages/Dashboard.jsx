import { Alert, Box, Chip, LinearProgress, Stack, Typography, Button } from '@mui/material'
import { useState } from 'react'
import SectionCard from '../components/SectionCard'
import useApiStatus from '../hooks/useApiStatus'
import ExportDataModal from '../components/modals/ExportDataModal'

const milestones = [
  'Spring Boot backend scaffolded',
  'PostgreSQL configuration added',
  'Axios client connected to backend base URL',
  'Upload endpoint and upload page ready',
]

function Dashboard() {
  const { loading, message, error } = useApiStatus()
  const [exportModalOpen, setExportModalOpen] = useState(false)

  return (
    <Stack spacing={3}>
      <SectionCard
        eyebrow="Project Status"
        title="Inventory foundation is wired for Phase 1"
        description="This dashboard proves the frontend can talk to the backend before we add Excel parsing or inventory rules."
      >
        {loading ? <LinearProgress color="secondary" /> : null}
        {!loading && message ? (
          <Alert severity="success">Backend response: {message}</Alert>
        ) : null}
        {!loading && error ? (
          <Alert severity="error">
            Backend connection failed. Start the Spring app and verify PostgreSQL credentials.
          </Alert>
        ) : null}
      </SectionCard>

      <Box
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr' },
        }}
      >
        <Box>
          <SectionCard
            eyebrow="Connection Check"
            title="Frontend to backend call"
            description="The app calls GET /api/test through Axios using the shared API client."
          >
            <Typography color="text.secondary">
              {loading
                ? 'Checking backend availability...'
                : message || error || 'No response yet.'}
            </Typography>
          </SectionCard>
        </Box>
        <Box>
          <SectionCard
            eyebrow="Scope Guardrails"
            title="What stays out of Phase 1"
            description="We are keeping the setup clean and focused on infrastructure."
          >
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip label="No Excel parsing" color="secondary" variant="outlined" />
              <Chip label="No filtering" color="secondary" variant="outlined" />
              <Chip label="No inventory logic" color="secondary" variant="outlined" />
            </Stack>
          </SectionCard>
        </Box>
      </Box>

      <SectionCard
        eyebrow="Data Management"
        title="Export Inventory Data"
        description="Download your data to Excel for reporting and backups."
      >
        <Button variant="contained" color="primary" onClick={() => setExportModalOpen(true)}>
          Export Data
        </Button>
      </SectionCard>

      <SectionCard
        eyebrow="Foundation Checklist"
        title="Current milestones"
        description="These are the pieces now present in the codebase."
      >
        <Stack spacing={1.25}>
          {milestones.map((item) => (
            <Alert key={item} severity="info" variant="outlined">
              {item}
            </Alert>
          ))}
        </Stack>
      </SectionCard>
      
      <ExportDataModal open={exportModalOpen} onClose={() => setExportModalOpen(false)} />
    </Stack>
  )
}

export default Dashboard
