import { useEffect, useMemo, useState } from 'react'
import { Alert, Box, Button, Chip, FormControl, InputLabel, MenuItem, Paper, Select, Stack, TextField, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function LoginPage() {
  const navigate = useNavigate()
  const { login, getLoginCities } = useAuth()
  const [username, setUsername] = useState('superadmin')
  const [password, setPassword] = useState('super-admin-demo')
  const [city, setCity] = useState('ALL')
  const [cities, setCities] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingCities, setIsLoadingCities] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    const loadCities = async () => {
      setIsLoadingCities(true)
      try {
        const nextCities = await getLoginCities()
        if (isMounted) {
          setCities(Array.isArray(nextCities) ? nextCities : [])
        }
      } catch (loadError) {
        if (isMounted) {
          setCities([])
          setError(loadError.response?.data?.message || loadError.message || 'Unable to load cities.')
        }
      } finally {
        if (isMounted) {
          setIsLoadingCities(false)
        }
      }
    }

    loadCities()

    return () => {
      isMounted = false
    }
  }, [getLoginCities])

  const cityOptions = useMemo(() => ['ALL', ...cities], [cities])

  const slugifyCity = (value) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')

  const applyCityDefaults = (selectedCity) => {
    setCity(selectedCity)

    if (selectedCity === 'ALL') {
      setUsername('superadmin')
      setPassword('super-admin-demo')
      return
    }

    const slug = slugifyCity(selectedCity)
    setUsername(`${slug}_user`)
    setPassword(`${slug}-demo`)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')

    try {
      const session = await login({ username, password, city })
      navigate(session.defaultRoute || '/dashboard', { replace: true })
    } catch (loginError) {
      const serverMessage = loginError.response?.data?.message || ''
      const friendlyMessage = loginError.response?.status === 401 ? 'Wrong username or password' : serverMessage
      setError(friendlyMessage || loginError.message || 'Login failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
        py: 4,
        background: 'radial-gradient(circle at top, rgba(15, 118, 110, 0.16), transparent 32%), linear-gradient(180deg, #f7f3ec 0%, #efe6d8 100%)',
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: 'min(960px, 100%)',
          overflow: 'hidden',
          border: '1px solid rgba(31, 41, 55, 0.08)',
          boxShadow: '0 28px 80px rgba(15, 23, 42, 0.16)',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.1fr 0.9fr' },
        }}
      >
        <Box
          sx={{
            p: { xs: 3, md: 5 },
            background: 'linear-gradient(160deg, #0f766e 0%, #0f172a 100%)',
            color: '#fff',
          }}
        >
          <Stack spacing={2.5}>
            <Chip label="Inventory Security" sx={{ alignSelf: 'flex-start', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }} variant="outlined" />
            <Typography variant="h2" sx={{ fontSize: { xs: '2.25rem', md: '3.5rem' }, lineHeight: 1.02 }}>
              Sign in with a city-scoped account.
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.8)', maxWidth: 560 }}>
              The backend issues JWTs with role and city claims. Choose ALL for super admin or choose a city to log in as that city's user account.
            </Typography>

            <Stack spacing={1.5}>
              <Paper elevation={0} sx={{ p: 2, backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.16)', color: '#fff' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  City account pattern
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.82)' }}>
                  Username: city_name_user
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.82)' }}>
                  Password: city-name-demo
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.66)' }}>
                  The dropdown is populated from the backend city list.
                </Typography>
              </Paper>
              <Paper elevation={0} sx={{ p: 2, backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.16)', color: '#fff' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  Available cities
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.82)' }}>
                  {isLoadingCities ? 'Loading city list...' : `${cities.length} city${cities.length === 1 ? '' : 's'} found.`}
                </Typography>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
                  {cityOptions.slice(0, 12).map((entry) => (
                    <Chip key={entry} label={entry} size="small" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }} variant="outlined" />
                  ))}
                </Stack>
              </Paper>
            </Stack>
          </Stack>
        </Box>

        <Box sx={{ p: { xs: 3, md: 5 }, backgroundColor: 'background.paper' }}>
          <Stack component="form" spacing={2.5} onSubmit={handleSubmit}>
            <Box>
              <Typography variant="overline" sx={{ color: 'secondary.main', fontWeight: 700, letterSpacing: '0.18em' }}>
                Sign in
              </Typography>
              <Typography variant="h4">Inventory access</Typography>
              <Typography color="text.secondary">
                Use the demo credentials to reach the appropriate role-aware workspace.
              </Typography>
            </Box>

            {error ? <Alert severity="error">{error}</Alert> : null}

            <TextField label="Username" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" fullWidth />
            <TextField label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" fullWidth />

            <FormControl fullWidth>
              <InputLabel id="city-select-label">City</InputLabel>
              <Select labelId="city-select-label" label="City" value={city} onChange={(event) => applyCityDefaults(event.target.value)}>
                {cityOptions.map((entry) => (
                  <MenuItem key={entry} value={entry}>
                    {entry}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Login'}
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  )
}

export default LoginPage
