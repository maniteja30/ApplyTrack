import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { apiRequest } from '../services/api'
import { inputClasses } from '../styles/form'

function EditName({ name, onUserUpdated }) {
    const [editing, setEditing] = useState(false)
    const [draft, setDraft] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [saved, setSaved] = useState(false)

    const startEditing = () => {
        setDraft(name)
        setSaved(false)
        setError('')
        setEditing(true)
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (saving) {
            return
        }

        const nextName = draft.trim()

        if (!nextName || Array.from(nextName).length > 100) {
            setError('Enter a name between 1 and 100 characters.')
            return
        }

        if (nextName === name) {
            setEditing(false)
            return
        }

        setSaving(true)
        setError('')

        try {
            const data = await apiRequest('/auth/me', {
                method: 'PATCH',
                body: JSON.stringify({ name: nextName }),
            })

            onUserUpdated(data.user)
            setEditing(false)
            setSaved(true)
        } catch (error) {
            setError(error.message)
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="border-t border-slate-100 px-5 py-4 sm:px-8 sm:py-5">
            {editing ? (
                <form onSubmit={handleSubmit} className="max-w-lg">
                    <label htmlFor="profile-name" className="mb-2 block text-sm font-medium text-slate-700">
                        Full name
                    </label>
                    <input
                        id="profile-name"
                        name="name"
                        autoComplete="name"
                        value={draft}
                        onChange={(event) => {
                            setDraft(event.target.value)
                            setError('')
                        }}
                        required
                        disabled={saving}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? 'name-error' : 'name-hint'}
                        className={inputClasses}
                    />
                    {error ? (
                        <p id="name-error" role="alert" className="mt-2 text-sm text-rose-700">
                            {error}
                        </p>
                    ) : (
                        <p id="name-hint" className="mt-2 text-sm text-slate-500">
                            Up to 100 characters. This name also appears in your sidebar.
                        </p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-3">
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {saving ? 'Saving…' : 'Save changes'}
                        </button>
                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => setEditing(false)}
                            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            ) : (
                <div className="flex flex-wrap items-center gap-4">
                    <button
                        type="button"
                        onClick={startEditing}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                    >
                        <Pencil size={16} aria-hidden="true" />
                        Edit name
                    </button>
                    {saved && <p role="status" className="text-sm text-emerald-700">Name updated.</p>}
                </div>
            )}
        </div>
    )
}

export default EditName
