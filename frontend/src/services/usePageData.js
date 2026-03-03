import { useEffect, useState } from 'react'

function usePageData(fetcher) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    fetcher()
      .then((response) => {
        if (active) {
          setData(response)
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Unable to load data')
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [fetcher])

  return { data, loading, error }
}

export default usePageData
