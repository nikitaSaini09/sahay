import ObservationForm from '../components/ObservationForm'

function AddObservation() {
  // This page will later:
  // - Allow selecting a child and week.
  // - Submit weekly behavioral observations to `/api/observations`.
  return (
    <section className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
      <header>
        <h2 className="text-base font-semibold text-slate-900">
          Add Weekly Observation
        </h2>
        <p className="text-sm text-slate-500">
          Capture structured weekly observations that feed into SAHAY&apos;s
          baseline and deviation detection models.
        </p>
      </header>

      <ObservationForm />
    </section>
  )
}

export default AddObservation

