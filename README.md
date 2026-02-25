# Mileage Tracker

A voice-prompted vehicle mileage tracker that saves trip data directly to a Notion database. Built with a wizard-style interface that guides users through each field using voice or text input.

## Features

- **Voice input** — Uses the Web Speech API (Chrome/Edge) for hands-free data entry, set to South African English (`en-ZA`)
- **Step-by-step wizard** — Guided 4-step flow: destination, purpose, starting mileage, ending mileage
- **Review before saving** — Shows calculated distance and trip cost before submitting
- **Notion integration** — Saves directly to a Notion database with auto-filled defaults
- **Mobile-friendly** — Responsive dark-themed UI with large touch targets

## Default Values

| Field | Default |
|---|---|
| Date | Today's date |
| From | Vredehoek |
| Vehicle | Silver Subaru Forester |
| Cost per km | R4.11 |

## Tech Stack

- **Frontend:** React 18 + TypeScript + Tailwind CSS + Vite
- **Backend:** FastAPI + Python
- **Database:** Notion API
- **Voice:** Web Speech API (browser-native, no API keys needed)
- **Deployment:** Docker + Railway

## Setup

### Prerequisites

- Python 3.10+
- Node.js 18+
- A Notion integration token with access to your mileage database

### Environment Variables

```
NOTION_API_KEY=your_notion_integration_token
NOTION_DATABASE_ID=your_notion_database_id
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
docker build -t mileage-tracker .
docker run -p 8000:8000 --env-file .env mileage-tracker
```

## Architecture

```
app/
├── main.py              # FastAPI app, serves static frontend
├── config.py            # Settings (Notion token, DB IDs, defaults)
├── routers/
│   └── trips.py         # POST /api/trips endpoint
└── integrations/
    └── notion.py        # Notion API client

frontend/
└── src/
    ├── App.tsx           # App shell
    ├── components/
    │   ├── TripForm.tsx  # 4-step wizard
    │   ├── VoiceInput.tsx # Mic button + Web Speech API
    │   ├── ReviewStep.tsx # Pre-submit review
    │   └── SuccessView.tsx # Confirmation screen
    ├── api/client.ts     # API client
    └── types/trip.ts     # TypeScript types
```
