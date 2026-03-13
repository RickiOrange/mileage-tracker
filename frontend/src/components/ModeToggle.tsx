export type Mode = 'mileage' | 'expenses' | 'invoices'

interface ModeToggleProps {
  mode: Mode
  onChange: (mode: Mode) => void
}

const tabs: { key: Mode; label: string }[] = [
  { key: 'mileage', label: 'Mileage' },
  { key: 'expenses', label: 'Expenses' },
  { key: 'invoices', label: 'Invoices' },
]

export default function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div className="flex bg-charcoal-800 rounded-lg p-1 gap-1">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`flex-1 py-2.5 px-3 rounded-md text-sm font-medium transition-all duration-200
            ${mode === tab.key
              ? 'bg-accent-500 text-white shadow-sm'
              : 'text-silver-400 hover:text-silver-200 hover:bg-charcoal-700'
            }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
