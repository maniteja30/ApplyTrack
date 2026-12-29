export async function readApiResponse(response) {
    let data
    try {
        data = await response.json()
    } catch (error) {
        if (error.name === 'AbortError') throw error
        throw new Error(
            'Could not confirm the result. Refresh and check your data before trying again.',
            { cause: error }
        )
    }

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('The server returned an unexpected response.')
    }

    return data
}
