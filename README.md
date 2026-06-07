<div align="center">
  <h1>OpenPrint</h1>
  <p><strong>Personal Digital Footprint & Exposure Analysis Platform</strong></p>
  <p>Discover what personal data of yours is publicly exposed across breaches, social platforms, GitHub, and the web.</p>
</div>

---

## Features

- **Multi-source OSINT aggregation** — Combines data from BreachDirectory, LeakCheck, SerpAPI, GitHub, Hunter.io, holehe, Sherlock, and theHarvester.
- **Categorized & severity-tagged results** — Clear findings grouped by type (breaches, social profiles, public mentions, etc.).
- **Practical remediation steps** — Clear, concrete actions to reduce exposure.
- **Resilient architecture** — Partial results are returned even if some sources fail or time out.
- **Privacy-first design** — No user data is stored on the backend.

---

## Tech Stack

**Frontend**
- React 19 + TypeScript + Vite
- Tailwind CSS + Framer Motion
- Lucide React icons

**Backend**
- Node.js + Express + TypeScript
- Uses REST APIs and optional local Python CLI tools (via subprocess)

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- Python 3 + pip (for `holehe`, `sherlock`, `theHarvester`)
- Git

### 1. Clone & Install

```bash
git clone https://github.com/TheOneAndOnlyB/openprint.git
cd openprint
npm install
```

### 2. Configure Environment Variables

Copy the example file and add your keys:

```bash
cp .env.example .env
```

Edit `.env` and fill in the required keys:

| Variable         | Required For                  | Source |
|------------------|-------------------------------|--------|
| `RAPIDAPI_KEY`   | Breach data                   | RapidAPI |
| `SERP_API_KEY`   | Web search & indexed results  | SerpAPI |
| `GITHUB_TOKEN`   | GitHub commit/user search     | GitHub |
| `HUNTER_API_KEY` | Email verification            | Hunter.io |

> `holehe`, `Sherlock`, and `theHarvester` do **not** require API keys.

### 3. Install Python OSINT Tools (Optional but Recommended)

```bash
pip install holehe sherlock-project theHarvester
```

### 4. Run the Application

**Development mode (recommended):**

```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run dev
```

Then open **http://localhost:3000**

**Production / Single process:**

```bash
npm run build
npm start
```

The server will serve both the API and the built frontend.

---

## Available Scripts

| Script            | Description                          |
|-------------------|--------------------------------------|
| `npm run dev`     | Start frontend (Vite)                |
| `npm run server`  | Start backend API server             |
| `npm run build`   | Build frontend for production        |
| `npm run preview` | Preview production build             |
| `npm run lint`    | Type-check the project               |
| `npm run clean`   | Remove `dist` folder                 |

---

## Project Structure

```
openprint/
├── server/
│   ├── index.ts              # Express server + orchestration
│   └── routes/               # One file per data source
│       ├── breaches.ts
│       ├── github.ts
│       ├── harvester.ts
│       ├── holehe.ts
│       ├── hunter.ts
│       ├── search.ts
│       └── sherlock.ts
├── src/                      # React frontend
│   ├── App.tsx
│   ├── hooks/useFootprintScan.ts
│   └── ...
├── .github/workflows/        # CI + GitHub Pages deploy
├── docs/                     # Project documentation & papers
└── ...
```

---

## Deployment

### Recommended Architecture

- **Frontend** → GitHub Pages (or Vercel/Netlify)
- **Backend** → Render, Railway, Fly.io, or any Node.js host

Set the `VITE_API_BASE_URL` environment variable (in your frontend hosting platform) to point to your deployed backend URL.

### Quick Deploy Notes

1. Push to GitHub.
2. Enable GitHub Pages with **GitHub Actions** source.
3. Deploy the backend separately and set all environment variables.
4. Update `VITE_API_BASE_URL` in the frontend hosting settings.

---

## Security Notes

- Never commit real API keys.
- The project uses input validation and hard timeouts on subprocess tools.
- Basic rate limiting is applied to all `/api/*` routes.
- The backend does **not** store any user queries or results.

---

## License

This project was developed as a Bachelor's thesis project at Caucasus University.

---

## Acknowledgments

Built with publicly available APIs and open-source OSINT tools. Respect the terms of service of all integrated services.
