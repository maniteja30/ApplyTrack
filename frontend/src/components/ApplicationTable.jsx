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

function ApplicationTable({ applications, onEdit, onDelete, deletingId }) {
    return (
        <div className="overflow-x-auto">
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
                        <th className="px-6 py-4 font-semibold text-slate-600">
                            Actions
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                    {applications.map((application) => (
                        <tr
                            key={application.id}
                            className="transition hover:bg-slate-50/80"
                        >
                            <td className="px-6 py-4">
                                <p className="font-semibold text-slate-900">
                                    {application.company_name}
                                </p>
                            </td>

                            <td className="px-6 py-4 text-slate-600">
                                {application.role}
                            </td>

                            <td className="px-6 py-4">
                                <span
                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                                        statusClasses[application.status] ||
                                        'bg-slate-100 text-slate-700 ring-slate-600/20'
                                    }`}
                                >
                                    {application.status}
                                </span>
                            </td>

                            <td className="px-6 py-4 text-slate-600">
                                {formatDate(application.applied_date)}
                            </td>

                            <td className="px-6 py-4 text-slate-600">
                                {formatDate(application.deadline)}
                            </td>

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
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default ApplicationTable
