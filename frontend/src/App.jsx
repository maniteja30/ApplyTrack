import { Routes, Route, Navigate } from 'react-router'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Applications from './pages/Applications'
import ComingSoon from './pages/ComingSoon'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/AppLayout'

function App() {
    return (
        <Routes>
            <Route
                path="/"
                element={<Navigate to="/login" replace />}
            />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />

            <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                    <Route
                        path="/applications"
                        element={<Applications />}
                    />

                    <Route
                        path="/deadlines"
                        element={
                            <ComingSoon
                                title="Upcoming Deadlines"
                                description="Keep track of important application deadlines and interviews."
                            />
                        }
                    />

                    <Route
                        path="/analytics"
                        element={
                            <ComingSoon
                                title="Analytics"
                                description="Understand your job search progress through meaningful insights."
                            />
                        }
                    />

                    <Route
                        path="/profile"
                        element={
                            <ComingSoon
                                title="My Profile"
                                description="Manage your personal information and account settings."
                            />
                        }
                    />
                </Route>
            </Route>
        </Routes>
    )
}

export default App