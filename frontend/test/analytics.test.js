import test from 'node:test'
import assert from 'node:assert/strict'
import { summarize } from '../src/utils/analytics.js'
import { localDay } from '../src/utils/deadlines.js'

const today = localDay(new Date(2027, 0, 2, 0, 15))
const row = (applied_date, status = 'Applied') => ({ applied_date, status })
const report = (rows, range = 'all') => summarize(rows, range, today)

test('nine applications produce seven active and two equal outcome shares', () => {
    const statuses = [...Array(5).fill('Applied'), 'Interview', 'Assessment', 'Offer', 'Rejected']
    const result = report(statuses.map(status => row('2026-12-31', status)))
    assert.equal(result.total, 9)
    assert.equal(result.active, 7)
    assert.equal(result.offerRate, 11.1)
    assert.equal(result.rejectionRate, 11.1)
    assert.deepEqual(result.distribution.map(item => item.count), [5, 1, 1, 1, 1])
})

test('empty data has finite rates and no activity', () => {
    const result = report([])
    assert.equal(result.offerRate, 0)
    assert.equal(result.rejectionRate, 0)
    assert.deepEqual(result.bins, [])
})

test('undated applications count only in all-time summaries', () => {
    const rows = [row(null, 'Offer'), row('2026-02-30'), row('2027-01-01')]
    assert.equal(report(rows).undated, 2)
    assert.equal(report(rows).dated, 1)
    assert.equal(report(rows).offerRate, 33.3)
    assert.equal(report(rows, 'week').total, 1)
    assert.equal(report(rows, 'week').offerRate, 0)
    assert.deepEqual(report([row(null)]).bins, [])
})

for (const [range, length] of [['week', 7], ['month', 30], ['quarter', 90]]) {
    test(range + ' includes both boundaries and excludes tomorrow and the preceding day', () => {
        const offset = n => new Date((today + n) * 86400000).toISOString().slice(0, 10)
        const result = report([row(offset(-length)), row(offset(1 - length), 'Offer'),
            row(offset(0)), row(offset(1))], range)
        assert.equal(result.total, 2)
        assert.equal(result.offerRate, 50)
        assert.equal(result.bins[0].count, 1)
        assert.equal(result.bins.at(-1).count, 1)
        assert.equal(result.bins.at(-1).to, '2 Jan 2027')
    })
}

test('groups same-day applications and keeps quiet days across New Year', () => {
    const result = report([row('2026-12-31'), row('2026-12-31'), row('2027-01-02')])
    assert.deepEqual(result.bins.map(bin => bin.count), [2, 0, 1])
})

test('long histories retain every dated application with bounded chart size', () => {
    const { bins } = report([row('2010-03-15'), row('2024-02-29'), row('2027-01-02')])
    assert.ok(bins.length <= 18)
    assert.equal(bins.reduce((sum, bin) => sum + bin.count, 0), 3)
})
