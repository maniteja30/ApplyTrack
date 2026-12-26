import { useSearchParams } from 'react-router'
import { BriefcaseBusiness, Minus, Plus, X } from 'lucide-react'
import ApplicationForm from '../components/ApplicationForm'
import ApplicationTable from '../components/ApplicationTable'
import DeleteApplicationModal from '../components/DeleteApplicationModal'
import useApplications from '../hooks/useApplications'
import useApplicationActions from '../hooks/useApplicationActions'
import { inputClasses } from '../styles/form'

const statuses = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected']

function sortApplications(applications, sort) {
    if (sort === 'recent') {
        return applications
    }

    const direction = sort === 'oldest' ? 1 : -1

    return [...applications].sort((first, second) => {
        const a = first.applied_date
        const b = second.applied_date

        if (!a || !b) {
            return Number(!a) - Number(!b)
        }

        return direction * a.slice(0, 10).localeCompare(b.slice(0, 10))
    })
}

function Applications() {
    const [params, setParams] = useSearchParams()
    const search = params.get('search') || ''
    const status = statuses.includes(params.get('status')) ? params.get('status') : ''
    const order = params.get('sort')
    const sort = order === 'oldest' || order === 'newest' ? order : 'recent'
    const hasFilters = Boolean(search.trim() || status)

    const { applications, loading, error, refreshApplications } = useApplications({ search, status })
    const actions = useApplicationActions(refreshApplications)
    const rows = sortApplications(applications, sort)

    const updateParam = (key, value) => {
        const next = new URLSearchParams(params)

        if (value) {
            next.set(key, value)
        } else {
            next.delete(key)
        }

        setParams(next, { replace: key === 'search' })
    }

    const clearFilters = () => {
        const next = new URLSearchParams(params)
        next.delete('search')
        next.delete('status')
        setParams(next)
    }

    return (
        <div className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
            <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-sm font-semibold text-blue-600">YOUR JOB SEARCH</p>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                        My Applications
                    </h1>
                    <p className="mt-2 text-sm text-slate-500 sm:text-base">
                        Track your applications and update their progress.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={actions.handleFormToggle}
                    disabled={actions.saving}
                    aria-expanded={actions.showForm}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
                >
                    {actions.showForm ? <Minus size={18} /> : <Plus size={18} />}
                    {actions.showForm ? 'Close form' : 'Add application'}
                </button>
            </header>

            {(actions.error || actions.success) && (
                <div
                    role={actions.error ? 'alert' : 'status'}
                    className={`mt-6 flex items-center justify-between gap-4 rounded-xl border p-4 text-sm ${
                        actions.error
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    }`}
                >
                    <p>{actions.error || actions.success}</p>
                    <button type="button" aria-label="Dismiss message" onClick={actions.dismissMessage}>
                        <X size={18} />
                    </button>
                </div>
            )}

            {actions.showForm && (
                <ApplicationForm
                    formData={actions.formData}
                    isEditing={actions.isEditing}
                    saving={actions.saving}
                    onChange={actions.handleChange}
                    onSubmit={actions.handleSubmit}
                    onCancel={actions.handleFormToggle}
                />
            )}

            <section aria-label="Application list" className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-[1fr_12rem_16rem]">
                    <label className="min-w-0 md:col-span-2 xl:col-span-1">
                        <span className="mb-2 block text-sm font-medium text-slate-700">Search</span>
                        <input
                            type="search"
                            placeholder="Company or role"
                            value={search}
                            onChange={(event) => updateParam('search', event.target.value)}
                            className={inputClasses}
                        />
                    </label>

                    <label className="min-w-0">
                        <span className="mb-2 block text-sm font-medium text-slate-700">Status</span>
                        <select
                            value={status}
                            onChange={(event) => updateParam('status', event.target.value)}
                            className={inputClasses}
                        >
                            <option value="">All statuses</option>
                            {statuses.map((value) => (
                                <option key={value} value={value}>{value}</option>
                            ))}
                        </select>
                    </label>

                    <label className="min-w-0">
                        <span className="mb-2 block text-sm font-medium text-slate-700">Sort by</span>
                        <select
                            value={sort}
                            onChange={(event) => updateParam('sort', event.target.value === 'recent' ? '' : event.target.value)}
                            className={inputClasses}
                        >
                            <option value="recent">Recently added</option>
                            <option value="newest">Applied date (newest)</option>
                            <option value="oldest">Applied date (oldest)</option>
                        </select>
                    </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 text-sm text-slate-600">
                    <p role="status">
                        {loading && 'Loading applications…'}
                        {!loading && !error && `${rows.length} application${rows.length === 1 ? '' : 's'}`}
                    </p>
                    {hasFilters && (
                        <button type="button" onClick={clearFilters} className="font-semibold text-blue-600 hover:text-blue-800">
                            Clear filters
                        </button>
                    )}
                </div>

                {error && (
                    <div role="alert" className="px-5 py-10 text-center">
                        <p className="text-rose-700">{error}</p>
                        <button type="button" onClick={refreshApplications} className="mt-3 font-semibold text-blue-600">
                            Retry loading applications
                        </button>
                    </div>
                )}

                {!loading && !error && rows.length === 0 && (
                    <div className="border-t border-slate-100 px-5 py-12 text-center">
                        <BriefcaseBusiness className="mx-auto text-blue-600" size={28} />
                        <h2 className="mt-4 font-semibold text-slate-900">
                            {hasFilters ? 'No matching applications' : 'No applications yet'}
                        </h2>
                        <p className="mt-2 text-sm text-slate-500">
                            {hasFilters
                                ? 'Try another company, role or status.'
                                : 'Use Add application to track your first opportunity.'}
                        </p>
                    </div>
                )}

                {rows.length > 0 && (
                    <ApplicationTable
                        applications={rows}
                        onEdit={actions.handleEdit}
                        onDelete={actions.handleDelete}
                        deletingId={actions.deletingId}
                    />
                )}
            </section>

            {actions.selectedApplication && (
                <DeleteApplicationModal
                    companyName={actions.selectedApplication.company_name}
                    isDeleting={actions.deletingId !== null}
                    onCancel={actions.cancelDelete}
                    onConfirm={actions.confirmDelete}
                />
            )}
        </div>
    )
}

export default Applications
