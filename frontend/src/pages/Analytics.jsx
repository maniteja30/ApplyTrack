import { Link, useSearchParams } from 'react-router'
import { BriefcaseBusiness, CalendarClock, CircleCheck, CircleX } from 'lucide-react'
import ActivityChart from '../components/ActivityChart'
import useApplications from '../hooks/useApplications'
import useLocalDay from '../hooks/useLocalDay'
import { inputClasses } from '../styles/form'
import { ranges, summarize } from '../utils/analytics'

const colors = {
    Applied: 'bg-sky-500',
    Assessment: 'bg-violet-500',
    Interview: 'bg-amber-500',
    Offer: 'bg-emerald-500',
    Rejected: 'bg-rose-500',
}

function Metric({ label, value, icon: Icon, color }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <dt className="flex items-center justify-between gap-1 text-sm font-medium text-slate-600">
                {label}
                <span className={`shrink-0 rounded-xl p-2 ${color}`}><Icon size={17} aria-hidden="true" /></span>
            </dt>
            <dd className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{value}</dd>
        </div>
    )
}

function StatusChart({ distribution }) {
    return (
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">Current status</h2>
            <p className="mt-1 text-sm text-slate-600">Count and share of selected applications</p>
            <ul className="mt-6 space-y-5">
                {distribution.map(({ status, count, percent }) => (
                    <li key={status}>
                        <div className="mb-2 flex justify-between gap-2 text-sm font-medium text-slate-800">
                            <span>{status}</span>
                            <span className="tabular-nums">{count} <span className="text-slate-500">({percent}%)</span></span>
                        </div>
                        <div aria-hidden="true" className="h-2 rounded-full bg-slate-100">
                            <div className={`h-full rounded-full ${colors[status]}`} style={{ width: `${percent}%` }} />
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    )
}

function Analytics() {
    const [params, setParams] = useSearchParams()
    const value = params.get('range')
    const range = Object.hasOwn(ranges, value) ? value : 'all'
    const { applications, loading, error, refreshApplications } = useApplications()
    const today = useLocalDay()
    const stats = summarize(applications, range, today)

    return (
        <div className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
            <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-sm font-semibold text-blue-600">YOUR JOB SEARCH</p>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Analytics</h1>
                    <p className="mt-2 text-sm text-slate-600 sm:text-base">
                        See when you applied and where your applications stand today.
                    </p>
                </div>
                <label className="shrink-0 sm:w-52">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Applied date</span>
                    <select
                        value={range}
                        onChange={event => setParams(event.target.value === 'all' ? {} : { range: event.target.value })}
                        className={`${inputClasses} bg-white`}
                    >
                        {Object.entries(ranges).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                    </select>
                </label>
            </header>

            {loading ? (
                <p role="status" className="mt-8 text-slate-600">Loading analytics…</p>
            ) : error ? (
                <div role="alert" className="mt-8 rounded-xl bg-rose-50 p-5 text-rose-800">
                    <p>{error}</p>
                    <button type="button" onClick={refreshApplications} className="mt-3 font-semibold underline">Try again</button>
                </div>
            ) : (
                <>
                    {stats.undated > 0 && (
                        <p className="mt-6 rounded-xl bg-blue-50 p-4 text-sm text-blue-900">
                            {stats.undated} {stats.undated === 1 ? 'application has' : 'applications have'} no valid applied date.
                            {' '}These count only in all-time totals and status metrics.
                        </p>
                    )}
                    {!stats.total ? (
                        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                            <h2 className="text-lg font-semibold text-slate-900">
                                {applications.length ? 'No applications in this period' : 'No applications yet'}
                            </h2>
                            <div className="mt-4 text-sm font-semibold text-blue-700">
                                {applications.length ? (
                                    <button type="button" onClick={() => setParams({})}>Show all time</button>
                                ) : (
                                    <Link to="/applications">Add your first application in My Applications</Link>
                                )}
                            </div>
                        </section>
                    ) : (
                        <>
                            <dl className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                                <Metric label="Total" value={stats.total} icon={BriefcaseBusiness} color="bg-blue-50 text-blue-600" />
                                <Metric label="Active" value={stats.active} icon={CalendarClock} color="bg-violet-50 text-violet-600" />
                                <Metric label="Offer rate" value={stats.offerRate + '%'} icon={CircleCheck} color="bg-emerald-50 text-emerald-700" />
                                <Metric label="Rejection rate" value={stats.rejectionRate + '%'} icon={CircleX} color="bg-rose-50 text-rose-600" />
                            </dl>
                            <p className="mt-4 text-sm text-slate-600">
                                Active includes Applied, Assessment and Interview. Rates use all applications in the selected period.
                            </p>
                            <div className="mt-6 grid items-start gap-6 xl:grid-cols-[3fr_2fr]">
                                <ActivityChart key={range} bins={stats.bins} dated={stats.dated} />
                                <StatusChart distribution={stats.distribution} />
                            </div>
                        </>
                    )}
                </>
            )}
        </div>
    )
}

export default Analytics
