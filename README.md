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






