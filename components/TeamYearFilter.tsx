const featuredYears = ['2026', '2025', '2024']

export function TeamYearFilter({ members, value, onChange, buttons }: {
  members: { year?: string }[]
  buttons?: boolean
  value: string
  onChange: (year: string) => void
}) {
  const assigned = members.map(m => m.year).filter((y): y is string => !!y)
  const years = Array.from(new Set(buttons ? [...featuredYears, ...assigned] : assigned)).sort().reverse()
  if (!years.length) return null
  if (buttons) return (
    <div role="group" aria-label="Team year" className="mb-4 flex flex-wrap justify-center gap-2">
      {['', ...years].map(year => (
        <button key={year} type="button" aria-pressed={value === year} onClick={() => onChange(year)}
          className="min-h-11 rounded-xl border border-rose-200 px-4 text-sm font-semibold text-rose-800 hover:bg-rose-50 aria-pressed:bg-rose-700 aria-pressed:text-white">
          {year || 'All years'}
        </button>
      ))}
    </div>
  )
  return (
    <label className="mb-4 flex items-center justify-center gap-3 text-sm font-medium text-stone-700">
      Team year
      <select className="rounded-lg border border-stone-300 bg-white px-3 py-2"
        value={value} onChange={e => onChange(e.target.value)}>
        <option value="">All years</option>
        {years.map(year => <option key={year}>{year}</option>)}
      </select>
    </label>
  )
}
