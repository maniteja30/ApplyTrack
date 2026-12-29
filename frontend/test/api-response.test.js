import test from 'node:test'
import assert from 'node:assert/strict'
import { readApiResponse } from '../src/services/readApiResponse.js'

test('keeps session error codes and success data intact', async () => {
    for (const body of [{ code: 'SESSION_INVALID' }, { applications: [] }]) {
        assert.deepEqual(await readApiResponse(Response.json(body)), body)
    }
})

test('HTML and empty replies give a useful message without showing the raw reply', async () => {
    for (const text of ['<html>Gateway error</html>', '']) {
        await assert.rejects(readApiResponse(new Response(text)), /Could not confirm the result/)
    }
})

test('rejects unexpected JSON shapes', async () => {
    for (const value of [null, [], 42]) {
        await assert.rejects(readApiResponse(Response.json(value)), /unexpected response/)
    }
})

test('preserves request cancellation', async () => {
    const error = new Error('Cancelled')
    error.name = 'AbortError'
    await assert.rejects(readApiResponse({ json: async () => { throw error } }), e => e === error)
})

test('keeps the original parsing error out of the public message but available as cause', async () => {
    const original = new SyntaxError('private response details')
    const response = { json: async () => { throw original } }

    await assert.rejects(readApiResponse(response), error => {
        assert.equal(error.cause, original)
        assert.match(error.message, /Could not confirm the result/)
        assert.doesNotMatch(error.message, /private response details/)
        return true
    })
})
