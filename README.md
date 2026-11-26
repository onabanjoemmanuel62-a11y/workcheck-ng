# WorkCheck NG

100% anonymous Nigerian workplace review platform, red-flag checker, and social feed. No accounts, no logins, no emails, and zero IP storage.

## Live Links
- **Frontend:** https://workcheck-ng-72qi.vercel.app
- **Backend API:** https://workcheck-ng.vercel.app/api/health

## Tech Stack
- **Frontend:** React (Vite) + Tailwind CSS + React Router + Recharts + Lucide React → Vercel
- **Backend:** Node.js + Express + Firebase Admin (Cloud Firestore) → Vercel Serverless
- **Anti-Spam & Safety:** `express-rate-limit` (in-memory, zero IP logging), hidden `website` honeypot field, and 5-report auto-hide for reviews and comments.

## API Routes
- `GET /api/health` — API health check
- `GET /api/reviews/feed` — Global X/FB-style feed of latest anonymous posts
- `GET /api/companies?search=` — Recently reviewed companies & search
- `GET /api/companies/:slug` — Company profile, Red Flag Scorecard & posts
- `POST /api/reviews` — Submit anonymous review (auto-creates company if new)
- `POST /api/reviews/:id/upvote` — Anonymous "Same Experience" upvote
- `POST /api/reviews/:id/report` — Report review (auto-hides at 5 reports)
- `GET /api/comments/:reviewId` — Load anonymous comment thread
- `POST /api/comments/:reviewId` — Post anonymous reply (`Anon #XXXX`)
- `POST /api/comments/:id/report` — Report comment (auto-hides at 5 reports)

## Build Progress
- [x] Project folder structure (`client/` & `server/`)
- [x] Firebase Firestore database & Service Account setup
- [x] Express backend running on `http://localhost:5000`
- [x] React + Tailwind CSS + React Router + Recharts setup on `http://localhost:5173`
- [x] Submit Anonymous Review Page (`/submit`) with honeypot & validation
- [x] Company Profile Page (`/company/:slug`) with Red Flag Summary Charts, NGN Salary Bar Chart, WhatsApp/X Share button, and anonymous comments
- [x] Home Page (`/`) upgraded to 2-column X/FB-style live anonymous feed + searchable company directory
- [x] Anonymous "Same Experience" upvote reactions on posts
- [x] Feed Filters (Location dropdown & Red/Green Flag pills)
- [x] Vercel Serverless deployment config (`server/vercel.json`, `client/vercel.json`, `.gitignore`)
- [x] Live on Vercel (Frontend + Backend)