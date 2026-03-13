interface SuccessViewProps {
  message: string
  distance: number | null
  amount?: number | null
  title?: string
  buttonText?: string
  onReset: () => void
}

export default function SuccessView({
  message,
  distance,
  amount,
  title = 'Trip Logged',
  buttonText = 'Log Another Trip',
  onReset,
}: SuccessViewProps) {
  return (
    <div className="text-center space-y-6 py-8">
      <div className="w-20 h-20 mx-auto rounded-full bg-green-500/20 flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-green-400">
          <path fillRule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clipRule="evenodd" />
        </svg>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-silver-100">{title}</h2>
        <p className="text-silver-400 mt-2">{message}</p>
        {distance !== null && distance !== undefined && (
          <p className="text-accent-300 text-3xl font-bold mt-4">{distance} km</p>
        )}
        {amount !== null && amount !== undefined && (
          <p className="text-accent-300 text-3xl font-bold mt-4">R{amount.toFixed(2)}</p>
        )}
      </div>

      <button
        onClick={onReset}
        className="px-8 py-3 rounded-lg bg-accent-500 text-white font-semibold hover:bg-accent-600
                   transition-colors active:scale-95"
      >
        {buttonText}
      </button>
    </div>
  )
}
