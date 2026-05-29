function ObservationForm() {
  // This component will later:
  // - Bind to local state and validation.
  // - Submit a payload to the FastAPI `/api/observations` endpoint.
  // - Trigger re-fetch of dashboard data on success.
  return (
    <form className="space-y-3">
      <div className="space-y-1">
        <label className="block text-sm font-medium text-slate-700">
          Child
        </label>
        <select
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-sahayPrimary focus:outline-none focus:ring-1 focus:ring-sahayPrimary"
          disabled
        >
          <option>Select child (to be populated)</option>
        </select>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700">
            Attention score
          </label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="1"
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-sahayPrimary focus:outline-none focus:ring-1 focus:ring-sahayPrimary"
            placeholder="0.0 – 1.0"
            disabled
          />
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700">
            Mood score
          </label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="1"
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-sahayPrimary focus:outline-none focus:ring-1 focus:ring-sahayPrimary"
            placeholder="0.0 – 1.0"
            disabled
          />
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700">
            Activity level
          </label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="1"
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-sahayPrimary focus:outline-none focus:ring-1 focus:ring-sahayPrimary"
            placeholder="0.0 – 1.0"
            disabled
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-sm font-medium text-slate-700">
          Notes
        </label>
        <textarea
          rows={3}
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-sahayPrimary focus:outline-none focus:ring-1 focus:ring-sahayPrimary"
          placeholder="Qualitative notes about behavior this week"
          disabled
        />
      </div>

      <button
        type="button"
        disabled
        className="inline-flex items-center rounded-md bg-sahayPrimary px-4 py-2 text-sm font-medium text-white opacity-60"
      >
        Save observation (API wiring pending)
      </button>
    </form>
  )
}

export default ObservationForm

