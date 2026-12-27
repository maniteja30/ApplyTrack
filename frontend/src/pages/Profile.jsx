import { useOutletContext } from 'react-router'
import { CalendarDays, Mail } from 'lucide-react'
import ChangePassword from '../components/ChangePassword'
import DeleteAccount from '../components/DeleteAccount'
import EditName from '../components/EditName'

function getInitials(name) {
    const parts = name.trim().split(/\s+/)
    const words = parts.length > 1 ? [parts[0], parts.at(-1)] : parts

    return words.map((word) => Array.from(word)[0]).join('').toUpperCase() || 'U'
}

function formatJoinedDate(value) {
    if (!value) {
        return 'Unavailable'
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return 'Unavailable'
    }

    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    })
}

function Profile() {
    const { user, userError, onUserUpdated } = useOutletContext()

    return (
        <div className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
            <header>
                <p className="mb-2 text-sm font-semibold text-blue-600">ACCOUNT</p>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                    My Profile
                </h1>
            </header>

            {!user && !userError && (
                <p role="status" className="mt-8 text-sm text-slate-600">
                    Loading your profile…
                </p>
            )}

            {user && (
                <section
                    aria-labelledby="profile-heading"
                    className="mt-8 max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                    <div className="flex items-center gap-4 bg-slate-950 px-5 py-7 sm:gap-6 sm:p-8">
                        <span
                            aria-hidden="true"
                            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white sm:h-20 sm:w-20 sm:text-2xl"
                        >
                            {getInitials(user.name)}
                        </span>
                        <div className="min-w-0">
                            <h2 id="profile-heading" className="text-sm font-medium text-blue-200">
                                Personal information
                            </h2>
                            <p className="mt-1 text-xl font-semibold text-white [overflow-wrap:anywhere] sm:text-2xl">
                                {user.name.trim() || 'Name unavailable'}
                            </p>
                        </div>
                    </div>

                    <dl className="grid gap-6 p-5 sm:grid-cols-2 sm:p-8">
                        <div className="min-w-0">
                            <dt className="flex items-center gap-2 text-sm font-medium text-slate-600">
                                <Mail size={17} aria-hidden="true" />
                                Email address
                            </dt>
                            <dd className="mt-2 font-medium text-slate-900 [overflow-wrap:anywhere]">
                                {user.email}
                            </dd>
                        </div>
                        <div>
                            <dt className="flex items-center gap-2 text-sm font-medium text-slate-600">
                                <CalendarDays size={17} aria-hidden="true" />
                                Member since
                            </dt>
                            <dd className="mt-2 font-medium text-slate-900">
                                {formatJoinedDate(user.created_at)}
                            </dd>
                        </div>
                    </dl>

                    <EditName name={user.name} onUserUpdated={onUserUpdated} />
                </section>
            )}

            {user && <ChangePassword email={user.email} />}
            {user && <DeleteAccount user={user} />}
        </div>
    )
}

export default Profile
