# Business Tracker

A voice-prompted business tracker combining vehicle mileage logging, expense capture with receipt OCR, PDF invoice generation, and Excel export. Built with a wizard-style interface and Notion storage.

## Features

### Mileage Tracking
- **Voice input** — Uses the Web Speech API (Chrome/Edge) for hands-free data entry, set to South African English (`en-ZA`)
- **Step-by-step wizard** — Guided 4-step flow: destination, purpose, starting mileage, ending mileage
- **Review before saving** — Shows calculated distance and trip cost before submitting
- **Notion integration** — Saves directly to a Notion database with auto-filled defaults

### Expense Capture
- **Receipt OCR** — Scan receipts via phone/laptop camera; Claude Vision API auto-extracts supplier, amount, date, description
- **Manual entry** — Skip scanning and type details directly with voice input support
- **Expense codes** — Categorize expenses (fuel, maintenance, accommodation, etc.)
- **Payment methods** — Card, cheque, transfer, banking fee
- **Customer association** — Link expenses to specific customers/destinations

### Invoices & Export
- **PDF invoices** — Generate professional invoices combining mileage trips and expenses for a customer
- **Excel export** — Export expenses to .xlsx matching a custom spreadsheet template
- **Date filtering** — Filter by customer and date range

### General
- **Mobile-friendly** — Responsive dark-themed UI with large touch targets
- **Three-tab interface** — Mileage | Expenses | Invoices

## Default Values

| Field | Default |
|---|---|
| Date | Today's date |
| From | Vredehoek |
| Vehicle | Silver Subaru Forester |
| Cost per km | R4.11 |

## Expense Codes

| Code | Category |
|---|---|
| 5311 | Arabella (Consultancy) |
| 5320 | Stationary |
| 5601 | Honda Fuel |
| 5602 | Honda Maintenance |
| 5603 | Ford Fuel |
| 5604 | Ford Maintenance |
| 5605 | Suzuki Fuel |
| 5610 | Entertainment |
| 5620 | Accommodation |
| 5630 | Gifts |
| 5640 | Groceries & Food |
| 6201 | 28 Boegoe Maintenance |
| 6202 | Under Oaks Maintenance |
| 6301 | 28 Boegoe Rates and Taxes |
| 6401 | 28 Boegoe Insurance |

## Tech Stack

- **Frontend:** React 18 + TypeScript + Tailwind CSS + Vite
- **Backend:** FastAPI + Python
- **Database:** Notion API (trips + expenses databases)
- **OCR:** Anthropic Claude Vision API (claude-sonnet-4-20250514)
- **PDF:** fpdf2 (pure Python, no system dependencies)
- **Excel:** openpyxl
- **Voice:** Web Speech API (browser-native, no API keys needed)
- **Deployment:** Docker + Railway

## Setup

### Prerequisites

- Python 3.10+
- Node.js 18+
- A Notion integration token with access to your mileage and expenses databases
- An Anthropic API key (for receipt OCR)

### Notion Databases

**Trips database** — existing, with properties: Name (title), Date of trip (rich_text), From (select), To (rich_text), Destination/purpose of travel (rich_text), Vehicle (select), Starting mileage (number), ending mileage (number), cost per km (number)

**Expenses database** — create with properties: Name (title), date (date), invoice (rich_text), code (rich_text), supplier (rich_text), description (rich_text), amount (number), payment method (select), Customer (select), Receipt image URL (url), Reciept data JSON (rich_text)

### Environment Variables

```
NOTION_API_KEY=your_notion_integration_token
NOTION_DATABASE_ID=your_trips_database_id
NOTION_EXPENSES_DATABASE_ID=your_expenses_database_id
ANTHROPIC_API_KEY=your_anthropic_api_key
DEFAULT_COST_PER_KM=4.11
DEFAULT_FROM=Vredehoek
DEFAULT_VEHICLE=Silver Subaru Forester
RECEIPT_STORAGE_DIR=receipts
```

### Local Development

```bash
# Install backend dependencies
pip install -r requirements.txt

# Install and build frontend
cd frontend
npm install
npm run build
cd ..

# Run the server
uvicorn app.main:app --reload --port 8000
```

Open `http://localhost:8000` in your browser.

### Docker

```bash
docker build -t business-tracker .
docker run -p 8000:8000 --env-file .env business-tracker
```

## Architecture

```
app/
├── main.py                  # FastAPI app, serves static frontend
├── config.py                # Settings (Notion tokens, DB IDs, defaults)
├── routers/
│   ├── trips.py             # POST /api/trips
│   ├── expenses.py          # POST /api/expenses, /api/expenses/scan-receipt, /api/expenses/codes
│   └── invoices.py          # GET /api/invoices/generate, /api/invoices/export-excel, /api/invoices/customers
├── services/
│   ├── ocr.py               # Claude Vision API receipt OCR
│   ├── storage.py           # Receipt file storage
│   ├── invoice.py           # PDF invoice generation (fpdf2)
│   └── excel_export.py      # Excel export matching template (openpyxl)
└── integrations/
    └── notion.py            # Notion API client (trips + expenses)

frontend/
└── src/
    ├── App.tsx               # App shell with mode toggle
    ├── components/
    │   ├── TripForm.tsx      # 4-step mileage wizard
    │   ├── VoiceInput.tsx    # Mic button + Web Speech API
    │   ├── ReviewStep.tsx    # Pre-submit review (trips)
    │   ├── SuccessView.tsx   # Confirmation screen
    │   ├── ModeToggle.tsx    # Mileage | Expenses | Invoices tabs
    │   ├── ExpenseForm.tsx   # 6-step expense wizard
    │   ├── ReceiptCapture.tsx # Camera/file upload
    │   ├── OCRReview.tsx     # Review OCR-extracted fields
    │   ├── ExpenseCodeSelect.tsx # Searchable code picker
    │   ├── ExpenseReviewStep.tsx # Pre-submit review (expenses)
    │   └── InvoicePanel.tsx  # Invoice generation & Excel export
    ├── api/client.ts         # API client
    └── types/
        ├── trip.ts           # Trip TypeScript types
        └── expense.ts        # Expense TypeScript types
```

## API Endpoints

| Method | Path | Description |
|---|---|---|
| POST | /api/trips | Create a trip |
| POST | /api/expenses/scan-receipt | Upload receipt for OCR |
| POST | /api/expenses | Save an expense |
| GET | /api/expenses/codes | Get expense category codes |
| GET | /api/invoices/generate | Generate PDF invoice |
| GET | /api/invoices/export-excel | Export expenses as Excel |
| GET | /api/invoices/customers | List customer names |
