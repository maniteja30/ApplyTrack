import { useState } from 'react'

export default function ActivityChart({ bins, dated }) {
    const [selection, setSelection] = useState(null)
    const peak = Math.max(1, ...bins.map(bin => bin.count))
    const selected = bins.find(bin => bin.label === selection) || bins.find(bin => bin.count === peak)

    return (
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">Application activity</h2>
            {!bins.length ? (
                <p className="mt-4 text-sm text-slate-600">
                    Add an applied date in My Applications to see activity over time.
                </p>
            ) : (
                <>
                    <p className="mt-1 text-sm text-slate-600">
                        {dated} {dated === 1 ? 'application' : 'applications'} by applied date
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm" aria-live="polite">
                        <span className="font-medium text-slate-700">{selected.label}</span>
                        <span className="rounded-lg bg-blue-50 px-2 py-1 font-semibold text-blue-700">
                            {selected.count} {selected.count === 1 ? 'application' : 'applications'}
                        </span>
                    </div>
                    <div className="mt-5 flex gap-2">
                        <div aria-hidden="true" className="flex h-40 flex-col justify-between text-xs text-slate-500">
                            <span>{peak}</span><span>0</span>
                        </div>
                        <div role="group" aria-label="Select a period to see its count"
                            className="flex h-40 min-w-0 flex-1 border-y border-slate-200">
                            {bins.map(bin => (
                                <button
                                    type="button"
                                    key={bin.label}
                                    aria-label={`${bin.label}, ${bin.count} applications`}
                                    aria-pressed={selected === bin}
                                    onClick={() => setSelection(bin.label)}
                                    onFocus={() => setSelection(bin.label)}
                                    className="flex min-w-0 flex-1 items-end justify-center rounded-sm aria-pressed:bg-blue-50 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
                                >
                                    <span
                                        className={`w-3/4 max-w-14 rounded-t-sm ${selected === bin ? 'bg-blue-700' : 'bg-blue-400'}`}
                                        style={{ height: `${100 * bin.count / peak}%` }}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="mt-2 flex justify-between pl-5 text-xs text-slate-600">
                        <span>{bins[0].from}</span>
                        {bins.length > 1 && <span>{bins.at(-1).to}</span>}
                    </div>
                    <details className="mt-5 text-sm text-slate-700">
                        <summary className="cursor-pointer font-semibold text-blue-700">View activity table</summary>
                        <table className="mt-3 w-full text-left">
                            <thead><tr><th scope="col">Period</th><th scope="col" className="text-right">Count</th></tr></thead>
                            <tbody>
                                {bins.map(bin => (
                                    <tr key={bin.label} className="border-t border-slate-100">
                                        <th scope="row" className="py-2 font-normal">{bin.label}</th>
                                        <td className="text-right">{bin.count}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </details>
                </>
            )}
        </section>
    )
}
