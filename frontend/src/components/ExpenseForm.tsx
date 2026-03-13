import { useState, useEffect } from 'react'
import ReceiptCapture from './ReceiptCapture'
import OCRReview from './OCRReview'
import VoiceInput from './VoiceInput'
import ExpenseCodeSelect from './ExpenseCodeSelect'
import ExpenseReviewStep from './ExpenseReviewStep'
import SuccessView from './SuccessView'
import { api } from '../api/client'
import { OCRResult, ExpenseCode, PaymentMethod } from '../types/expense'

type Step = 'capture' | 'ocr_review' | 'customer' | 'code' | 'payment' | 'review'

const PAYMENT_OPTIONS: { key: PaymentMethod; label: string }[] = [
  { key: 'card', label: 'Card' },
  { key: 'cheque', label: 'Cheque' },
  { key: 'transfer', label: 'Transfer' },
  { key: 'banking_fee', label: 'Banking Fee' },
]

function getTodayISO(): string {
  const now = new Date()
  return now.toISOString().split('T')[0]
}

const INITIAL_DATA = {
  supplier: '',
  date: getTodayISO(),
  amount: '',
  description: '',
  invoice: '',
  customer: '',
  code: '',
  payment_method: '' as string,
}

export default function ExpenseForm() {
  const [step, setStep] = useState<Step>('capture')
  const [data, setData] = useState(INITIAL_DATA)
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null)
  const [receiptPath, setReceiptPath] = useState<string | null>(null)
  const [ocrJson, setOcrJson] = useState<string | null>(null)
  const [codes, setCodes] = useState<ExpenseCode[]>([])
  const [customers, setCustomers] = useState<string[]>([])
  const [isScanning, setIsScanning] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isTest, setIsTest] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ message: string; amount: number } | null>(null)

  useEffect(() => {
    api.getExpenseCodes().then((res) => setCodes(res.codes)).catch(() => {})
    api.getCustomers().then((res) => setCustomers(res.customers)).catch(() => {})
  }, [])

  const handleReceiptCapture = async (file: File) => {
    setIsScanning(true)
    setError(null)
    try {
      const result = await api.scanReceipt(file)
      setOcrResult(result)
      setReceiptPath(result.receipt_path || null)
      setOcrJson(JSON.stringify(result))
      setData({
        ...data,
        supplier: result.supplier || '',
        date: result.date || getTodayISO(),
        amount: result.amount?.toString() || '',
        description: result.description || '',
        invoice: result.invoice_number || '',
      })
      setStep('ocr_review')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scan receipt')
    } finally {
      setIsScanning(false)
    }
  }

  const handleSkipCapture = () => {
    setStep('customer')
  }

  const handleOCRConfirm = () => {
    setStep('customer')
  }

  const handleOCRRetake = () => {
    setOcrResult(null)
    setReceiptPath(null)
    setStep('capture')
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      const result = await api.submitExpense({
        date: data.date,
        invoice: data.invoice,
        code: data.code,
        supplier: data.supplier,
        description: data.description,
        amount: Number(data.amount),
        payment_method: data.payment_method,
        customer: data.customer,
        receipt_path: receiptPath || undefined,
        receipt_data_json: ocrJson || undefined,
        is_test: isTest,
      })
      setSuccess({ message: result.message, amount: Number(data.amount) })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save expense')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setData({ ...INITIAL_DATA, date: getTodayISO() })
    setStep('capture')
    setOcrResult(null)
    setReceiptPath(null)
    setOcrJson(null)
    setSuccess(null)
    setError(null)
  }

  const getCodeName = (code: string) => {
    return codes.find((c) => c.code === code)?.label || code
  }

  // Map step to numeric index for progress bar
  const stepOrder: Step[] = ['capture', 'ocr_review', 'customer', 'code', 'payment', 'review']
  const stepIndex = stepOrder.indexOf(step)

  if (success) {
    return (
      <SuccessView
        message={success.message}
        distance={null}
        amount={success.amount}
        title="Expense Logged"
        buttonText="Log Another Expense"
        onReset={handleReset}
      />
    )
  }

  if (step === 'review') {
    return (
      <div>
        <ExpenseReviewStep
          data={data}
          codeName={getCodeName(data.code)}
          onSubmit={handleSubmit}
          onBack={() => setStep('payment')}
          isSubmitting={isSubmitting}
          isTest={isTest}
        />
        {error && (
          <p className="mt-4 text-center text-red-400 bg-red-400/10 rounded-lg py-2 px-4">{error}</p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="flex items-center gap-2">
        {stepOrder.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i <= stepIndex ? 'bg-accent-500' : 'bg-charcoal-600'
            }`}
          />
        ))}
      </div>

      {/* Step counter */}
      <div className="text-silver-400 text-sm">
        Step {stepIndex + 1} of {stepOrder.length}
      </div>

      {/* STEP: Capture */}
      {step === 'capture' && (
        <>
          <h2 className="text-2xl font-bold text-silver-100">Scan Receipt</h2>
          <ReceiptCapture onCapture={handleReceiptCapture} isProcessing={isScanning} />
          <button
            type="button"
            onClick={handleSkipCapture}
            className="w-full py-2.5 text-silver-400 text-sm hover:text-silver-200 transition-colors"
          >
            Skip — enter details manually
          </button>
        </>
      )}

      {/* STEP: OCR Review */}
      {step === 'ocr_review' && ocrResult && (
        <>
          <h2 className="text-2xl font-bold text-silver-100">Review Extracted Data</h2>
          <OCRReview
            ocrResult={ocrResult}
            editedData={data}
            onChange={(field, value) => setData({ ...data, [field]: value })}
            onConfirm={handleOCRConfirm}
            onRetake={handleOCRRetake}
          />
        </>
      )}

      {/* STEP: Customer */}
      {step === 'customer' && (
        <>
          <h2 className="text-2xl font-bold text-silver-100">Which customer is this for?</h2>
          <VoiceInput
            value={data.customer}
            onChange={(val) => setData({ ...data, customer: val })}
            placeholder="e.g. Montague Gardens"
            type="text"
            autoFocus
          />
          {customers.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-silver-500 text-xs uppercase tracking-wider font-semibold">
                Recent customers
              </p>
              <div className="flex flex-wrap gap-2">
                {customers.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setData({ ...data, customer: c })}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors
                      ${data.customer === c
                        ? 'bg-accent-500/20 border border-accent-500 text-accent-300'
                        : 'bg-charcoal-800 text-silver-400 hover:bg-charcoal-700'
                      }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Manual entry fields if skipped OCR */}
          {!ocrResult && (
            <div className="space-y-4 mt-4">
              <div className="bg-charcoal-800 rounded-xl p-4 space-y-3">
                <p className="text-silver-500 text-xs uppercase tracking-wider font-semibold">
                  Expense Details
                </p>
                <div>
                  <label className="block text-silver-400 text-sm mb-1">Supplier</label>
                  <VoiceInput
                    value={data.supplier}
                    onChange={(val) => setData({ ...data, supplier: val })}
                    placeholder="e.g. Engen Paarl"
                    type="text"
                  />
                </div>
                <div>
                  <label className="block text-silver-400 text-sm mb-1">Amount (R)</label>
                  <VoiceInput
                    value={data.amount}
                    onChange={(val) => setData({ ...data, amount: val })}
                    placeholder="e.g. 250.00"
                    type="number"
                  />
                </div>
                <div>
                  <label className="block text-silver-400 text-sm mb-1">Description</label>
                  <VoiceInput
                    value={data.description}
                    onChange={(val) => setData({ ...data, description: val })}
                    placeholder="e.g. Fuel Honda"
                    type="text"
                  />
                </div>
                <div>
                  <label className="block text-silver-400 text-sm mb-1">Invoice # (optional)</label>
                  <VoiceInput
                    value={data.invoice}
                    onChange={(val) => setData({ ...data, invoice: val })}
                    placeholder="e.g. 230206"
                    type="text"
                  />
                </div>
                <div>
                  <label className="block text-silver-400 text-sm mb-1">Date</label>
                  <input
                    type="date"
                    value={data.date}
                    onChange={(e) => setData({ ...data, date: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-charcoal-500 bg-charcoal-700
                               text-silver-100 focus:outline-none focus:ring-2 focus:ring-accent-500
                               focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(ocrResult ? 'ocr_review' : 'capture')}
              className="flex-1 py-3 rounded-lg border border-charcoal-500 text-silver-300
                         hover:bg-charcoal-700 transition-colors"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (data.customer && data.supplier && data.amount && data.description) {
                  setStep('code')
                }
              }}
              disabled={!data.customer || !data.supplier || !data.amount || !data.description}
              className={`flex-1 py-3 rounded-lg font-semibold transition-colors
                ${data.customer && data.supplier && data.amount && data.description
                  ? 'bg-accent-500 text-white hover:bg-accent-600'
                  : 'bg-charcoal-600 text-silver-500 cursor-not-allowed'
                }`}
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* STEP: Code */}
      {step === 'code' && (
        <>
          <h2 className="text-2xl font-bold text-silver-100">Select expense category</h2>
          <ExpenseCodeSelect
            value={data.code}
            onChange={(code) => setData({ ...data, code })}
            codes={codes}
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep('customer')}
              className="flex-1 py-3 rounded-lg border border-charcoal-500 text-silver-300
                         hover:bg-charcoal-700 transition-colors"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => data.code && setStep('payment')}
              disabled={!data.code}
              className={`flex-1 py-3 rounded-lg font-semibold transition-colors
                ${data.code
                  ? 'bg-accent-500 text-white hover:bg-accent-600'
                  : 'bg-charcoal-600 text-silver-500 cursor-not-allowed'
                }`}
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* STEP: Payment Method */}
      {step === 'payment' && (
        <>
          <h2 className="text-2xl font-bold text-silver-100">How was this paid?</h2>
          <div className="grid grid-cols-2 gap-3">
            {PAYMENT_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setData({ ...data, payment_method: opt.key })}
                className={`py-4 px-4 rounded-xl text-center font-medium transition-all
                  ${data.payment_method === opt.key
                    ? 'bg-accent-500/20 border-2 border-accent-500 text-accent-300'
                    : 'bg-charcoal-800 border-2 border-transparent text-silver-300 hover:bg-charcoal-700'
                  }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Test mode & auto-filled info */}
          <div className="bg-charcoal-800 rounded-xl p-4 space-y-2">
            <p className="text-silver-500 text-xs uppercase tracking-wider font-semibold">Summary</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-silver-500">Customer: </span>
                <span className="text-silver-300">{data.customer}</span>
              </div>
              <div>
                <span className="text-silver-500">Amount: </span>
                <span className="text-silver-300">R{Number(data.amount).toFixed(2)}</span>
              </div>
            </div>
            <div className="border-t border-charcoal-600 pt-2 mt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTest}
                  onChange={(e) => setIsTest(e.target.checked)}
                  className="w-4 h-4 rounded border-charcoal-500 bg-charcoal-700 accent-amber-500"
                />
                <span className={`text-sm font-medium ${isTest ? 'text-amber-400' : 'text-silver-500'}`}>
                  Test mode {isTest && '— won\u2019t save to Notion'}
                </span>
              </label>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep('code')}
              className="flex-1 py-3 rounded-lg border border-charcoal-500 text-silver-300
                         hover:bg-charcoal-700 transition-colors"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => data.payment_method && setStep('review')}
              disabled={!data.payment_method}
              className={`flex-1 py-3 rounded-lg font-semibold transition-colors
                ${data.payment_method
                  ? 'bg-accent-500 text-white hover:bg-accent-600'
                  : 'bg-charcoal-600 text-silver-500 cursor-not-allowed'
                }`}
            >
              Review
            </button>
          </div>
        </>
      )}

      {error && (
        <p className="text-center text-red-400 bg-red-400/10 rounded-lg py-2 px-4">{error}</p>
      )}
    </div>
  )
}
