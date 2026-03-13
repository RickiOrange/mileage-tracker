import { useRef, useState } from 'react'

interface ReceiptCaptureProps {
  onCapture: (file: File) => void
  isProcessing: boolean
}

export default function ReceiptCapture({ onCapture, isProcessing }: ReceiptCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setSelectedFile(file)

    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleScan = () => {
    if (selectedFile) {
      onCapture(selectedFile)
    }
  }

  const handleRetake = () => {
    setPreview(null)
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-4">
      {!preview ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full aspect-[3/4] max-h-80 rounded-xl border-2 border-dashed border-charcoal-500
                     bg-charcoal-800 flex flex-col items-center justify-center gap-4
                     hover:border-accent-500 hover:bg-charcoal-700 transition-colors cursor-pointer"
        >
          <div className="w-16 h-16 rounded-full bg-accent-500/20 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                 className="w-8 h-8 text-accent-400">
              <path d="M12 9a3.75 3.75 0 100 7.5A3.75 3.75 0 0012 9z" />
              <path fillRule="evenodd"
                    d="M9.344 3.071a49.52 49.52 0 015.312 0c.967.052 1.83.585 2.332 1.39l.821 1.317c.24.383.645.643 1.11.71.386.054.77.113 1.152.177 1.432.239 2.429 1.493 2.429 2.909V18a3 3 0 01-3 3H4.5a3 3 0 01-3-3V9.574c0-1.416.997-2.67 2.429-2.909.382-.064.766-.123 1.151-.178a1.56 1.56 0 001.11-.71l.822-1.315a2.942 2.942 0 012.332-1.39zM6.75 12.75a5.25 5.25 0 1110.5 0 5.25 5.25 0 01-10.5 0z"
                    clipRule="evenodd" />
            </svg>
          </div>
          <div className="text-center">
            <p className="text-silver-200 font-medium">Take Photo of Receipt</p>
            <p className="text-silver-500 text-sm mt-1">Tap to open camera or select file</p>
          </div>
        </button>
      ) : (
        <div className="space-y-3">
          <div className="relative rounded-xl overflow-hidden bg-charcoal-800">
            <img src={preview} alt="Receipt preview" className="w-full max-h-80 object-contain" />
            {isProcessing && (
              <div className="absolute inset-0 bg-charcoal-900/70 flex items-center justify-center">
                <div className="text-center space-y-3">
                  <svg className="animate-spin h-8 w-8 text-accent-400 mx-auto" xmlns="http://www.w3.org/2000/svg"
                       fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10"
                            stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <p className="text-silver-200 text-sm font-medium">Scanning receipt...</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleRetake}
              disabled={isProcessing}
              className="flex-1 py-3 rounded-lg border border-charcoal-500 text-silver-300
                         hover:bg-charcoal-700 transition-colors disabled:opacity-50"
            >
              Retake
            </button>
            <button
              type="button"
              onClick={handleScan}
              disabled={isProcessing}
              className="flex-1 py-3 rounded-lg bg-accent-500 text-white font-semibold
                         hover:bg-accent-600 transition-colors disabled:opacity-50
                         flex items-center justify-center gap-2"
            >
              {isProcessing ? 'Scanning...' : 'Scan Receipt'}
            </button>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
