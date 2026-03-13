import { useState } from 'react'
import ModeToggle, { Mode } from './components/ModeToggle'
import TripForm from './components/TripForm'
import ExpenseForm from './components/ExpenseForm'
import InvoicePanel from './components/InvoicePanel'

export default function App() {
  const [mode, setMode] = useState<Mode>('mileage')

  return (
    <div className="min-h-screen bg-charcoal-900 flex flex-col">
      {/* Header */}
      <header className="border-b border-charcoal-700 px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent-500 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white">
              <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
            </svg>
          </div>
          <h1 className="text-lg font-bold text-silver-100">Business Tracker</h1>
        </div>
      </header>

      {/* Mode toggle */}
      <div className="px-4 pt-4">
        <div className="max-w-lg mx-auto">
          <ModeToggle mode={mode} onChange={setMode} />
        </div>
      </div>

      {/* Main */}
      <main className="flex-1 px-4 py-8">
        <div className="max-w-lg mx-auto">
          {mode === 'mileage' && <TripForm />}
          {mode === 'expenses' && <ExpenseForm />}
          {mode === 'invoices' && <InvoicePanel />}
        </div>
      </main>
    </div>
  )
}
