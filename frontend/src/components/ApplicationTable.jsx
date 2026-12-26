import { Pencil, Trash2 } from 'lucide-react'

const statusClasses = {
    Applied: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    Assessment: 'bg-violet-50 text-violet-700 ring-violet-600/20',
    Interview: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    Offer: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    Rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',
}

function formatDate(date) {
    if (!date) {
        return '—'
    }

    const dateValue = String(date).slice(0, 10)
    const parsedDate = new Date(`${dateValue}T00:00:00`)

    if (Number.isNaN(parsedDate.getTime())) {
        return '—'
    }

    return parsedDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}

function StatusBadge({ status }) {
    const colors = statusClasses[status] || 'bg-slate-100 text-slate-700 ring-slate-600/20'

    return (
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${colors}`}>
            {status}
        </span>
    )
}

function ApplicationCard({ application, onEdit, onDelete, deleting }) {
    const { company_name, role, status, applied_date, deadline } = application

    return (
        <li className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="min-w-0 flex-1 basis-28 font-semibold text-slate-900 [overflow-wrap:anywhere]">
                    {company_name}
                </h3>
                <StatusBadge status={status} />
            </div>
            <p className="mt-1 text-sm text-slate-600 [overflow-wrap:anywhere]">{role}</p>

            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                <div>
                    <dt className="text-xs text-slate-500">Applied date</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-800">{formatDate(applied_date)}</dd>
                </div>
                <div>
                    <dt className="text-xs text-slate-500">Deadline</dt>
                    <dd className="mt-1 text-sm font-medium text-slate-800">{formatDate(deadline)}</dd>
                </div>
            </dl>

            {onEdit && onDelete && (
                <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <button
                        type="button"
                        aria-label={`Edit ${role} at ${company_name}`}
                        onClick={() => onEdit(application)}
                        disabled={deleting}
                        className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-50 font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                    >
                        <Pencil size={16} aria-hidden="true" />
                        Edit
                    </button>
                    <button
                        type="button"
                        aria-label={`Delete ${role} at ${company_name}`}
                        onClick={() => onDelete(application)}
                        disabled={deleting}
                        className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                    >
                        <Trash2 size={16} aria-hidden="true" />
                        {deleting ? 'Deleting...' : 'Delete'}
                    </button>
                </div>
            )}
        </li>
    )
}

function ApplicationTable({ applications, onEdit, onDelete, deletingId }) {
    return (
        <div className="@container">
            <ul className="grid gap-3 border-t border-slate-100 bg-slate-50/70 p-3 @min-[620px]:grid-cols-2 @min-[850px]:hidden">
                {applications.map((application) => (
                    <ApplicationCard
                        key={application.id}
                        application={application}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        deleting={deletingId === application.id}
                    />
                ))}
            </ul>

            <div className="hidden overflow-x-auto @min-[850px]:block">
                <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-slate-600">
                                Company
                            </th>
                            <th className="px-6 py-4 font-semibold text-slate-600">
                                Role
                            </th>
                            <th className="px-6 py-4 font-semibold text-slate-600">
                                Status
                            </th>
                            <th className="px-6 py-4 font-semibold text-slate-600">
                                Applied date
                            </th>
                            <th className="px-6 py-4 font-semibold text-slate-600">
                                Deadline
                            </th>
                            {onEdit && onDelete && (
                                <th className="px-6 py-4 font-semibold text-slate-600">
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {applications.map((application) => (
                            <tr
                                key={application.id}
                                className="transition hover:bg-slate-50/80"
                            >
                                <td className="px-6 py-4">
                                    <p className="font-semibold text-slate-900 [overflow-wrap:anywhere]">
                                        {application.company_name}
                                    </p>
                                </td>

                                <td className="px-6 py-4 text-slate-600 [overflow-wrap:anywhere]">
                                    {application.role}
                                </td>

                                <td className="px-6 py-4">
                                    <StatusBadge status={application.status} />
                                </td>

                                <td className="px-6 py-4 text-slate-600">
                                    {formatDate(application.applied_date)}
                                </td>

                                <td className="px-6 py-4 text-slate-600">
                                    {formatDate(application.deadline)}
                                </td>

                                {onEdit && onDelete && (
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <button
                                                onClick={() => onEdit(application)}
                                                className="font-semibold text-blue-600 transition hover:text-blue-800"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() => onDelete(application)}
                                                disabled={deletingId === application.id}
                                                className="font-semibold text-rose-600 transition hover:text-rose-800 disabled:opacity-50"
                                            >
                                                {deletingId === application.id
                                                    ? 'Deleting...'
                                                    : 'Delete'}
                                            </button>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default ApplicationTable
