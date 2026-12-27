import test from 'node:test'
import assert from 'node:assert/strict'
import { buildSchedule, groupSchedule, localDay } from '../src/utils/deadlines.js'

const today = localDay(new Date(2026, 11, 31, 23, 59))
const app = { id: 1, status: 'Applied', deadline: '2026-12-31', interview_date: '2027-01-01' }
const events = buildSchedule([app, { id: 2, deadline: '2026-12-30' },
    { id: 3, deadline: '2027-01-06' }, { id: 4, deadline: '2027-01-07' }], today)

test('uses the local day across New Year and keeps both event types', () => {
    assert.deepEqual(events.map(e => e.days), [-1, 0, 1, 6, 7])
    assert.equal(events[2].type, 'interview')
    assert.equal(events[2].label, '1 Jan 2027')
})

test('calendar days stay consecutive across clock changes and leap days', () => {
    for (const [year, month, day] of [[2026, 2, 8], [2026, 10, 1], [2024, 1, 29]]) {
        const start = localDay(new Date(year, month, day))
        assert.equal(localDay(new Date(year, month, day + 1)) - start, 1)
    }
})

test('omits closed applications and past interviews', () => {
    const rows = ['Rejected', 'Offer', 'Interview'].map(status => ({ ...app, status }))
    assert.deepEqual(buildSchedule(rows, today + 2).map(e => e.type), ['deadline'])
})

test('skips empty and invalid dates', () => {
    assert.deepEqual(buildSchedule([{ deadline: null }, { deadline: '2026-02-30' }, {}], today), [])
})

test('next seven days includes today through day six', () => {
    assert.deepEqual(groupSchedule(events, 'all', 'week', 'earliest').map(([name]) => name),
        ['Today', 'Tomorrow', 'Next few days'])
})

test('filters and reverses without changing the original order', () => {
    const groups = groupSchedule(events, 'deadline', 'upcoming', 'latest')
    assert.deepEqual(groups.flatMap(([, rows]) => rows.map(e => e.days)), [7, 6, 0])
    assert.equal(events[0].days, -1)
    assert.deepEqual(groupSchedule(events, 'interview', 'past', 'earliest'), [])
})

test('same-day interview and deadline have different keys', () => {
    const rows = buildSchedule([{ ...app, interview_date: app.deadline }], today)
    assert.equal(new Set(rows.map(e => e.key)).size, 2)
})
