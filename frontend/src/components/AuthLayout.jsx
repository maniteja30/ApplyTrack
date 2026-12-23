import { Link } from 'react-router'

function AuthLayout({ title, subtitle, children, footerText, footerLink, footerLinkText }) {
	return (
		<div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
			<section className="relative hidden overflow-hidden bg-slate-950 px-12 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
				<div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
				<div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />

				<Link to="/login" className="relative z-10 flex items-center gap-3">
					<div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold">
						A
					</div>
					<span className="text-2xl font-bold tracking-tight">
						ApplyTrack
					</span>
				</Link>

				<div className="relative z-10 max-w-xl">
					<div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-sm text-blue-200">
						<span className="h-2 w-2 rounded-full bg-blue-400" />
						Your career journey, organised
					</div>

					<h1 className="text-5xl font-bold leading-tight tracking-tight xl:text-6xl">
						Every opportunity.
						<span className="mt-2 block text-blue-400">
							One organised place.
						</span>
					</h1>

					<p className="mt-6 max-w-lg text-lg leading-8 text-slate-400">
						Keep track of applications, manage deadlines and stay on top of every step of your job search.
					</p>

					<div className="mt-10 grid gap-5">
						{[
							['01', 'Track applications', 'Keep all your opportunities organised.'],
							['02', 'Stay on schedule', 'Never lose sight of important deadlines.'],
							['03', 'Follow your progress', 'See how your job search is progressing.'],
						].map(([number, heading, description]) => (
							<div key={number} className="flex items-start gap-4">
								<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sm font-semibold text-blue-300">
									{number}
								</span>
								<div>
									<h2 className="font-semibold text-white">{heading}</h2>
									<p className="mt-1 text-sm text-slate-400">{description}</p>
								</div>
							</div>
						))}
					</div>
				</div>

				<p className="relative z-10 text-sm text-slate-500">
					Stay organised. Stay prepared. Keep moving forward.
				</p>
			</section>

			<section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-10">
				<div className="w-full max-w-md">
					<div className="mb-10 lg:hidden">
						<Link to="/login" className="flex items-center gap-3">
							<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
								A
							</div>
							<span className="text-2xl font-bold text-slate-900">
								ApplyTrack
							</span>
						</Link>
					</div>

					<div className="mb-8">
						<p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-600">
							ApplyTrack account
						</p>
						<h2 className="text-3xl font-bold tracking-tight text-slate-900">
							{title}
						</h2>
						<p className="mt-3 text-sm leading-6 text-slate-500">
							{subtitle}
						</p>
					</div>

					{children}

					<div className="mt-8 border-t border-slate-200 pt-6 text-center text-sm text-slate-500">
						{footerText}{' '}
						<Link to={footerLink} className="font-semibold text-blue-600 hover:text-blue-700">
							{footerLinkText}
						</Link>
					</div>
				</div>
			</section>
		</div>
	)
}

export default AuthLayout