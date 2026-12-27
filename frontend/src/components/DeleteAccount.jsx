import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Trash2 } from 'lucide-react'
import { apiRequest } from '../services/api'
import { inputClasses } from '../styles/form'

function DeleteAccount({ user }) {
    const dialog = useRef(null)
    const navigate = useNavigate()
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (event) => {
        event.preventDefault()
        if (busy) return

        const form = event.currentTarget
        const fields = new FormData(form)
        const currentPassword = fields.get('currentPassword')
        if (!currentPassword || fields.get('confirmation') !== 'DELETE') {
            setError('Enter your current password and type DELETE to confirm.')
            return
        }

        setError('')
        setBusy(true)
        const token = localStorage.getItem('token')

        try {
            // Another tab may have signed in to a different account.
            const { user: active } = await apiRequest('/auth/me', { cache: 'no-store' })
            if (!token || !active?.id || active.id !== user.id || token !== localStorage.getItem('token')) {
                form.reset()
                setError('Your session changed. Refresh the page and check your account.')
                return
            }

            await apiRequest('/auth/account', {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
                body: JSON.stringify({ currentPassword }),
            })

            form.reset()
            dialog.current?.close()
            if (localStorage.getItem('token') === token) {
                localStorage.removeItem('token')
                navigate('/login', { replace: true, state: { accountDeleted: true } })
            } else {
                window.location.reload()
            }
        } catch (error) {
            form.reset()
            setError(error.message)
        } finally {
            setBusy(false)
        }
    }

    return (
        <section
            aria-labelledby="danger-heading"
            className="mt-6 flex max-w-4xl flex-col gap-4 rounded-2xl border border-rose-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8"
        >
            <div>
                <h2 id="danger-heading" className="flex items-center gap-2 text-lg font-semibold text-rose-700">
                    <Trash2 size={19} aria-hidden="true" />
                    Danger zone
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                    Permanently delete your account and all your applications.
                </p>
            </div>
            <button
                type="button"
                onClick={() => dialog.current.showModal()}
                className="shrink-0 rounded-xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-700 hover:bg-rose-50"
            >
                Delete account
            </button>

            <dialog
                ref={dialog}
                aria-labelledby="delete-title"
                aria-describedby="delete-warning"
                onCancel={(event) => {
                    if (busy) event.preventDefault()
                }}
                onClose={(event) => {
                    event.currentTarget.querySelector('form').reset()
                    setError('')
                }}
                className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl backdrop:bg-slate-950/60 sm:p-7"
            >
                <h2 id="delete-title" className="text-xl font-bold text-slate-900">Delete your account?</h2>
                <p id="delete-warning" className="mt-3 text-sm leading-6 text-slate-600">
                    This permanently deletes <strong className="text-slate-900 [overflow-wrap:anywhere]">{user.email}</strong>
                    {' '}and all its applications. You cannot undo this.
                </p>
                <form method="post" onSubmit={handleSubmit} className="mt-5">
                    <fieldset disabled={busy} className="min-w-0 space-y-4">
                        <legend className="sr-only">Confirm account deletion</legend>
                        <input type="hidden" name="username" autoComplete="username" value={user.email} />
                        <div>
                            <label htmlFor="delete-password" className="mb-2 block text-sm font-medium text-slate-700">
                                Current password
                            </label>
                            <input
                                id="delete-password" name="currentPassword" type="password"
                                autoComplete="current-password" required className={inputClasses}
                            />
                        </div>
                        <div>
                            <label htmlFor="delete-confirm" className="mb-2 block text-sm font-medium text-slate-700">
                                Type <strong>DELETE</strong> to confirm
                            </label>
                            <input
                                id="delete-confirm" name="confirmation" type="text"
                                autoComplete="off" spellCheck={false} required className={inputClasses}
                            />
                        </div>
                        {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
                        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => dialog.current.close()}
                                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="rounded-xl bg-rose-700 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
                            >
                                {busy ? 'Deleting…' : 'Permanently delete account'}
                            </button>
                        </div>
                    </fieldset>
                </form>
            </dialog>
        </section>
    )
}

export default DeleteAccount
