import { useState } from 'react'
import VoiceInput from './VoiceInput'
import ReviewStep from './ReviewStep'
import SuccessView from './SuccessView'
import { api } from '../api/client'

const STEPS = [
  { key: 'to', label: 'Where are you driving to?', placeholder: 'e.g. Montague Gardens', type: 'text' as const },
  { key: 'purpose', label: "What's the purpose of this trip?", placeholder: 'e.g. Stock collection', type: 'text' as const },
  { key: 'starting_mileage', label: "What's your starting mileage?", placeholder: 'e.g. 204525', type: 'number' as const },
  { key: 'ending_mileage', label: "What's your ending mileage?", placeholder: 'e.g. 204604', type: 'number' as const },
]

function getDefaultDate(): string {
  const now = new Date()
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`
}

const INITIAL_DATA = {
  to: '',
  purpose: '',
  starting_mileage: '',
  ending_mileage: '',
  from_location: 'Vredehoek',
  vehicle: 'Silver Subaru Forester',
  cost_per_km: '4.11',
  date: getDefaultDate(),
}

export default function TripForm() {
  const [step, setStep] = useState(0)
  const [data, setData] = useState(INITIAL_DATA)
  const [isTest, setIsTest] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ message: string; distance: number | null } | null>(null)

  const isReview = step === STEPS.length
  const currentStep = STEPS[step]
  const currentValue = currentStep ? data[currentStep.key as keyof typeof data] : ''

  const canAdvance = () => {
    if (!currentStep) return false
    const val = data[currentStep.key as keyof typeof data]
    if (!val) return false
    if (currentStep.type === 'number' && (isNaN(Number(val)) || Number(val) <= 0)) return false
    return true
  }

  const handleNext = () => {
    if (canAdvance()) {
      setStep(step + 1)
      setError(null)
    }
  }

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1)
      setError(null)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && canAdvance()) {
      handleNext()
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setError(null)

    try {
      const result = await api.submitTrip({
        to: data.to,
        purpose: data.purpose,
        starting_mileage: Number(data.starting_mileage),
        ending_mileage: Number(data.ending_mileage),
        from_location: data.from_location,
        vehicle: data.vehicle,
        cost_per_km: Number(data.cost_per_km),
        date: data.date,
        is_test: isTest,
      })
      setSuccess({ message: result.message, distance: result.distance_km })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save trip')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setData({ ...INITIAL_DATA, date: getDefaultDate() })
    setStep(0)
    setSuccess(null)
    setError(null)
  }

  if (success) {
    return <SuccessView message={success.message} distance={success.distance} onReset={handleReset} />
  }

  if (isReview) {
    return (
      <div>
        <ReviewStep data={data} onSubmit={handleSubmit} onBack={handleBack} isSubmitting={isSubmitting} isTest={isTest} />
        {error && (
          <p className="mt-4 text-center text-red-400 bg-red-400/10 rounded-lg py-2 px-4">{error}</p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-8" onKeyDown={handleKeyDown}>
      {/* Progress */}
      <div className="flex items-center gap-2">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i <= step ? 'bg-accent-500' : 'bg-charcoal-600'
            }`}
          />
        ))}
        <div className={`h-1.5 flex-1 rounded-full ${isReview ? 'bg-accent-500' : 'bg-charcoal-600'}`} />
      </div>

      {/* Step counter */}
      <div className="text-silver-400 text-sm">
        Step {step + 1} of {STEPS.length}
      </div>

      {/* Question */}
      <h2 className="text-2xl font-bold text-silver-100">{currentStep.label}</h2>

      {/* Voice input */}
      <VoiceInput
        value={currentValue}
        onChange={(val) => setData({ ...data, [currentStep.key]: val })}
        placeholder={currentStep.placeholder}
        type={currentStep.type}
        autoFocus
      />

      {/* Navigation */}
      <div className="flex gap-3">
        {step > 0 && (
          <button
            type="button"
            onClick={handleBack}
            className="flex-1 py-3 rounded-lg border border-charcoal-500 text-silver-300 hover:bg-charcoal-700
                       transition-colors"
          >
            Back
          </button>
        )}
        <button
          type="button"
          onClick={handleNext}
          disabled={!canAdvance()}
          className={`flex-1 py-3 rounded-lg font-semibold transition-colors
            ${canAdvance()
              ? 'bg-accent-500 text-white hover:bg-accent-600 active:scale-[0.98]'
              : 'bg-charcoal-600 text-silver-500 cursor-not-allowed'
            }`}
        >
          {step === STEPS.length - 1 ? 'Review' : 'Next'}
        </button>
      </div>

      {/* Defaults info */}
      <div className="bg-charcoal-800 rounded-xl p-4 space-y-2">
        <p className="text-silver-500 text-xs uppercase tracking-wider font-semibold">Auto-filled</p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-silver-500">Date: </span>
            <span className="text-silver-300">{data.date}</span>
          </div>
          <div>
            <span className="text-silver-500">From: </span>
            <span className="text-silver-300">{data.from_location}</span>
          </div>
          <div className="col-span-2">
            <span className="text-silver-500">Vehicle: </span>
            <span className="text-silver-300">{data.vehicle}</span>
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

      {error && (
        <p className="text-center text-red-400 bg-red-400/10 rounded-lg py-2 px-4">{error}</p>
      )}
    </div>
  )
}
