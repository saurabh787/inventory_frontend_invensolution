import { useState } from 'react'
import { Alert, Stack, Typography } from '@mui/material'
import SectionCard from '../components/SectionCard'
import UploadTypeCard from '../components/upload/UploadTypeCard'
import { uploadInventoryFile } from '../services/api'

function UploadPage() {
  const uploadDefinitions = [
    {
      key: 'failParts',
      title: 'Fail Part Claims',
      description: 'Uploads warranty and fail-part records with row-level validation.',
      headers: ['Date', 'JC Number', 'Part Number', 'Part Name', 'Claim Type', 'Quantity', 'Amount', 'City', 'Vehicle Number', 'Chassis Number', 'Tag'],
    },
    {
      key: 'warehouseStock',
      title: 'Warehouse Stock',
      description: 'Uploads warehouse stock positions with SKU and warehouse-level quantities.',
      headers: ['SKU Code', 'Product Name', 'Warehouse Code', 'Available Quantity', 'Last Updated'],
    },
    {
      key: 'jobCard',
      title: 'JOB CARD DATA',
      description: 'Uploads job card records with header-based detection, flexible column order, and row-level validation.',
      headers: ['JC #', 'Job Card Created Date', 'Status', 'Job Card Closed Date', 'Service Type', 'SR Status', 'Service Advisor ID', 'Veh Registration No', 'Chassis No', 'Model'],
    },
    {
      key: 'serviceId',
      title: 'SERVICE ID',
      description: 'Uploads service identity rows using aliases so the sheet can evolve without breaking the import.',
      headers: ['User ID', 'External Status', 'Using Person', 'Remarks', 'Location', 'Station'],
    },
  ]

  const createInitialState = () =>
    uploadDefinitions.reduce((state, definition) => {
      state[definition.key] = {
        file: null,
        isUploading: false,
        progress: 0,
        result: null,
        error: '',
      }
      return state
    }, {})

  const [uploadStates, setUploadStates] = useState(createInitialState)

  const handleFileChange = (uploadKey, event) => {
    const file = event.target.files?.[0] ?? null
    setUploadStates((previousState) => ({
      ...previousState,
      [uploadKey]: {
        ...previousState[uploadKey],
        file,
        progress: 0,
        result: null,
        error: '',
      },
    }))
  }

  const handleUpload = async (uploadKey) => {
    const currentState = uploadStates[uploadKey]

    if (!currentState.file) {
      setUploadStates((previousState) => ({
        ...previousState,
        [uploadKey]: {
          ...previousState[uploadKey],
          error: 'Choose an Excel file before uploading.',
        },
      }))
      return
    }

    setUploadStates((previousState) => ({
      ...previousState,
      [uploadKey]: {
        ...previousState[uploadKey],
        isUploading: true,
        progress: 0,
        result: null,
        error: '',
      },
    }))

    try {
      const response = await uploadInventoryFile(uploadKey, currentState.file, (progress) => {
        setUploadStates((previousState) => ({
          ...previousState,
          [uploadKey]: {
            ...previousState[uploadKey],
            progress,
          },
        }))
      })

      setUploadStates((previousState) => ({
        ...previousState,
        [uploadKey]: {
          ...previousState[uploadKey],
          isUploading: false,
          progress: 100,
          result: response,
          error: '',
        },
      }))
    } catch (uploadError) {
      setUploadStates((previousState) => ({
        ...previousState,
        [uploadKey]: {
          ...previousState[uploadKey],
          isUploading: false,
          progress: 0,
          result: null,
          error:
            uploadError.response?.data?.message ||
            uploadError.message ||
            'Upload failed. Check the backend server and try again.',
        },
      }))
    }
  }

  return (
    <Stack spacing={3} sx={{ overflowY: 'auto', flex: 1, pr: 1 }}>
      <SectionCard
        eyebrow="Phase 2 Uploads"
        title="Multi-import Excel flow for operational data"
          description="The backend and frontend now support multiple Excel import types with header normalization, alias mapping, and row-level validation."
      >
        <Alert severity="info" variant="outlined">
            Accepted formats: <strong>.xlsx</strong> and <strong>.xls</strong>. The backend validates headers, skips empty rows, saves valid data, and returns row-level errors for invalid entries.
        </Alert>
      </SectionCard>

      <Stack
        spacing={3}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', xl: '1fr 1fr' },
        }}
      >
        {uploadDefinitions.map((definition) => (
          <UploadTypeCard
            key={definition.key}
            definition={definition}
            state={uploadStates[definition.key]}
            onFileChange={handleFileChange}
            onUpload={handleUpload}
          />
        ))}
      </Stack>

      <Typography color="text.secondary">
        Each upload type now has its own parser and validator, while the shared Excel engine handles header normalization, dynamic column detection, and safe cell extraction.
      </Typography>
    </Stack>
  )
}

export default UploadPage
