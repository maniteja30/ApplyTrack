import { useEffect, useRef, useState } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { Menu } from 'lucide-react'
import Sidebar from './Sidebar'
import { apiRequest } from '../services/api'

function AppLayout() {
    const navigate = useNavigate()

    const [user, setUser] = useState(null)
    const [userError, setUserError] = useState('')
    const [userRequest, setUserRequest] = useState(0)

    const retryUser = () => {
        setUserError('')
        setUserRequest((current) => current + 1)
    }

    const mobileSidebar = useRef(null)

    useEffect(() => {
        const controller = new AbortController()

        const fetchCurrentUser = async () => {
            try {
                const data = await apiRequest('/auth/me', {
                    signal: controller.signal,
                })

                if (!controller.signal.aborted) {
                    setUser(data.user)
                }
            } catch (error) {
                if (controller.signal.aborted) {
                    return
                }

                setUserError(error.message)
            }
        }

        fetchCurrentUser()

        return () => {
            controller.abort()
        }
    }, [userRequest])

    useEffect(() => {
        const desktopScreen = window.matchMedia('(min-width: 64rem)')

        const handleScreenChange = (event) => {
            if (event.matches) {
                mobileSidebar.current?.close()
            }
        }

        desktopScreen.addEventListener('change', handleScreenChange)

        return () => {
            desktopScreen.removeEventListener('change', handleScreenChange)
        }
    }, [])

    const openSidebar = () => {
        mobileSidebar.current?.showModal()
    }

    const closeSidebar = () => {
        mobileSidebar.current?.close()
    }

    const handleLogout = () => {
        localStorage.removeItem('token')
        navigate('/login', { replace: true })
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="fixed inset-y-0 left-0 z-30 hidden lg:block">
                <Sidebar
                    user={user}
                    onLogout={handleLogout}
                    onClose={closeSidebar}
                />
            </div>

            <dialog
                ref={mobileSidebar}
                aria-label="Navigation menu"
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        closeSidebar()
                    }
                }}
                className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-full overflow-hidden border-0 bg-slate-950 p-0 backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm"
            >
                <Sidebar
                    user={user}
                    onLogout={handleLogout}
                    onClose={closeSidebar}
                />
            </dialog>

            <div className="min-w-0 lg:pl-72">
                <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur lg:hidden">
                    <button
                        type="button"
                        onClick={openSidebar}
                        aria-label="Open navigation menu"
                        aria-haspopup="dialog"
                        className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                    >
                        <Menu size={24} />
                    </button>

                    <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
                            A
                        </div>

                        <span className="text-lg font-bold tracking-tight text-slate-900">
                            ApplyTrack
                        </span>
                    </div>
                </header>

                {userError && (
                    <div
                        role="alert"
                        className="mx-5 mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:mx-8"
                    >
                        <p>Unable to load your account details. {userError}</p>
                        <button
                            type="button"
                            onClick={retryUser}
                            className="mt-2 font-semibold underline underline-offset-4"
                        >
                            Try again
                        </button>
                    </div>
                )}

                <main>
                    <Outlet context={{ user, userError, onUserUpdated: setUser }} />
                </main>
            </div>
        </div>
    )
}

export default AppLayout