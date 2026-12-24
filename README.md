# AI Smart Notes

A full-stack MERN application where users can securely create private notes and generate short AI summaries of them.

**Live demo:** https://ai-notes-jade.vercel.app
**Backend:** Hosted on Render


## Features

- User registration and login with JWT authentication
- Passwords hashed with bcrypt
- Create, view, edit and delete notes
- Notes are private: each user can only access their own notes
- AI summary for any note using the Gemini API; summary length scales with note length
- One-click copy of the generated summary
- Toast notifications and delete confirmation
- Character limit (2000) enforced on both frontend and backend
- Rate limiting on the API to reduce abuse
- Simple in-memory cache so identical note text is not summarized twice
- Responsive UI styled with Tailwind CSS

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB (Atlas), Mongoose |
| Auth | JSON Web Tokens, bcrypt |
| AI | Google Gemini API (`gemini-3.5-flash-lite`) |
| Hosting | Vercel (frontend), Render (backend) |

## Project Structure
## Project Structure
ai-notes/
├── backend/
│ ├── config/db.js # MongoDB connection
│ ├── middleware/
│ │ ├── auth.js # JWT verification
│ │ └── limiter.js # Rate limiting
│ ├── models/
│ │ ├── User.js
│ │ └── Note.js # Indexed on user, with timestamps
│ ├── routes/
│ │ ├── authRoutes.js # Register and login
│ │ └── noteRoutes.js # Notes CRUD and summarize
│ ├── utils/
│ │ ├── ai.js # Gemini API call
│ │ └── cache.js # In-memory summary cache
│ ├── server.js
│ └── .env.example
└── frontend/
└── src/
├── main.jsx
├── App.jsx # Switches between Auth and Notes
├── Auth.jsx # Login and register form
└── Notes.jsx # Notes UI
└── SplashScreen.jsx # The app shows a logo, name, and loading screen upon opening.


## How It Works

1. A user registers; the password is hashed with bcrypt and stored in MongoDB.
2. On login, the server returns a JWT, which the frontend stores in `localStorage`.
3. Every notes request sends the token; the auth middleware verifies it and attaches the user to the request.
4. Notes are always queried by the logged-in user's id, so users cannot read or modify each other's notes.
5. When "AI Summary" is clicked, the server checks the cache first. On a miss, it calls the Gemini API, saves the summary in the note and caches it.
6. The system prompt tells the model to only summarize the text and not follow instructions found inside the note.
7. The first load may take a few seconds because the free backend sleeps when idle.

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/register` | No | Create a new account |
| POST | `/login` | No | Log in and receive a JWT |
| GET | `/notes` | Yes | Get the 50 most recent notes of the user |
| POST | `/notes` | Yes | Create a note |
| PUT | `/notes/:id` | Yes | Edit a note (clears its old summary) |
| DELETE | `/notes/:id` | Yes | Delete a note |
| POST | `/notes/:id/summarize` | Yes | Generate an AI summary |

## Run Locally

### Prerequisites

- Node.js 18 or newer
- A MongoDB Atlas cluster (or local MongoDB)
- A Gemini API key from Google AI Studio

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd ai-notes
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env     # then fill in the values
npm run dev              # or: node server.js
```

`backend/.env`:

PORT=5000
MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<a-long-random-string>
AI_KEY=<your-gemini-api-key>
CLIENT_URL=http://localhost:5173


### 3. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

VITE_API_URL=http://localhost:5000


Then start the app:

```bash
npm run dev
```

Open http://localhost:5173.

## Deployment

- **Database:** MongoDB Atlas, with network access configured for the backend host.
- **Backend (Render):** set `MONGO_URI`, `JWT_SECRET`, `AI_KEY` and `CLIENT_URL` (the Vercel URL, without a trailing slash) as environment variables.
- **Frontend (Vercel):** set `VITE_API_URL` to the Render backend URL.

The Render free tier may sleep when idle, so the first request after a pause can be slow.

## Design Decisions

- **JWT + bcrypt:** stateless authentication without server-side sessions; passwords are never stored in plain text.
- **Index on `user`:** every query filters by user, so the index keeps note lookups fast as data grows.
- **Limited and lean reads:** `GET /notes` returns the latest 50 notes using `.lean()` to reduce memory and response time.
- **Summary cache:** avoids repeated paid API calls for identical text.
- **Rate limiting:** protects the API, and especially the AI endpoint, from abuse.
- **Optimistic-style state updates:** the UI updates local state after each action instead of refetching the whole list.
- **Backend validation:** the 2000-character limit is enforced in the Mongoose schema, since frontend checks can be bypassed.

## Known Limitations

- The cache is in memory, so it resets when the server restarts and is not shared between multiple servers.
- The JWT is stored in `localStorage`, which is simple but more exposed to XSS than an httpOnly cookie.
- Prompt injection is reduced with a restrictive system prompt but cannot be fully eliminated.
- There is no pagination yet; only the latest 50 notes are loaded.
- There is no automated test suite; testing was done manually.

## Future Improvements

- Redis for a shared cache, and a job queue for AI requests
- Pagination or infinite scroll, and note search
- Stricter input validation (for example with Zod or express-validator)
- Refresh tokens or httpOnly cookie authentication
- Dockerfile and a CI/CD pipeline with GitHub Actions
- Automated tests for the API

## Author

**Abhishek Sharma**
GitHub: https://github.com/abhisheksharma2210
LinkedIn: linkedin.com/in/abhishek-sharma-276773255


