import { readApiResponse } from './readApiResponse.js'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token')

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        },
    })

    const data = await readApiResponse(response)

    if (
        response.status === 401 &&
        data.code === 'SESSION_INVALID' &&
        token &&
        localStorage.getItem('token') === token
    ) {
        localStorage.removeItem('token')
        window.location.replace('/login')
    }

    if (!response.ok) {
        throw new Error(typeof data.message === 'string' && data.message ? data.message : 'Something went wrong')
    }

    return data
}
