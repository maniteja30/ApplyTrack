import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

function useApplications({ search = '', status = '' } = {}) {
    const [result, setResult] = useState(null)
    const [revision, setRevision] = useState(0)

    const params = new URLSearchParams()

    if (search.trim()) {
        params.set('search', search.trim())
    }

    if (status) {
        params.set('status', status)
    }

    const query = params.toString()
    const endpoint = query ? `/applications?${query}` : '/applications'

    useEffect(() => {
        const controller = new AbortController()
        const { signal } = controller

        const loadApplications = async () => {
            try {
                const data = await apiRequest(endpoint, { signal })

                if (!signal.aborted) {
                    setResult({ endpoint, revision, applications: data.applications, error: '' })
                }
            } catch (error) {
                if (!signal.aborted) {
                    setResult({ endpoint, revision, applications: [], error: error.message })
                }
            }
        }

        loadApplications()

        return () => controller.abort()
    }, [endpoint, revision])

    const refreshApplications = () => {
        setRevision((current) => current + 1)
    }

    const loading = result?.endpoint !== endpoint || result?.revision !== revision

    return {
        applications: loading ? [] : result.applications,
        loading,
        error: loading ? '' : result.error,
        refreshApplications,
    }
}

export default useApplications
