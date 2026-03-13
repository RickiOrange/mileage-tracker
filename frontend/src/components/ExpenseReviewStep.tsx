interface ExpenseReviewStepProps {
  data: {
    date: string
    invoice: string
    code: string
    supplier: string
    description: string
    amount: string
    payment_method: string
    customer: string
  }
  codeName: string
  onSubmit: () => void
  onBack: () => void
  isSubmitting: boolean
  isTest: boolean
}

const PAYMENT_LABELS: Record<string, string> = {
  cheque: 'Cheque',
  banking_fee: 'Banking Fee',
  transfer: 'Transfer',
  card: 'Card',
}

export default function ExpenseReviewStep({
  data,
  codeName,
  onSubmit,
  onBack,
  isSubmitting,
  isTest,
}: ExpenseReviewStepProps) {
  const fields = [
    { label: 'Date', value: data.date },
    { label: 'Customer', value: data.customer },
    { label: 'Supplier', value: data.supplier },
    { label: 'Description', value: data.description },
    { label: 'Invoice #', value: data.invoice || '—' },
    { label: 'Category', value: `${data.code} — ${codeName}` },
    { label: 'Payment Method', value: PAYMENT_LABELS[data.payment_method] || data.payment_method },
    { label: 'Amount', value: `R${Number(data.amount).toFixed(2)}`, highlight: true },
  ]

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-silver-100">Review Expense</h2>
        <p className="text-silver-400 mt-1">Confirm the details before saving</p>
      </div>

      {isTest && (
        <div className="flex items-center justify-center gap-2 rounded-lg bg-amber-500/10 border border-amber-500/30 py-2 px-4">
          <span className="text-amber-400 text-sm font-medium">
            Test mode — this expense won't be saved to Notion
          </span>
        </div>
      )}

      <div className="bg-charcoal-800 rounded-xl p-5 space-y-3">
        {fields.map(({ label, value, highlight }) => (
          <div
            key={label}
            className={`flex justify-between items-center py-2 ${
              highlight ? 'border-t border-charcoal-600 pt-3' : ''
            }`}
          >
            <span className="text-silver-400">{label}</span>
            <span
              className={`font-medium ${
                highlight ? 'text-accent-300 text-lg' : 'text-silver-100'
              }`}
            >
              {value}
            </span>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="flex-1 py-3 rounded-lg border border-charcoal-500 text-silver-300
                     hover:bg-charcoal-700 transition-colors disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting}
          className="flex-1 py-3 rounded-lg bg-accent-500 text-white font-semibold
                     hover:bg-accent-600 transition-colors disabled:opacity-50
                     flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <svg
                className="animate-spin h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Saving...
            </>
          ) : isTest ? (
            'Test Submit'
          ) : (
            'Save to Notion'
          )}
        </button>
      </div>
    </div>
  )
}
