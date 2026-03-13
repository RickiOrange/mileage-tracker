import VoiceInput from './VoiceInput'
import { OCRResult } from '../types/expense'

interface OCRReviewProps {
  ocrResult: OCRResult
  editedData: {
    supplier: string
    date: string
    amount: string
    description: string
    invoice: string
  }
  onChange: (field: string, value: string) => void
  onConfirm: () => void
  onRetake: () => void
}

export default function OCRReview({ ocrResult, editedData, onChange, onConfirm, onRetake }: OCRReviewProps) {
  const confidence = ocrResult.confidence ?? 0

  const confidenceColor = confidence >= 0.8
    ? 'bg-green-500'
    : confidence >= 0.5
    ? 'bg-amber-500'
    : 'bg-red-500'

  const confidenceLabel = confidence >= 0.8
    ? 'High confidence'
    : confidence >= 0.5
    ? 'Medium confidence'
    : 'Low confidence — please verify'

  const fields = [
    { key: 'supplier', label: 'Supplier', placeholder: 'e.g. Engen Paarl', type: 'text' as const },
    { key: 'date', label: 'Date', placeholder: 'YYYY-MM-DD', type: 'text' as const },
    { key: 'amount', label: 'Amount (R)', placeholder: 'e.g. 250.00', type: 'number' as const },
    { key: 'description', label: 'Description', placeholder: 'e.g. Fuel Honda', type: 'text' as const },
    { key: 'invoice', label: 'Invoice / Receipt #', placeholder: 'e.g. 230206', type: 'text' as const },
  ]

  const canConfirm = editedData.supplier && editedData.date && editedData.amount && editedData.description

  return (
    <div className="space-y-5">
      {/* Confidence bar */}
      <div className="bg-charcoal-800 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-silver-400 text-sm">OCR Confidence</span>
          <span className="text-silver-300 text-sm font-medium">{confidenceLabel}</span>
        </div>
        <div className="w-full bg-charcoal-600 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${confidenceColor}`}
            style={{ width: `${Math.round(confidence * 100)}%` }}
          />
        </div>
      </div>

      {/* Editable fields */}
      <div className="space-y-4">
        {fields.map(({ key, label, placeholder, type }) => (
          <div key={key}>
            <label className="block text-silver-400 text-sm mb-1.5">{label}</label>
            <VoiceInput
              value={editedData[key as keyof typeof editedData]}
              onChange={(val) => onChange(key, val)}
              placeholder={placeholder}
              type={type}
            />
          </div>
        ))}
      </div>

      {/* Line items preview */}
      {ocrResult.line_items && ocrResult.line_items.length > 0 && (
        <div className="bg-charcoal-800 rounded-lg p-3">
          <p className="text-silver-500 text-xs uppercase tracking-wider font-semibold mb-2">
            Detected Line Items
          </p>
          <div className="space-y-1">
            {ocrResult.line_items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-silver-300">{item.item}</span>
                <span className="text-silver-400">R{item.amount?.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onRetake}
          className="flex-1 py-3 rounded-lg border border-charcoal-500 text-silver-300
                     hover:bg-charcoal-700 transition-colors"
        >
          Retake Photo
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={!canConfirm}
          className={`flex-1 py-3 rounded-lg font-semibold transition-colors
            ${canConfirm
              ? 'bg-accent-500 text-white hover:bg-accent-600'
              : 'bg-charcoal-600 text-silver-500 cursor-not-allowed'
            }`}
        >
          Confirm & Continue
        </button>
      </div>
    </div>
  )
}
