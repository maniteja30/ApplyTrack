import { inputClasses } from '../styles/form'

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

function ApplicationForm({
    formData,
    isEditing,
    saving,
    onChange,
    onSubmit,
    onCancel,
}) {
    return (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6">
                <p className="text-sm font-semibold text-blue-600">
                    APPLICATION DETAILS
                </p>

                <h3 className="mt-1 text-xl font-bold text-slate-900">
                    {isEditing
                        ? 'Edit application'
                        : 'Add a new application'}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    Enter the details of the opportunity you want to track.
                </p>
            </div>

            <form onSubmit={onSubmit}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <FormField label="Company name" required>
                        <input
                            type="text"
                            name="company_name"
                            value={formData.company_name}
                            onChange={onChange}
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
                            onChange={onChange}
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
                            onChange={onChange}
                            placeholder="https://..."
                            className={inputClasses}
                        />
                    </FormField>

                    <FormField label="Application status" required>
                        <select
                            name="status"
                            value={formData.status}
                            onChange={onChange}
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
                            onChange={onChange}
                            className={inputClasses}
                        />
                    </FormField>

                    <FormField label="Application deadline">
                        <input
                            type="date"
                            name="deadline"
                            value={formData.deadline}
                            onChange={onChange}
                            className={inputClasses}
                        />
                    </FormField>

                    <FormField label="Interview date">
                        <input
                            type="date"
                            name="interview_date"
                            value={formData.interview_date}
                            onChange={onChange}
                            className={inputClasses}
                        />
                    </FormField>

                    <FormField label="Notes">
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={onChange}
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
                            : isEditing
                                ? 'Update application'
                                : 'Save application'}
                    </button>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </section>
    )
}

export default ApplicationForm
