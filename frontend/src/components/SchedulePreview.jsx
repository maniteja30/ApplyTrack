import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import useSchedule from '../hooks/useSchedule'
import ScheduleRow from './ScheduleRow'

export default function SchedulePreview({ applications }) {
    const events = useSchedule(applications).filter(event => event.days >= 0).slice(0, 3)
    if (!events.length) return null

    return (
        <section className="mt-10">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-slate-900">Upcoming deadlines and interviews</h3>
                <Link to="/deadlines" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:underline">
                    View schedule <ArrowRight size={16} aria-hidden="true" />
                </Link>
            </div>
            <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm">
                {events.map(event => <ScheduleRow key={event.key} event={event} />)}
            </ul>
        </section>
    )
}
