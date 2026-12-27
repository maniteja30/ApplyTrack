import { useState } from 'react'
import { useNavigate } from 'react-router'
import { LockKeyhole } from 'lucide-react'
import { apiRequest } from '../services/api'
import { inputClasses } from '../styles/form'

function PasswordField({ name, label }) {
    const [visible, setVisible] = useState(false)
    const toggle = visible ? 'Hide' : 'Show'

    return (
        <div>
            <label htmlFor={name} className="mb-2 block text-sm font-medium text-slate-700">
                {label}
            </label>
            <div className="relative">
                <input
                    id={name}
                    name={name}
                    type={visible ? 'text' : 'password'}
                    required
                    autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
                    aria-describedby={name === 'newPassword' ? 'password-rules' : undefined}
                    className={`${inputClasses} pr-20`}
                />
                <button
                    type="button"
                    aria-label={`${toggle} ${label.toLowerCase()}`}
                    onClick={() => setVisible(!visible)}
                    className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-blue-700"
                >
                    {toggle}
                </button>
            </div>
        </div>
    )
}

function ChangePassword({ email }) {
    const navigate = useNavigate()
    const [open, setOpen] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (saving) {
            return
        }

        const form = event.currentTarget
        const fields = new FormData(form)
        const currentPassword = fields.get('currentPassword')
        const newPassword = fields.get('newPassword')

        if (newPassword !== fields.get('confirmation')) {
            setError('The new passwords do not match.')
            return
        }

        if (currentPassword === newPassword) {
            setError('Choose a password different from your current password.')
            return
        }

        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(newPassword)) {
            setError('Use at least 8 characters including uppercase, lowercase and a number.')
            return
        }

        if (new TextEncoder().encode(newPassword).length > 72) {
            setError('Use a shorter password. The limit is 72 UTF-8 bytes.')
            return
        }

        setError('')
        setSaving(true)
        const token = localStorage.getItem('token')

        try {
            await apiRequest('/auth/password', {
                method: 'PATCH',
                body: JSON.stringify({ currentPassword, newPassword }),
            })

            form.reset()

            if (localStorage.getItem('token') === token) {
                localStorage.removeItem('token')
                navigate('/login', { replace: true, state: { passwordChanged: true } })
            } else {
                window.location.reload()
            }
        } catch (error) {
            setError(error.message)
        } finally {
            setSaving(false)
        }
    }

    return (
        <section
            aria-labelledby="security-heading"
            className="mt-6 max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 id="security-heading" className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                        <LockKeyhole size={19} aria-hidden="true" className="text-blue-600" />
                        Account security
                    </h2>
                    <p className="mt-2 text-sm text-slate-600">
                        Changing your password signs you out on all devices.
                    </p>
                </div>
                {!open && (
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        className="shrink-0 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                    >
                        Change password
                    </button>
                )}
            </div>

            {open && (
                <form method="post" onSubmit={handleSubmit} className="mt-6 border-t border-slate-100 pt-6">
                    <fieldset disabled={saving} className="min-w-0 max-w-lg space-y-5">
                        <legend className="sr-only">Change password</legend>
                        <input type="hidden" name="username" autoComplete="username" value={email} />
                        <PasswordField name="currentPassword" label="Current password" />
                        <div>
                            <PasswordField name="newPassword" label="New password" />
                            <p id="password-rules" className="mt-2 text-sm text-slate-500">
                                Use at least 8 characters with uppercase and lowercase letters and a number.
                            </p>
                        </div>
                        <PasswordField name="confirmation" label="Confirm new password" />
                        {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
                        <div className="flex flex-wrap gap-3">
                            <button
                                type="submit"
                                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                                {saving ? 'Updating…' : 'Update password'}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setOpen(false)
                                    setError('')
                                }}
                                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                        </div>
                    </fieldset>
                </form>
            )}
        </section>
    )
}

export default ChangePassword
