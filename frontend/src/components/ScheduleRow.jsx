import { CalendarClock, Users } from 'lucide-react'
import { Link } from 'react-router'

function urgency(days) {
    if (days < 0) return ['Passed', 'bg-rose-50 text-rose-700']
    if (days === 0) return ['Today', 'bg-amber-50 text-amber-800']
    if (days === 1) return ['Tomorrow', 'bg-blue-50 text-blue-700']
    return [`In ${days} days`, 'bg-slate-100 text-slate-700']
}

export default function ScheduleRow({ event }) {
    const { application, type, date, days, label } = event
    const interview = type === 'interview'
    const Icon = interview ? Users : CalendarClock
    const [badge, colors] = urgency(days)

    return (
        <li className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:gap-5 sm:px-6">
            <div className="flex min-w-0 flex-1 gap-3">
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${interview
                    ? 'bg-violet-50 text-violet-700' : 'bg-blue-50 text-blue-600'}`}>
                    <Icon size={19} aria-hidden="true" />
                </span>
                <div className="min-w-0 [overflow-wrap:anywhere]">
                    <p className="text-xs font-medium text-slate-600">
                        {interview ? 'Interview' : 'Application deadline'}
                    </p>
                    <Link
                        to={`/applications?search=${encodeURIComponent(application.company_name)}`}
                        className="font-semibold text-slate-900 hover:text-blue-700 hover:underline"
                        aria-label={`View applications at ${application.company_name}`}
                    >
                        {application.company_name}
                    </Link>
                    <p className="text-sm text-slate-600">{application.role}</p>
                </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-col sm:items-end">
                <time dateTime={date} className="text-sm font-medium text-slate-800">{label}</time>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${colors}`}>{badge}</span>
            </div>
        </li>
    )
}
