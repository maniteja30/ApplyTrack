
import { useEffect, useState } from 'react'
import DeleteApplicationModal from '../components/DeleteApplicationModal'
import useApplicationActions from '../hooks/useApplicationActions'
import useApplications from '../hooks/useApplications'
import ApplicationForm from '../components/ApplicationForm'
import { inputClasses } from '../styles/form'
import { apiRequest } from '../services/api'
import ApplicationTable from '../components/ApplicationTable'
import {
    BriefcaseBusiness,
    Send,
    ClipboardList,
    CalendarClock,
    CircleCheck,
    CircleX,
    Plus,
    Minus,
} from 'lucide-react'

const statConfig = [
    {
        key: 'total',
        label: 'Total Applications',
        color: 'blue',
        icon: BriefcaseBusiness,
    },
    {
        key: 'applied',
        label: 'Applied',
        color: 'sky',
        icon: Send,
    },
    {
        key: 'assessment',
        label: 'Assessment',
        color: 'violet',
        icon: ClipboardList,
    },
    {
        key: 'interview',
        label: 'Interview',
        color: 'amber',
        icon: CalendarClock,
    },
    {
        key: 'offer',
        label: 'Offers',
        color: 'emerald',
        icon: CircleCheck,
    },
    {
        key: 'rejected',
        label: 'Rejected',
        color: 'rose',
        icon: CircleX,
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

function Dashboard() {
    const [stats, setStats] = useState(null)
    const [statsError, setStatsError] = useState('')
    const [statsRevision, setStatsRevision] = useState(0)
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('')

    const {
        applications,
        loading,
        error: listError,
        refreshApplications,
    } = useApplications({ search, status: statusFilter })

    const refreshStats = () => {
        setStatsRevision((current) => current + 1)
    }

    const refreshDashboard = () => {
        refreshApplications()
        refreshStats()
    }

    const {
        error,
        success,
        dismissMessage,
        showForm,
        formData,
        isEditing,
        saving,
        handleChange,
        handleFormToggle,
        handleSubmit,
        handleEdit,
        selectedApplication,
        deletingId,
        handleDelete,
        cancelDelete,
        confirmDelete,
    } = useApplicationActions(refreshDashboard)

    useEffect(() => {
        const controller = new AbortController()
        const { signal } = controller

        const loadStats = async () => {
            try {
                const data = await apiRequest('/applications/stats', { signal })

                if (!signal.aborted) {
                    setStats(data.stats)
                    setStatsError('')
                }
            } catch (error) {
                if (!signal.aborted) {
                    setStatsError(error.message)
                }
            }
        }

        loadStats()
        return () => controller.abort()
    }, [statsRevision])

    const handleStatClick = (key) => {
        setStatusFilter(statusByStatKey[key])
    }

    return (
        <div className="min-h-screen bg-slate-50">

            <div className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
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
                            {showForm ? (
                                <Minus size={18} strokeWidth={2} />
                            ) : (
                                <Plus size={18} strokeWidth={2} />
                            )}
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
                            onClick={dismissMessage}
                            className="font-semibold"
                            aria-label="Dismiss message"
                        >
                            ×
                        </button>
                    </div>
                )}

                {showForm && (
                    <ApplicationForm
                        formData={formData}
                        isEditing={isEditing}
                        saving={saving}
                        onChange={handleChange}
                        onSubmit={handleSubmit}
                        onCancel={handleFormToggle}
                    />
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

                    {statsError ? (
                        <div role="alert" className="rounded-2xl border border-slate-200 bg-white p-6 text-sm">
                            <p className="text-rose-700">{statsError}</p>
                            <button
                                type="button"
                                onClick={refreshStats}
                                className="mt-3 font-semibold text-blue-600 hover:text-blue-800"
                            >
                                Retry loading statistics
                            </button>
                        </div>
                    ) : stats ? (
                        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 2xl:grid-cols-6">
                            {statConfig.map((card) => {
                                const Icon = card.icon
                                const isActive =
                                    statusFilter === statusByStatKey[card.key]

                                return (
                                    <button
                                        key={card.key}
                                        type="button"
                                        onClick={() => handleStatClick(card.key)}
                                        aria-pressed={isActive}
                                        className={`rounded-2xl border bg-white p-3 sm:p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-blue-500/10 ${
                                            isActive
                                                ? 'border-blue-400 ring-2 ring-blue-500/10'
                                                : 'border-slate-200'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-slate-500">
                                                {card.key === 'total' ? (
                                                    <>
                                                        <span className="sm:hidden">Total</span>
                                                        <span className="hidden sm:inline">
                                                            Total Applications
                                                        </span>
                                                    </>
                                                ) : (
                                                    card.label
                                                )}
                                            </p>

                                            <span
                                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 sm:rounded-xl text-lg font-semibold ${statColorClasses[card.color]}`}
                                            >
                                                <Icon size={19} strokeWidth={1.8} />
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
                        ) : listError ? (
                            <div role="alert" className="px-6 py-12 text-center">
                                <p className="text-sm text-rose-700">{listError}</p>
                                <button
                                    type="button"
                                    onClick={refreshApplications}
                                    className="mt-3 font-semibold text-blue-600 hover:text-blue-800"
                                >
                                    Retry loading applications
                                </button>
                            </div>
                        ) : applications.length === 0 ? (
                            <div className="flex flex-col items-center px-6 py-16 text-center">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-600">
                                    <BriefcaseBusiness size={26} strokeWidth={1.8} />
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
                            <ApplicationTable
                                applications={applications}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                deletingId={deletingId}
                            />
                        )}
                    </div>

                    {!loading && applications.length > 0 && (
                        <p className="mt-3 text-right text-xs text-slate-500">
                            Showing {applications.length} application
                            {applications.length === 1 ? '' : 's'}
                        </p>
                    )}
                </section>
            </div>

            {selectedApplication && (
                <DeleteApplicationModal
                    companyName={selectedApplication.company_name}
                    isDeleting={deletingId !== null}
                    onCancel={cancelDelete}
                    onConfirm={confirmDelete}
                />
            )}
        </div>
    )
}

export default Dashboard
