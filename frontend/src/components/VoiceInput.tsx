import { useState, useRef, useCallback, useEffect } from 'react'

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList
  resultIndex: number
}

interface SpeechRecognitionErrorEvent {
  error: string
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition
    webkitSpeechRecognition: new () => SpeechRecognition
  }
}

interface VoiceInputProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  type?: 'text' | 'number'
  autoFocus?: boolean
}

const getSpeechRecognition = (): (new () => SpeechRecognition) | null => {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

export default function VoiceInput({ value, onChange, placeholder, type = 'text', autoFocus }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false)
  const [isSupported] = useState(() => !!getSpeechRecognition())
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    setIsListening(false)
  }, [])

  const startListening = useCallback(() => {
    const SpeechRecognitionClass = getSpeechRecognition()
    if (!SpeechRecognitionClass) return

    const recognition = new SpeechRecognitionClass()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-ZA'

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript.trim()
      if (type === 'number') {
        const cleaned = transcript.replace(/[^\d.]/g, '')
        if (cleaned) onChange(cleaned)
      } else {
        onChange(transcript)
      }
    }

    recognition.onerror = () => {
      setIsListening(false)
      recognitionRef.current = null
    }

    recognition.onend = () => {
      setIsListening(false)
      recognitionRef.current = null
    }

    recognitionRef.current = recognition
    recognition.start()
    setIsListening(true)
  }, [onChange, type])

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }, [isListening, startListening, stopListening])

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort()
      }
    }
  }, [])

  return (
    <div className="flex items-center gap-3">
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="flex-1 px-4 py-3 rounded-lg border border-charcoal-500 bg-charcoal-700 text-silver-100 text-lg
                   placeholder-silver-400 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
      />
      {isSupported && (
        <button
          type="button"
          onClick={toggleListening}
          className={`flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200
            ${isListening
              ? 'bg-red-500 animate-pulse shadow-lg shadow-red-500/30'
              : 'bg-accent-500 hover:bg-accent-600 active:scale-95'
            }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-white">
            {isListening ? (
              <rect x="6" y="6" width="12" height="12" rx="2" />
            ) : (
              <path d="M12 1a4 4 0 0 0-4 4v7a4 4 0 0 0 8 0V5a4 4 0 0 0-4-4zm7 11a1 1 0 1 0-2 0 5 5 0 0 1-10 0 1 1 0 1 0-2 0 7 7 0 0 0 6 6.93V22h-3a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2h-3v-3.07A7 7 0 0 0 19 12z" />
            )}
          </svg>
        </button>
      )}
    </div>
  )
}
