const dayMs = 86400000
const formatter = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
})

export function localDay(now = new Date()) {
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / dayMs
}

export function buildSchedule(applications, today) {
    const events = []

    function add(application, type, date) {
        if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return
        const instant = new Date(date + 'T00:00:00Z')
        if (Number.isNaN(instant.getTime()) || instant.toISOString().slice(0, 10) !== date) return

        const days = instant.getTime() / dayMs - today
        if (days < 0 && type === 'interview') return

        events.push({
            application, type, date, days,
            label: formatter.format(instant),
            key: application.id + '-' + type,
        })
    }

    for (const application of applications) {
        if (application.status === 'Offer' || application.status === 'Rejected') continue
        add(application, 'deadline', application.deadline)
        add(application, 'interview', application.interview_date)
    }

    return events.sort((a, b) => a.days - b.days || a.key.localeCompare(b.key))
}

export function groupSchedule(events, type, range, order) {
    const groups = new Map()
    const ordered = order === 'latest' ? [...events].reverse() : events
    for (const event of ordered) {
        const { days } = event
        if (type !== 'all' && event.type !== type) continue
        if (range === 'past' && days >= 0) continue
        if (range === 'upcoming' && days < 0) continue
        if (range === 'week' && (days < 0 || days >= 7)) continue

        let name = 'Later'
        if (days < 0) name = 'Past deadlines'
        else if (days === 0) name = 'Today'
        else if (days === 1) name = 'Tomorrow'
        else if (days < 7) name = 'Next few days'

        if (!groups.has(name)) groups.set(name, [])
        groups.get(name).push(event)
    }
    return [...groups]
}
