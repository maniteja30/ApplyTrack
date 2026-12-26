function DeleteApplicationModal({ companyName, isDeleting, onCancel, onConfirm }) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-5 backdrop-blur-sm"
            onClick={() => {
                if (!isDeleting) {
                    onCancel()
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-modal-title"
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                <div
                    aria-hidden="true"
                    className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-xl text-rose-600"
                >
                    !
                </div>

                <h3
                    id="delete-modal-title"
                    className="mt-5 text-xl font-bold text-slate-900"
                >
                    Delete application?
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                    Are you sure you want to delete the application
                    for{' '}
                    <span className="font-semibold text-slate-700">
                        {companyName}
                    </span>
                    ? This action cannot be undone.
                </p>

                <div className="mt-7 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isDeleting
                            ? 'Deleting...'
                            : 'Confirm delete'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default DeleteApplicationModal
