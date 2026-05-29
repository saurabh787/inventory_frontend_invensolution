import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material'
import SectionCard from '../SectionCard'
import { formatBytes } from '../../utils/formatBytes'

function UploadTypeCard({ definition, state, onFileChange, onUpload }) {
  const visibleErrors = state.result?.errors?.slice(0, 6) ?? []
  const hiddenErrorCount = Math.max((state.result?.errors?.length ?? 0) - visibleErrors.length, 0)

  return (
    <SectionCard
      eyebrow="Excel Upload"
      title={definition.title}
      description={definition.description}
    >
      <Stack spacing={2}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {definition.headers.map((header) => (
            <Chip key={header} label={header} variant="outlined" size="small" />
          ))}
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <Button component="label" variant="outlined">
            Select File
            <Box
              component="input"
              type="file"
              hidden
              accept=".xlsx,.xls"
              onChange={(event) => onFileChange(definition.key, event)}
            />
          </Button>

          <Button
            variant="contained"
            color="secondary"
            onClick={() => onUpload(definition.key)}
            disabled={state.isUploading}
          >
            {state.isUploading ? 'Uploading...' : `Upload ${definition.title}`}
          </Button>
        </Stack>

        {state.file ? (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={state.file.name} color="primary" variant="outlined" />
            <Chip label={formatBytes(state.file.size)} variant="outlined" />
          </Stack>
        ) : null}

        {state.isUploading ? (
          <Stack spacing={1}>
            <LinearProgress variant="determinate" value={state.progress} color="secondary" />
            <Typography variant="body2" color="text.secondary">
              Upload progress: {state.progress}%
            </Typography>
          </Stack>
        ) : null}

        {state.error ? <Alert severity="error">{state.error}</Alert> : null}

        {state.result ? (
          <Stack spacing={2}>
            <Alert severity={state.result.failedRows > 0 ? 'warning' : 'success'}>
              {state.result.failedRows > 0
                ? `${state.result.successRows} rows saved, ${state.result.failedRows} rows failed validation.`
                : `All ${state.result.successRows} rows were saved successfully.`}
            </Alert>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip label={`Total Rows: ${state.result.totalRows}`} />
              <Chip label={`Success: ${state.result.successRows}`} color="success" variant="outlined" />
              <Chip label={`Failed: ${state.result.failedRows}`} color="warning" variant="outlined" />
            </Stack>

            {state.result.errors?.length ? (
              <>
                <Divider />
                <Stack spacing={1}>
                  <Typography variant="subtitle2">Validation Errors</Typography>
                  <List dense sx={{ p: 0 }}>
                    {visibleErrors.map((error) => (
                      <ListItem key={`${definition.key}-${error.row}-${error.reason}`} sx={{ px: 0 }}>
                        <ListItemText
                          primary={`Row ${error.row}: ${error.reason}`}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                  {hiddenErrorCount > 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      {hiddenErrorCount} more errors were returned by the API.
                    </Typography>
                  ) : null}
                </Stack>
              </>
            ) : null}
          </Stack>
        ) : null}
      </Stack>
    </SectionCard>
  )
}

export default UploadTypeCard
