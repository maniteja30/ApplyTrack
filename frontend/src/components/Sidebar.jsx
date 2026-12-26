import { NavLink } from 'react-router'
import {
    LayoutDashboard,
    BriefcaseBusiness,
    CalendarClock,
    ChartNoAxesCombined,
    UserRound,
    LogOut,
    X,
} from 'lucide-react'

const workspaceLinks = [
    {
        name: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
    },
    {
        name: 'My Applications',
        path: '/applications',
        icon: BriefcaseBusiness,
    },
    {
        name: 'Upcoming Deadlines',
        path: '/deadlines',
        icon: CalendarClock,
    },
    {
        name: 'Analytics',
        path: '/analytics',
        icon: ChartNoAxesCombined,
    },
]

const accountLinks = [
    {
        name: 'My Profile',
        path: '/profile',
        icon: UserRound,
    },
]

function NavigationSection({ title, links, onClose }) {
    return (
        <div>
            <h2 className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
                {title}
            </h2>

            <div className="space-y-1.5">
                {links.map(({ name, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        onClick={onClose}
                        className={({ isActive }) =>
                            `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors duration-200 ${
                                isActive
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                            }`
                        }
                    >
                        <Icon size={20} strokeWidth={1.8} />
                        <span>{name}</span>
                    </NavLink>
                ))}
            </div>
        </div>
    )
}

function Sidebar({ user, onLogout, onClose }) {
    const userInitial = user?.name?.trim().charAt(0).toUpperCase() || 'U'

    return (
        <aside className="flex h-full w-72 flex-col bg-slate-950 text-white">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold">
                        A
                    </div>

                    <div>
                        <h1 className="text-xl font-bold tracking-tight">
                            ApplyTrack
                        </h1>

                        <p className="text-xs text-slate-400">
                            Application tracker
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close sidebar"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
                >
                    <X size={22} />
                </button>
            </div>

            <nav
                aria-label="Main navigation"
                className="flex-1 space-y-8 overflow-y-auto px-4 py-7"
            >
                <NavigationSection
                    title="Workspace"
                    links={workspaceLinks}
                    onClose={onClose}
                />

                <NavigationSection
                    title="Account"
                    links={accountLinks}
                    onClose={onClose}
                />
            </nav>

            <div className="border-t border-white/10 p-4">
                {user && (
                    <div className="mb-3 flex items-center gap-3 px-3 py-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600/20 font-semibold text-blue-300">
                            {userInitial}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                                {user.name}
                            </p>

                            <p className="truncate text-xs text-slate-400">
                                {user.email}
                            </p>
                        </div>
                    </div>
                )}

                <button
                    type="button"
                    onClick={onLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-300 transition-colors duration-200 hover:bg-rose-500/10 hover:text-rose-400"
                >
                    <LogOut size={20} strokeWidth={1.8} />
                    <span>Log out</span>
                </button>
            </div>
        </aside>
    )
}

export default Sidebar