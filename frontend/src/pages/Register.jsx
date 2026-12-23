import { useState } from 'react'
import { useNavigate } from 'react-router'
import { apiRequest } from '../services/api'
import AuthLayout from '../components/AuthLayout'

function Register() {
	const navigate = useNavigate()

	const [formData, setFormData] = useState({
		name: '',
		email: '',
		password: '',
	})

	const [error, setError] = useState('')
	const [loading, setLoading] = useState(false)
	const [showPassword, setShowPassword] = useState(false)

	const handleChange = (event) => {
		setFormData({
			...formData,
			[event.target.name]: event.target.value,
		})
	}

	const handleSubmit = async (event) => {
		event.preventDefault()
		setError('')
		setLoading(true)

		try {
			const data = await apiRequest('/auth/register', {
				method: 'POST',
				body: JSON.stringify(formData),
			})

			localStorage.setItem('token', data.token)
			navigate('/dashboard')
		} catch (error) {
			setError(error.message)
		} finally {
			setLoading(false)
		}
	}

	return (
		<AuthLayout
			title="Create your account"
			subtitle="Start organising your applications and take control of your job search."
			footerText="Already have an account?"
			footerLink="/login"
			footerLinkText="Sign in"
		>
			<form onSubmit={handleSubmit} className="space-y-5">
				<div>
					<label
						htmlFor="name"
						className="mb-2 block text-sm font-semibold text-slate-700"
					>
						Full name
					</label>

					<input
						id="name"
						type="text"
						name="name"
						value={formData.name}
						onChange={handleChange}
						required
						autoComplete="name"
						placeholder="Enter your full name"
						className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
					/>
				</div>

				<div>
					<label
						htmlFor="email"
						className="mb-2 block text-sm font-semibold text-slate-700"
					>
						Email address
					</label>

					<input
						id="email"
						type="email"
						name="email"
						value={formData.email}
						onChange={handleChange}
						required
						autoComplete="email"
						placeholder="you@example.com"
						className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
					/>
				</div>

				<div>
					<label
						htmlFor="password"
						className="mb-2 block text-sm font-semibold text-slate-700"
					>
						Password
					</label>

					<div className="relative">
						<input
							id="password"
							type={showPassword ? 'text' : 'password'}
							name="password"
							value={formData.password}
							onChange={handleChange}
							required
							autoComplete="new-password"
							placeholder="Create a password"
							className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-20 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
						/>

						<button
							type="button"
							onClick={() => setShowPassword(!showPassword)}
							className="absolute inset-y-0 right-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
						>
							{showPassword ? 'Hide' : 'Show'}
						</button>
					</div>
				</div>

				{error && (
					<div
						role="alert"
						className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
					>
						{error}
					</div>
				)}

				<button
					type="submit"
					disabled={loading}
					className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
				>
					{loading ? 'Creating account...' : 'Create your account'}
				</button>
			</form>
		</AuthLayout>
	)
}

export default Register