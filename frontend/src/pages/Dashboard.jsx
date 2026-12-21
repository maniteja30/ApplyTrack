
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { apiRequest } from '../services/api'

const initialFormData = {
	company_name: '',
	role: '',
	application_link: '',
	status: 'Applied',
	applied_date: '',
	deadline: '',
	interview_date: '',
	notes: '',
}

function Dashboard() {
	const navigate = useNavigate()

	const [stats, setStats] = useState(null)
	const [applications, setApplications] = useState([])
	const [error, setError] = useState('')
	const [success, setSuccess] = useState('')
	const [loading, setLoading] = useState(true)
	const [saving, setSaving] = useState(false)
	const [deletingId, setDeletingId] = useState(null)
	const [showForm, setShowForm] = useState(false)
	const [formData, setFormData] = useState(initialFormData)
	const [search, setSearch] = useState('')
	const [statusFilter, setStatusFilter] = useState('')
	const [editingId, setEditingId] = useState(null)

	const fetchStats = async () => {
		const data = await apiRequest('/applications/stats')
		setStats(data.stats)
	}

	const fetchApplications = useCallback(async () => {
		const params = new URLSearchParams()

		if (search.trim()) {
			params.append('search', search.trim())
		}

		if (statusFilter) {
			params.append('status', statusFilter)
		}

		const query = params.toString()
		const endpoint = query
			? `/applications?${query}`
			: '/applications'

		const data = await apiRequest(endpoint)
		setApplications(data.applications)
	}, [search, statusFilter])

	useEffect(() => {
		const loadStats = async () => {
			try {
				await fetchStats()
			} catch (error) {
				setError(error.message)
			}
		}

		loadStats()
	}, [])

	useEffect(() => {
		const loadApplications = async () => {
			setLoading(true)

			try {
				await fetchApplications()
			} catch (error) {
				setError(error.message)
			} finally {
				setLoading(false)
			}
		}

		loadApplications()
	}, [fetchApplications])

	const fetchDashboardData = async () => {
		await Promise.all([
			fetchStats(),
			fetchApplications(),
		])
	}

	const handleLogout = () => {
		localStorage.removeItem('token')
		navigate('/login')
	}

	const handleChange = (event) => {
		setFormData({
			...formData,
			[event.target.name]: event.target.value,
		})
	}

	const handleSubmit = async (event) => {
		event.preventDefault()
		setError('')
		setSuccess('')
		setSaving(true)

		const payload = Object.fromEntries(
			Object.entries(formData).filter(
				([, value]) => value.trim() !== ''
			)
		)

		try {
			if (editingId) {
				await apiRequest(`/applications/${editingId}`, {
					method: 'PUT',
					body: JSON.stringify(payload),
				})
			} else {
				await apiRequest('/applications', {
					method: 'POST',
					body: JSON.stringify(payload),
				})
			}

			await fetchDashboardData()

			setFormData(initialFormData)
			setEditingId(null)
			setShowForm(false)

			setSuccess(
				editingId
					? 'Application updated successfully!'
					: 'Application added successfully!'
			)
		} catch (error) {
			setError(error.message)
		} finally {
			setSaving(false)
		}
	}

	const handleEdit = (application) => {
		setEditingId(application.id)

		setFormData({
			company_name: application.company_name || '',
			role: application.role || '',
			application_link: application.application_link || '',
			status: application.status || 'Applied',
			applied_date: application.applied_date
				? String(application.applied_date).slice(0, 10)
				: '',
			deadline: application.deadline
				? String(application.deadline).slice(0, 10)
				: '',
			interview_date: application.interview_date
				? String(application.interview_date).slice(0, 10)
				: '',
			notes: application.notes || '',
		})

		setShowForm(true)
		setError('')
		setSuccess('')
	}

	const handleDelete = async (application) => {
		const confirmed = window.confirm(
			`Are you sure you want to delete the application for ${application.company_name}?`
		)

		if (!confirmed) {
			return
		}

		setError('')
		setSuccess('')
		setDeletingId(application.id)

		try {
			await apiRequest(`/applications/${application.id}`, {
				method: 'DELETE',
			})

			await fetchDashboardData()

			if (editingId === application.id) {
				setEditingId(null)
				setFormData(initialFormData)
				setShowForm(false)
			}

			setSuccess('Application deleted successfully!')
		} catch (error) {
			setError(error.message)
		} finally {
			setDeletingId(null)
		}
	}

	const statCards = stats
		? [
			{ label: 'Total Applications', value: stats.total },
			{ label: 'Applied', value: stats.applied },
			{ label: 'Assessment', value: stats.assessment },
			{ label: 'Interview', value: stats.interview },
			{ label: 'Offers', value: stats.offer },
			{ label: 'Rejected', value: stats.rejected },
		]
		: []

	return (
		<div className="min-h-screen bg-gray-50">
			<nav className="flex items-center justify-between bg-white px-8 py-4 shadow-sm">
				<h1 className="text-2xl font-bold text-blue-600">
					ApplyTrack
				</h1>

				<button
					onClick={handleLogout}
					className="rounded-lg bg-red-500 px-5 py-2 font-medium text-white hover:bg-red-600"
				>
					Logout
				</button>
			</nav>

			<main className="p-8">
				<div className="flex flex-wrap items-center justify-between gap-4">
					<div>
						<h2 className="text-3xl font-bold text-gray-800">
							Dashboard
						</h2>

						<p className="mt-2 text-gray-600">
							Here's an overview of your job applications.
						</p>
					</div>

					<button
						onClick={() => {
							if (showForm) {
								setShowForm(false)
								setEditingId(null)
								setFormData(initialFormData)
							} else {
								setShowForm(true)
								setEditingId(null)
								setFormData(initialFormData)
							}

							setError('')
							setSuccess('')
						}}
						className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
					>
						{showForm ? 'Cancel' : '+ Add Application'}
					</button>
				</div>

				{error && (
					<p className="mt-4 text-sm text-red-600">{error}</p>
				)}

				{success && (
					<p className="mt-4 text-sm text-green-600">{success}</p>
				)}

				{showForm && (
					<section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
						<h3 className="mb-6 text-xl font-semibold text-gray-800">
							{editingId ? 'Edit Application' : 'Add New Application'}
						</h3>

						<form onSubmit={handleSubmit}>
							<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
								<div>
									<label className="mb-2 block text-sm font-medium text-gray-700">
										Company Name *
									</label>

									<input
										type="text"
										name="company_name"
										value={formData.company_name}
										onChange={handleChange}
										required
										className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
										placeholder="e.g. Google"
									/>
								</div>

								<div>
									<label className="mb-2 block text-sm font-medium text-gray-700">
										Role *
									</label>

									<input
										type="text"
										name="role"
										value={formData.role}
										onChange={handleChange}
										required
										className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
										placeholder="e.g. Software Engineer Intern"
									/>
								</div>

								<div>
									<label className="mb-2 block text-sm font-medium text-gray-700">
										Application Link
									</label>

									<input
										type="url"
										name="application_link"
										value={formData.application_link}
										onChange={handleChange}
										className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
										placeholder="https://..."
									/>
								</div>

								<div>
									<label className="mb-2 block text-sm font-medium text-gray-700">
										Status *
									</label>

									<select
										name="status"
										value={formData.status}
										onChange={handleChange}
										className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
									>
										<option value="Applied">Applied</option>
										<option value="Assessment">Assessment</option>
										<option value="Interview">Interview</option>
										<option value="Offer">Offer</option>
										<option value="Rejected">Rejected</option>
									</select>
								</div>

								<div>
									<label className="mb-2 block text-sm font-medium text-gray-700">
										Applied Date
									</label>

									<input
										type="date"
										name="applied_date"
										value={formData.applied_date}
										onChange={handleChange}
										className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
									/>
								</div>

								<div>
									<label className="mb-2 block text-sm font-medium text-gray-700">
										Deadline
									</label>

									<input
										type="date"
										name="deadline"
										value={formData.deadline}
										onChange={handleChange}
										className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
									/>
								</div>

								<div>
									<label className="mb-2 block text-sm font-medium text-gray-700">
										Interview Date
									</label>

									<input
										type="date"
										name="interview_date"
										value={formData.interview_date}
										onChange={handleChange}
										className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
									/>
								</div>

								<div>
									<label className="mb-2 block text-sm font-medium text-gray-700">
										Notes
									</label>

									<textarea
										name="notes"
										value={formData.notes}
										onChange={handleChange}
										rows="1"
										className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
										placeholder="Additional details..."
									/>
								</div>
							</div>

							<button
								type="submit"
								disabled={saving}
								className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
							>
								{saving
									? 'Saving...'
									: editingId
										? 'Update Application'
										: 'Save Application'}
							</button>
						</form>
					</section>
				)}

				<h3 className="mb-4 mt-8 text-xl font-semibold text-gray-800">
					Application Overview
				</h3>

				{stats && (
					<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
						{statCards.map((card) => (
							<div
								key={card.label}
								className="rounded-xl bg-white p-6 shadow-sm"
							>
								<p className="text-sm font-medium text-gray-500">
									{card.label}
								</p>

								<p className="mt-2 text-3xl font-bold text-gray-800">
									{card.value}
								</p>
							</div>
						))}
					</div>
				)}

				<section className="mt-10">
					<div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<h3 className="text-xl font-semibold text-gray-800">
							Recent Applications
						</h3>

						<div className="flex flex-col gap-3 sm:flex-row">
							<input
								type="text"
								placeholder="Search company or role..."
								value={search}
								onChange={(event) => setSearch(event.target.value)}
								className="rounded-lg border border-gray-300 bg-white px-4 py-2 outline-none focus:border-blue-500"
							/>

							<select
								value={statusFilter}
								onChange={(event) => setStatusFilter(event.target.value)}
								className="rounded-lg border border-gray-300 bg-white px-4 py-2 outline-none focus:border-blue-500"
							>
								<option value="">All Statuses</option>
								<option value="Applied">Applied</option>
								<option value="Assessment">Assessment</option>
								<option value="Interview">Interview</option>
								<option value="Offer">Offer</option>
								<option value="Rejected">Rejected</option>
							</select>
						</div>
					</div>

					<div className="overflow-x-auto rounded-xl bg-white shadow-sm">
						<table className="w-full text-left text-sm">
							<thead className="border-b bg-gray-100 text-gray-600">
								<tr>
									<th className="px-6 py-4 font-semibold">Company</th>
									<th className="px-6 py-4 font-semibold">Role</th>
									<th className="px-6 py-4 font-semibold">Status</th>
									<th className="px-6 py-4 font-semibold">Applied Date</th>
									<th className="px-6 py-4 font-semibold">Deadline</th>
									<th className="px-6 py-4 font-semibold">Actions</th>
								</tr>
							</thead>

							<tbody className="divide-y divide-gray-100">
								{applications.map((application) => (
									<tr key={application.id} className="hover:bg-gray-50">
										<td className="px-6 py-4 font-medium text-gray-800">
											{application.company_name}
										</td>

										<td className="px-6 py-4 text-gray-600">
											{application.role}
										</td>

										<td className="px-6 py-4">
											<span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
												{application.status}
											</span>
										</td>

										<td className="px-6 py-4 text-gray-600">
											{application.applied_date
												? String(application.applied_date).slice(0, 10)
												: '-'}
										</td>

										<td className="px-6 py-4 text-gray-600">
											{application.deadline
												? String(application.deadline).slice(0, 10)
												: '-'}
										</td>

										<td className="px-6 py-4">
											<div className="flex items-center gap-3">
												<button
													onClick={() => handleEdit(application)}
													className="font-medium text-blue-600 hover:text-blue-800"
												>
													Edit
												</button>

												<button
													onClick={() => handleDelete(application)}
													disabled={deletingId === application.id}
													className="font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
												>
													{deletingId === application.id
														? 'Deleting...'
														: 'Delete'}
												</button>
											</div>
										</td>
									</tr>
								))}

								{!loading && applications.length === 0 && (
									<tr>
										<td
											colSpan="6"
											className="px-6 py-10 text-center text-gray-500"
										>
											No applications found.
										</td>
									</tr>
								)}
							</tbody>
						</table>

						{loading && (
							<p className="p-6 text-center text-gray-500">
								Loading applications...
							</p>
						)}
					</div>
				</section>
			</main>
		</div>
	)
}

export default Dashboard
