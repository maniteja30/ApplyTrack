const dayMs = 86400000
const statuses = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected']
const format = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
})

export const ranges = { all: 'All time', week: 'Last 7 days', month: 'Last 30 days', quarter: 'Last 90 days' }
const lengths = { week: 7, month: 30, quarter: 90 }

function appliedDay(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
    const date = new Date(value + 'T00:00:00Z')
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null
    return date.getTime() / dayMs
}

// Keep daily detail for short spans and limit the number of bars on small screens.
function activity(days, first, last) {
    if (!days.length) return []
    const span = last - first + 1
    const step = span <= 30 ? 1 : span <= 91 ? 7 : Math.ceil(span / 18)
    const bins = []
    for (let start = first; start <= last; start += step) {
        const end = Math.min(last, start + step - 1)
        const from = format.format(start * dayMs)
        const to = format.format(end * dayMs)
        bins.push({ from, to, label: start === end ? from : from + ' – ' + to, count: 0 })
    }
    for (const day of days) {
        bins[Math.floor((day - first) / step)].count++
    }
    return bins
}

export function summarize(applications, range, today) {
    const length = Object.hasOwn(lengths, range) ? lengths[range] : 0
    const counts = Object.fromEntries(statuses.map(status => [status, 0]))
    const days = []
    let total = 0
    let undated = 0
    let first = length ? today - length + 1 : today
    let last = today

    for (const application of applications) {
        const day = appliedDay(application.applied_date)
        if (day === null) undated++
        if (length && (day === null || day < first || day > today)) continue

        total++
        if (Object.hasOwn(counts, application.status)) counts[application.status]++
        if (day !== null) {
            days.push(day)
            first = Math.min(first, day)
            last = Math.max(last, day)
        }
    }

    const share = count => total ? Math.round(count * 1000 / total) / 10 : 0
    return {
        total, undated, dated: days.length,
        active: counts.Applied + counts.Assessment + counts.Interview,
        offerRate: share(counts.Offer),
        rejectionRate: share(counts.Rejected),
        distribution: statuses.map(status => ({
            status, count: counts[status], percent: share(counts[status]),
        })),
        bins: activity(days, first, last),
    }
}
