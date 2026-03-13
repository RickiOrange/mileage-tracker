import { useState, useEffect } from 'react'
import { api } from '../api/client'

export default function InvoicePanel() {
  const [customers, setCustomers] = useState<string[]>([])
  const [customer, setCustomer] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getCustomers()
      .then((res) => setCustomers(res.customers))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleGenerateInvoice = () => {
    if (!customer) return
    const url = api.getInvoiceUrl(customer, startDate || undefined, endDate || undefined)
    window.open(url, '_blank')
  }

  const handleExportExcel = () => {
    const url = api.getExcelExportUrl(startDate || undefined, endDate || undefined)
    window.open(url, '_blank')
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-silver-100">Invoices & Export</h2>
        <p className="text-silver-400 mt-1">Generate invoices or export expense data</p>
      </div>

      {/* Customer selection */}
      <div>
        <label className="block text-silver-400 text-sm mb-2">Customer</label>
        {loading ? (
          <div className="py-3 text-center text-silver-500 text-sm">Loading customers...</div>
        ) : customers.length > 0 ? (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {customers.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCustomer(c)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                    ${customer === c
                      ? 'bg-accent-500 text-white'
                      : 'bg-charcoal-800 text-silver-300 hover:bg-charcoal-700'
                    }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              placeholder="Or type a customer name..."
              className="w-full px-4 py-2.5 rounded-lg border border-charcoal-500 bg-charcoal-700
                         text-silver-100 placeholder-silver-400 text-sm
                         focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
            />
          </div>
        ) : (
          <input
            type="text"
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            placeholder="Enter customer name..."
            className="w-full px-4 py-3 rounded-lg border border-charcoal-500 bg-charcoal-700
                       text-silver-100 placeholder-silver-400
                       focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
          />
        )}
      </div>

      {/* Date range */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-silver-400 text-sm mb-2">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-charcoal-500 bg-charcoal-700
                       text-silver-100 focus:outline-none focus:ring-2 focus:ring-accent-500
                       focus:border-transparent text-sm"
          />
        </div>
        <div>
          <label className="block text-silver-400 text-sm mb-2">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-charcoal-500 bg-charcoal-700
                       text-silver-100 focus:outline-none focus:ring-2 focus:ring-accent-500
                       focus:border-transparent text-sm"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={handleGenerateInvoice}
          disabled={!customer}
          className={`w-full py-3.5 rounded-lg font-semibold transition-colors
                     flex items-center justify-center gap-2
            ${customer
              ? 'bg-accent-500 text-white hover:bg-accent-600'
              : 'bg-charcoal-600 text-silver-500 cursor-not-allowed'
            }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
            <path fillRule="evenodd"
                  d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0016.5 9h-1.875a1.875 1.875 0 01-1.875-1.875V5.25A3.75 3.75 0 009 1.5H5.625zM7.5 15a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5A.75.75 0 017.5 15zm.75 2.25a.75.75 0 000 1.5H12a.75.75 0 000-1.5H8.25z"
                  clipRule="evenodd" />
            <path d="M12.971 1.816A5.23 5.23 0 0114.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 013.434 1.279 9.768 9.768 0 00-6.963-6.963z" />
          </svg>
          Generate PDF Invoice
        </button>

        <button
          type="button"
          onClick={handleExportExcel}
          className="w-full py-3.5 rounded-lg font-semibold border border-charcoal-500
                     text-silver-200 hover:bg-charcoal-700 transition-colors
                     flex items-center justify-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
            <path fillRule="evenodd"
                  d="M11.47 2.47a.75.75 0 011.06 0l4.5 4.5a.75.75 0 01-1.06 1.06l-3.22-3.22V16.5a.75.75 0 01-1.5 0V4.81L8.03 8.03a.75.75 0 01-1.06-1.06l4.5-4.5zM3 15.75a.75.75 0 01.75.75v2.25a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5V16.5a.75.75 0 011.5 0v2.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V16.5a.75.75 0 01.75-.75z"
                  clipRule="evenodd" />
          </svg>
          Export Expenses to Excel
        </button>
      </div>

      {/* Info */}
      <div className="bg-charcoal-800 rounded-xl p-4">
        <p className="text-silver-500 text-xs uppercase tracking-wider font-semibold mb-2">About</p>
        <ul className="text-silver-400 text-sm space-y-1">
          <li>PDF invoices include both mileage trips and expenses for the selected customer.</li>
          <li>Excel export includes all expenses matching your spreadsheet template format.</li>
          <li>Date range filters are optional — leave blank for all records.</li>
        </ul>
      </div>
    </div>
  )
}
