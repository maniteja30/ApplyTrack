import { Construction } from 'lucide-react'

function ComingSoon({ title, description }) {
    return (
        <div className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                    {title}
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    {description}
                </p>
            </div>

            <div className="mt-8 flex min-h-80 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Construction size={32} strokeWidth={1.8} />
                </div>

                <h2 className="mt-6 text-xl font-semibold text-slate-900">
                    Coming soon
                </h2>

                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                    We're working on this feature to help you manage your
                    job search more effectively.
                </p>
            </div>
        </div>
    )
}

export default ComingSoon