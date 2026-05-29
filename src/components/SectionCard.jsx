import { Box, Paper, Stack, Typography } from '@mui/material'

function SectionCard({ eyebrow, title, description, children, action }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 3 },
        border: '1px solid rgba(31, 41, 55, 0.08)',
        backgroundColor: 'background.paper',
        boxShadow: '0 18px 48px rgba(15, 23, 42, 0.08)',
      }}
    >
      <Stack spacing={2.5}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
          <Stack spacing={1} sx={{ minWidth: 0 }}>
          {eyebrow ? (
            <Typography
              variant="overline"
              sx={{ color: 'secondary.main', fontWeight: 700, letterSpacing: '0.16em' }}
            >
              {eyebrow}
            </Typography>
          ) : null}
          <Typography variant="h4">{title}</Typography>
          {description ? (
            <Typography color="text.secondary">{description}</Typography>
          ) : null}
          </Stack>
          {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
        </Stack>
        {children}
      </Stack>
    </Paper>
  )
}

export default SectionCard
