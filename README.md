# SmartQuiz – AI-Powered Quiz Generator & Learning Platform

A full-stack MERN application that lets users upload educational documents or provide website URLs to automatically generate AI-powered multiple-choice quizzes using Google Gemini.

---

## ✨ Features

- **AI Quiz Generation** – Google Gemini 1.5 Flash generates up to 60 MCQs with explanations
- **Multiple Source Types** – PDF, DOCX, TXT file uploads and website URL scraping
- **Countdown Timer** – Per-quiz countdown (2 min × number of questions)
- **Answer Explanations** – Every question includes a detailed explanation
- **Learning Dashboard** – Stats, subject-wise progress, and recent activity
- **Quiz History** – Full attempt history with retry and delete options
- **Multi-language** – English, Tamil, or Both
- **JWT Authentication** – Secure register/login with persistent sessions

---

## 🏗️ Tech Stack

| Layer       | Technologies                                              |
|-------------|-----------------------------------------------------------|
| Frontend    | React + Vite, Tailwind CSS v4, React Router, Zustand, Axios, Lucide React |
| Backend     | Node.js, Express.js, MongoDB Atlas, Mongoose              |
| AI          | Google Gemini 1.5 Flash (`@google/generative-ai`)         |
| Extraction  | pdf-parse, mammoth, Cheerio                               |
| Auth        | JWT, bcryptjs                                             |

---

## 📁 Project Structure

```
SmartQuiz/
├── client/                   # React + Vite frontend
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── layouts/          # AppLayout (sidebar) & AuthLayout
│   │   ├── pages/            # All page components
│   │   ├── services/         # Axios API service layer
│   │   └── store/            # Zustand auth store
│   ├── .env                  # VITE_API_BASE_URL
│   └── vite.config.js
│
└── server/                   # Node.js + Express backend
    ├── config/               # MongoDB connection
    ├── controllers/          # Route handler logic
    ├── middleware/            # Auth, error handler, Multer
    ├── models/               # Mongoose schemas
    ├── routes/               # Express routers
    ├── services/             # AI + extraction services
    ├── uploads/              # Temp file storage
    ├── .env                  # Secrets
    └── server.js             # Entry point
```

---

## ⚙️ Environment Setup

### Server (`server/.env`)

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/smartquiz?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRE=7d
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

> Get your Gemini API key: https://aistudio.google.com/app/apikey

### Client (`client/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)
- Google Gemini API key

### Installation

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd SmartQuiz

# 2. Install server dependencies
cd server
npm install

# 3. Configure server environment
# Edit server/.env — fill in MONGO_URI, JWT_SECRET, GEMINI_API_KEY

# 4. Install client dependencies
cd ../client
npm install

# 5. Configure client environment
# Edit client/.env if deploying (keep default for local dev)
```

### Running Locally

Open **two terminals**:

```bash
# Terminal 1 – Backend
cd server
npm run dev
# → Server on http://localhost:5000

# Terminal 2 – Frontend
cd client
npm run dev
# → App on http://localhost:5173
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint                    | Description          |
|--------|-----------------------------|----------------------|
| POST   | `/api/auth/register`        | Register user        |
| POST   | `/api/auth/login`           | Login                |
| GET    | `/api/auth/profile`         | Get profile (auth)   |
| PUT    | `/api/auth/profile`         | Update name (auth)   |
| PUT    | `/api/auth/change-password` | Change password (auth)|

### Content Extraction
| Method | Endpoint           | Description                  |
|--------|--------------------|------------------------------|
| POST   | `/api/extract/file`| Upload PDF/DOCX/TXT          |
| POST   | `/api/extract/url` | Extract from website URL     |

### Quiz
| Method | Endpoint                       | Description               |
|--------|--------------------------------|---------------------------|
| POST   | `/api/quiz/generate`           | AI question generation    |
| POST   | `/api/quiz`                    | Save quiz                 |
| GET    | `/api/quiz`                    | List user's quizzes       |
| GET    | `/api/quiz/dashboard`          | Dashboard stats           |
| GET    | `/api/quiz/history`            | Attempt history           |
| GET    | `/api/quiz/:id`                | Get quiz (no answers)     |
| POST   | `/api/quiz/:id/submit`         | Submit + score            |
| GET    | `/api/quiz/attempt/:attemptId` | Get past result           |
| DELETE | `/api/quiz/:id`                | Delete quiz               |

---

## 🛡️ Security

- Correct answers are **never sent to the frontend** before submission
- SSRF protection blocks private IPs and non-HTTP URLs
- File uploads: 10 MB limit, PDF/DOCX/TXT only
- Helmet.js HTTP security headers
- JWT tokens stored in localStorage via Zustand persist

---

## 🌐 Deployment

### Backend – Render / Railway

1. Create a new web service pointing to `server/`
2. Set all environment variables from `server/.env`
3. Set build command: `npm install`
4. Set start command: `npm start`

### Frontend – Vercel

1. Import the `client/` folder
2. Set `VITE_API_BASE_URL=https://your-backend.render.com/api`
3. Build command: `npm run build`
4. Output dir: `dist`

### MongoDB Atlas

1. Create a free cluster at https://cloud.mongodb.com
2. Whitelist `0.0.0.0/0` for Render/Railway IPs
3. Copy the connection string into `MONGO_URI`

---

## 💡 Git Commit Guide

```bash
# After Module 1 (Setup)
git init && git add . && git commit -m "feat: initial project setup – Vite client + Express server"

# After Module 2-3 (Auth)
git add . && git commit -m "feat: JWT authentication – register, login, protected routes"

# After Module 4-5 (Extraction + AI)
git add . && git commit -m "feat: content extraction (PDF/DOCX/TXT/URL) + Gemini AI generation"

# After Module 6 (Quiz CRUD)
git add . && git commit -m "feat: quiz CRUD, submission scoring, dashboard stats API"

# After all pages
git add . && git commit -m "feat: all frontend pages – create quiz, attempt, result, dashboard, history, profile"
```

---

## 📄 License

MIT
