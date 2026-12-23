
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { apiRequest } from '../services/api'

const initialFormData = {
    company_name: '',
    role: '',
    application_link: '',
    status: 'Applied',
    applied_date: '',
    deadline: '',
    interview_date: '',
    notes: '',
}

const statConfig = [
    {
        key: 'total',
        label: 'Total Applications',
        color: 'blue',
        icon: '▤',
    },
    {
        key: 'applied',
        label: 'Applied',
        color: 'sky',
        icon: '↗',
    },
    {
        key: 'assessment',
        label: 'Assessment',
        color: 'violet',
        icon: '✎',
    },
    {
        key: 'interview',
        label: 'Interview',
        color: 'amber',
        icon: '◷',
    },
    {
        key: 'offer',
        label: 'Offers',
        color: 'emerald',
        icon: '✓',
    },
    {
        key: 'rejected',
        label: 'Rejected',
        color: 'rose',
        icon: '×',
    },
]

const statColorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    sky: 'bg-sky-50 text-sky-600',
    violet: 'bg-violet-50 text-violet-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
}

const statusByStatKey = {
    total: '',
    applied: 'Applied',
    assessment: 'Assessment',
    interview: 'Interview',
    offer: 'Offer',
    rejected: 'Rejected',
}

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

function FormField({ label, required, children }) {
    return (
        <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
                {label}
                {required && <span className="ml-1 text-rose-500">*</span>}
            </label>
            {children}
        </div>
    )
}

const inputClasses =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'

