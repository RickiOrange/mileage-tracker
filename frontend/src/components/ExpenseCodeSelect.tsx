import { useState } from 'react'
import { ExpenseCode } from '../types/expense'

interface ExpenseCodeSelectProps {
  value: string
  onChange: (code: string) => void
  codes: ExpenseCode[]
}

export default function ExpenseCodeSelect({ value, onChange, codes }: ExpenseCodeSelectProps) {
  const [search, setSearch] = useState('')

  const filtered = codes.filter(
    (c) =>
      c.code.includes(search) ||
      c.label.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-3">
      {/* Search input */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search codes..."
        className="w-full px-4 py-2.5 rounded-lg border border-charcoal-500 bg-charcoal-700 text-silver-100
                   placeholder-silver-400 focus:outline-none focus:ring-2 focus:ring-accent-500
                   focus:border-transparent text-sm"
      />

      {/* Code list */}
      <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
        {filtered.map((code) => (
          <button
            key={code.code}
            type="button"
            onClick={() => onChange(code.code)}
            className={`w-full text-left px-4 py-3 rounded-lg transition-all
              ${value === code.code
                ? 'bg-accent-500/20 border border-accent-500 text-silver-100'
                : 'bg-charcoal-800 border border-transparent text-silver-300 hover:bg-charcoal-700'
              }`}
          >
            <span className="font-mono text-accent-300 text-sm">{code.code}</span>
            <span className="text-silver-400 mx-2">&mdash;</span>
            <span className="text-sm">{code.label}</span>
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="text-silver-500 text-sm text-center py-4">No codes match your search</p>
        )}
      </div>
    </div>
  )
}
