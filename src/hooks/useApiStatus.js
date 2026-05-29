import { useEffect, useState } from 'react'
import { testBackend } from '../services/api'

function useApiStatus() {
  const [status, setStatus] = useState({
    loading: true,
    message: '',
    error: '',
  })

  useEffect(() => {
    let active = true

    const loadStatus = async () => {
      try {
        const message = await testBackend()

        if (active) {
          setStatus({
            loading: false,
            message,
            error: '',
          })
        }
      } catch (error) {
        if (active) {
          setStatus({
            loading: false,
            message: '',
            error:
              error.response?.data?.message ||
              error.message ||
              'Unable to reach the backend.',
          })
        }
      }
    }

    loadStatus()

    return () => {
      active = false
    }
  }, [])

  return status
}

export default useApiStatus