function Dashboard() {
    const navigate = useNavigate()

    const [stats, setStats] = useState(null)
    const [applications, setApplications] = useState([])
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deletingId, setDeletingId] = useState(null)
    const [selectedApplication, setSelectedApplication] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState(initialFormData)
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [editingId, setEditingId] = useState(null)

    const notificationTimer = useRef(null)

    const fetchStats = useCallback(async () => {
        const data = await apiRequest('/applications/stats')
        setStats(data.stats)
    }, [])

    const fetchApplications = useCallback(async () => {
        const params = new URLSearchParams()

        if (search.trim()) {
            params.append('search', search.trim())
        }

        if (statusFilter) {
            params.append('status', statusFilter)
        }

        const query = params.toString()
        const endpoint = query
            ? `/applications?${query}`
            : '/applications'

        const data = await apiRequest(endpoint)
        setApplications(data.applications)
    }, [search, statusFilter])

    const fetchDashboardData = useCallback(async () => {
        await Promise.all([
            fetchStats(),
            fetchApplications(),
        ])
    }, [fetchStats, fetchApplications])

    useEffect(() => {
        if (!success && !error) {
            return
        }

        notificationTimer.current = setTimeout(() => {
            setSuccess('')
            setError('')
        }, 4000)

        return () => {
            clearTimeout(notificationTimer.current)
        }
    }, [success, error])

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                await fetchStats()
            } catch (error) {
                setError(error.message)
            }
        }

        loadDashboard()
    }, [fetchStats])

    useEffect(() => {
        const loadApplications = async () => {
            setLoading(true)

            try {
                await fetchApplications()
            } catch (error) {
                setError(error.message)
            } finally {
                setLoading(false)
            }
        }

        loadApplications()
    }, [fetchApplications])

    const handleLogout = () => {
        localStorage.removeItem('token')
        navigate('/login')
    }

    const handleChange = (event) => {
        const { name, value } = event.target

        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }))
    }

    const resetForm = () => {
        setFormData(initialFormData)
        setEditingId(null)
        setShowForm(false)
    }

    const handleFormToggle = () => {
        if (showForm) {
            resetForm()
        } else {
            setFormData(initialFormData)
            setEditingId(null)
            setShowForm(true)
        }

        setError('')
        setSuccess('')
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        const wasEditing = Boolean(editingId)

        setError('')
        setSuccess('')
        setSaving(true)

        const payload = Object.fromEntries(
            Object.entries(formData).filter(
                ([, value]) => value.trim() !== ''
            )
        )

        try {
            if (editingId) {
                await apiRequest(`/applications/${editingId}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload),
                })
            } else {
                await apiRequest('/applications', {
                    method: 'POST',
                    body: JSON.stringify(payload),
                })
            }

            await fetchDashboardData()

            resetForm()

            setSuccess(
                wasEditing
                    ? 'Application updated successfully.'
                    : 'Application added successfully.'
            )
        } catch (error) {
            setError(error.message)
        } finally {
            setSaving(false)
        }
    }

    const handleEdit = (application) => {
        setEditingId(application.id)

        setFormData({
            company_name: application.company_name || '',
            role: application.role || '',
            application_link: application.application_link || '',
            status: application.status || 'Applied',
            applied_date: application.applied_date
                ? String(application.applied_date).slice(0, 10)
                : '',
            deadline: application.deadline
                ? String(application.deadline).slice(0, 10)
                : '',
            interview_date: application.interview_date
                ? String(application.interview_date).slice(0, 10)
                : '',
            notes: application.notes || '',
        })

        setShowForm(true)
        setError('')
        setSuccess('')

        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        })
    }

    const handleStatClick = (key) => {
        setStatusFilter(statusByStatKey[key])
    }

    const handleDelete = (application) => {
        setSelectedApplication(application)
    }

    const confirmDelete = async () => {
        if (!selectedApplication) {
            return
        }

        const application = selectedApplication

        setError('')
        setSuccess('')
        setDeletingId(application.id)

        try {
            await apiRequest(`/applications/${application.id}`, {
                method: 'DELETE',
            })

            await fetchDashboardData()

            if (editingId === application.id) {
                resetForm()
            }

            setSelectedApplication(null)
            setSuccess('Application deleted successfully.')
        } catch (error) {
            setError(error.message)
            setSelectedApplication(null)
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white shadow-sm shadow-blue-600/20">
                            A
                        </div>

                        <div>
                            <h1 className="text-lg font-bold tracking-tight text-slate-900">
                                ApplyTrack
                            </h1>
                            <p className="text-xs text-slate-500">
                                Application tracker
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                        Log out
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
                <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <p className="mb-2 text-sm font-semibold text-blue-600">
                            YOUR JOB SEARCH
                        </p>

                        <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                            Dashboard
                        </h2>

                        <p className="mt-2 text-sm text-slate-500 sm:text-base">
                            Keep track of your opportunities and stay organised.
                        </p>
                    </div>

                    <button
                        onClick={handleFormToggle}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20"
                    >
                        <span className="text-lg leading-none">
                            {showForm ? '−' : '+'}
                        </span>
                        {showForm ? 'Close form' : 'Add application'}
                    </button>
                </section>

                {(error || success) && (
                    <div
                        role="alert"
                        className={`mt-6 flex items-start justify-between gap-4 rounded-xl border px-4 py-3 text-sm ${
                            error
                                ? 'border-rose-200 bg-rose-50 text-rose-700'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        }`}
                    >
                        <p>{error || success}</p>

                        <button
                            onClick={() => {
                                setError('')
                                setSuccess('')
                            }}
                            className="font-semibold"
                            aria-label="Dismiss message"
                        >
                            ×
                        </button>
                    </div>
                )}

                {showForm && (
                    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-6">
                            <p className="text-sm font-semibold text-blue-600">
                                APPLICATION DETAILS
                            </p>

                            <h3 className="mt-1 text-xl font-bold text-slate-900">
                                {editingId
                                    ? 'Edit application'
                                    : 'Add a new application'}
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Enter the details of the opportunity you want to track.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <FormField label="Company name" required>
                                    <input
                                        type="text"
                                        name="company_name"
                                        value={formData.company_name}
                                        onChange={handleChange}
                                        required
                                        placeholder="e.g. Google"
                                        className={inputClasses}
                                    />
                                </FormField>

                                <FormField label="Role" required>
                                    <input
                                        type="text"
                                        name="role"
                                        value={formData.role}
                                        onChange={handleChange}
                                        required
                                        placeholder="e.g. Software Engineer Intern"
                                        className={inputClasses}
                                    />
                                </FormField>

                                <FormField label="Application link">
                                    <input
                                        type="url"
                                        name="application_link"
                                        value={formData.application_link}
                                        onChange={handleChange}
                                        placeholder="https://..."
                                        className={inputClasses}
                                    />
                                </FormField>

                                <FormField label="Application status" required>
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        className={inputClasses}
                                    >
                                        <option value="Applied">Applied</option>
                                        <option value="Assessment">Assessment</option>
                                        <option value="Interview">Interview</option>
                                        <option value="Offer">Offer</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                </FormField>

                                <FormField label="Applied date">
                                    <input
                                        type="date"
                                        name="applied_date"
                                        value={formData.applied_date}
                                        onChange={handleChange}
                                        className={inputClasses}
                                    />
                                </FormField>

                                <FormField label="Application deadline">
                                    <input
                                        type="date"
                                        name="deadline"
                                        value={formData.deadline}
                                        onChange={handleChange}
                                        className={inputClasses}
                                    />
                                </FormField>

                                <FormField label="Interview date">
                                    <input
                                        type="date"
                                        name="interview_date"
                                        value={formData.interview_date}
                                        onChange={handleChange}
                                        className={inputClasses}
                                    />
                                </FormField>

                                <FormField label="Notes">
                                    <textarea
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleChange}
                                        rows={1}
                                        placeholder="Additional details..."
                                        className={inputClasses}
                                    />
                                </FormField>
                            </div>

                            <div className="mt-7 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving
                                        ? 'Saving...'
                                        : editingId
                                            ? 'Update application'
                                            : 'Save application'}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleFormToggle}
                                    className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                <section className="mt-10">
                    <div className="mb-5">
                        <h3 className="text-lg font-bold text-slate-900">
                            Application overview
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                            A snapshot of your application progress.
                        </p>
                    </div>

                    {stats ? (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                            {statConfig.map((card) => {
                                const isActive =
                                    statusFilter === statusByStatKey[card.key]

                                return (
                                    <button
                                        key={card.key}
                                        type="button"
                                        onClick={() => handleStatClick(card.key)}
                                        aria-pressed={isActive}
                                        className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-blue-500/10 ${
                                            isActive
                                                ? 'border-blue-400 ring-2 ring-blue-500/10'
                                                : 'border-slate-200'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-slate-500">
                                                {card.label}
                                            </p>

                                            <span
                                                className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg font-semibold ${statColorClasses[card.color]}`}
                                            >
                                                {card.icon}
                                            </span>
                                        </div>

                                        <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
                                            {stats[card.key] ?? 0}
                                        </p>
                                    </button>
                                )
                            })}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                            Loading application statistics...
                        </div>
                    )}
                </section>

                <section className="mt-10">
                    <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h3 className="text-lg font-bold text-slate-900">
                                Your applications
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                View and manage all your tracked opportunities.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="relative">
                                <input
                                    type="search"
                                    placeholder="Search company or role..."
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    aria-label="Search applications"
                                    className={`${inputClasses} sm:w-64`}
                                />
                            </div>

                            <select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                                aria-label="Filter applications by status"
                                className={`${inputClasses} sm:w-44`}
                            >
                                <option value="">All statuses</option>
                                <option value="Applied">Applied</option>
                                <option value="Assessment">Assessment</option>
                                <option value="Interview">Interview</option>
                                <option value="Offer">Offer</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center px-6 py-16">
                                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                                <p className="mt-4 text-sm text-slate-500">
                                    Loading your applications...
                                </p>
                            </div>
                        ) : applications.length === 0 ? (
                            <div className="flex flex-col items-center px-6 py-16 text-center">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-600">
                                    ▤
                                </div>

                                <h4 className="mt-4 font-semibold text-slate-900">
                                    No applications found
                                </h4>

                                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                    {search || statusFilter
                                        ? 'Try changing your search or filter to find an application.'
                                        : 'You have not added any applications yet. Add your first opportunity to get started.'}
                                </p>

                                {!search && !statusFilter && (
                                    <button
                                        onClick={handleFormToggle}
                                        className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                                    >
                                        Add your first application
                                    </button>
                                )}
                            </div>
                        ) : (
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
                                                            onClick={() => handleEdit(application)}
                                                            className="font-semibold text-blue-600 transition hover:text-blue-800"
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            onClick={() => handleDelete(application)}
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
                        )}
                    </div>

                    {!loading && applications.length > 0 && (
                        <p className="mt-3 text-right text-xs text-slate-500">
                            Showing {applications.length} application
                            {applications.length === 1 ? '' : 's'}
                        </p>
                    )}
                </section>
            </main>

            {selectedApplication && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-5 backdrop-blur-sm"
                    onClick={() => {
                        if (deletingId === null) {
                            setSelectedApplication(null)
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-modal-title"
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div
                            aria-hidden="true"
                            className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-xl text-rose-600"
                        >
                            !
                        </div>

                        <h3
                            id="delete-modal-title"
                            className="mt-5 text-xl font-bold text-slate-900"
                        >
                            Delete application?
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Are you sure you want to delete the application
                            for{' '}
                            <span className="font-semibold text-slate-700">
                                {selectedApplication.company_name}
                            </span>
                            ? This action cannot be undone.
                        </p>

                        <div className="mt-7 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setSelectedApplication(null)}
                                disabled={deletingId !== null}
                                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={confirmDelete}
                                disabled={deletingId !== null}
                                className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {deletingId !== null
                                    ? 'Deleting...'
                                    : 'Confirm delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Dashboard
