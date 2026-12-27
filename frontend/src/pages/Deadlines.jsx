import { Link, useSearchParams } from 'react-router'
import ScheduleRow from '../components/ScheduleRow'
import useApplications from '../hooks/useApplications'
import useSchedule from '../hooks/useSchedule'
import { inputClasses } from '../styles/form'
import { groupSchedule } from '../utils/deadlines'

const filters = {
    range: {
        label: 'Date range',
        options: { upcoming: 'Today and later', week: 'Next 7 days', past: 'Past deadlines', all: 'All dates' },
    },
    type: {
        label: 'Event type',
        options: { all: 'All events', deadline: 'Application deadlines', interview: 'Interviews' },
    },
    order: {
        label: 'Sort by',
        options: { earliest: 'Earliest first', latest: 'Latest first' },
    },
}

function Deadlines() {
    const [params, setParams] = useSearchParams()
    const { applications, loading, error, refreshApplications } = useApplications()
    const events = useSchedule(applications)

    const selected = (key) => {
        const { options } = filters[key]
        const value = params.get(key)
        return Object.hasOwn(options, value) ? value : Object.keys(options)[0]
    }

    const update = (key, value) => {
        const next = new URLSearchParams(params)
        next.set(key, value)
        setParams(next)
    }

    const groups = groupSchedule(events, selected('type'), selected('range'), selected('order'))
    const count = groups.reduce((total, [, rows]) => total + rows.length, 0)

    return (
        <div className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
            <header>
                <p className="mb-2 text-sm font-semibold text-blue-600">YOUR JOB SEARCH</p>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                    Upcoming Deadlines
                </h1>
                <p className="mt-2 text-sm text-slate-600 sm:text-base">
                    Track deadlines and interviews for active applications.
                </p>
            </header>

            <div className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-3">
                {Object.entries(filters).map(([key, { label, options }]) => (
                    <label key={key} className="min-w-0">
                        <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
                        <select
                            className={inputClasses}
                            value={selected(key)}
                            onChange={event => update(key, event.target.value)}
                        >
                            {Object.entries(options).map(([value, text]) => (
                                <option key={value} value={value}>{text}</option>
                            ))}
                        </select>
                    </label>
                ))}
            </div>

            {loading ? (
                <p role="status" className="mt-6 text-slate-600">Loading your schedule…</p>
            ) : error ? (
                <div role="alert" className="mt-6 rounded-xl bg-rose-50 p-5 text-rose-800">
                    <p>{error}</p>
                    <button type="button" onClick={refreshApplications} className="mt-3 font-semibold underline">
                        Try again
                    </button>
                </div>
            ) : (
                <>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
                        <p role="status" className="text-slate-600">{count} {count === 1 ? 'event' : 'events'}</p>
                        <Link to="/applications" className="font-semibold text-blue-700 hover:underline">
                            Manage applications
                        </Link>
                    </div>
                    {!count && (
                        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
                            <h2 className="font-semibold text-slate-900">No matching events</h2>
                            {events.length ? (
                                <button
                                    type="button"
                                    onClick={() => setParams({ range: 'all' })}
                                    className="mt-3 font-semibold text-blue-700 hover:underline"
                                >
                                    Show all dates and event types
                                </button>
                            ) : (
                                <p className="mt-2 text-sm text-slate-600">
                                    Add a deadline or upcoming interview to an active application in My Applications.
                                </p>
                            )}
                        </div>
                    )}
                    {groups.map(([name, rows]) => (
                        <section key={name} className="mt-8">
                            <h2 className="mb-3 text-lg font-bold text-slate-900">{name}</h2>
                            <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm">
                                {rows.map(event => <ScheduleRow key={event.key} event={event} />)}
                            </ul>
                        </section>
                    ))}
                </>
            )}
        </div>
    )
}

export default Deadlines
