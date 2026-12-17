# Netflix GPT

A Netflix-style movie browser with AI-powered search. Describe what you feel like watching, such as "funny movies about space", and the app recommends real movies for it, with posters, trailers and details.

- **Live demo:** https://YOUR-APP.vercel.app

> The backend runs on a free hosting plan that sleeps when idle, so the very first load after a quiet period can take a while (around half a minute or more) while the server wakes up.

## Features

- **Sign up and sign in** with Firebase Authentication (email and password), with readable error messages and protected pages.
- **Browse page** with an autoplaying, muted trailer in the hero banner and four scrollable rows: Now Playing, Popular, Top Rated and Upcoming.
- **Movie details modal** on every poster: trailer, backdrop, rating, runtime, genres, overview and cast. Closes with Escape, the close button or a click outside.
- **My List** (watchlist) saved per user in Firestore, with live updates across tabs and devices.
- **AI search:** type a description, mood or genre and get recommendations as rows of real movies, powered by Google Gemini and TMDB.
- **Responsive layout** for phones, tablets and desktops, with loading and error states.

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React, React Router, Tailwind CSS |
| State | Redux Toolkit |
| Auth and user data | Firebase Authentication, Cloud Firestore |
| Backend | Python 3.11, FastAPI, httpx, Pydantic |
| AI | Google Gemini (`google-genai`) |
| Movie data | TMDB API |
| Hosting | Vercel (frontend), Render (backend) |

## Architecture

```mermaid
flowchart LR
    U["React app (Vercel)"] -->|sign in| FB["Firebase Auth"]
    U -->|watchlist read and write| FS[("Firestore")]
    U -->|"Bearer ID token"| API["FastAPI (Render)"]
    API -->|movie data| TMDB["TMDB API"]
    API -->|recommendations| GEM["Gemini API"]
```

The browser never talks to TMDB or Gemini directly. It sends its Firebase ID token to the FastAPI backend, which verifies the token, applies rate limits, and calls TMDB and Gemini with keys that exist only on the server. The watchlist is the one exception: it is read and written straight to Firestore, protected by Firestore security rules.

### How the AI search works

1. The user types a description in the search bar.
2. The React app sends it to `POST /api/recommend` with the user's ID token.
3. The backend verifies the token, checks the per-user and global rate limits, and validates and cleans the text.
4. Gemini is asked for up to five movie titles and must answer as a JSON array of strings. If a model is busy or missing, the backend retries and falls back to the next configured model.
5. The reply is treated as untrusted: it is parsed, validated, de-duplicated and limited to short strings.
6. Each title is searched on TMDB in parallel, and movies without posters are dropped.
7. The app shows one row per recommended title.

### Prerequisites

- Node.js 18 or newer
- Python 3.11 or newer
- A [TMDB](https://www.themoviedb.org/) account and its **API Read Access Token**
- A [Google AI Studio](https://aistudio.google.com/) Gemini API key
- A [Firebase](https://console.firebase.google.com/) project

## Engineering notes

Decisions that shaped the project:

- **API keys live on a backend.** Variables prefixed `REACT_APP_` are compiled into the browser bundle, so a `.env` file alone does not hide a key. Moving TMDB and Gemini calls into FastAPI keeps both secrets server-side.
- **Server-side token verification without a stored secret.** The backend verifies Firebase ID tokens against Google's public certificates (cached), and takes the user id from the verified token only.
- **Layered defence against prompt injection.** Cleaned and length-limited input, instructions kept separate from user text, structured JSON output, strict validation of the model's reply, and a final step where each title is only used as a TMDB search term.
- **Rate limiting and abuse control.** A per-user sliding window for each minute and each day, a global cap on AI searches to protect the shared quota, and caches to avoid repeat upstream calls.
- **Resilience against an unreliable upstream.** The backend retries TMDB connection failures and limits concurrent requests; the frontend retries failed reads and handles 401, 429 and 503 responses with clear messages. Gemini calls fall back across a configurable list of models.
- **Real-time watchlist.** A Firestore listener keeps Redux in sync, so adding a movie updates the UI immediately and across tabs, and the security rules enforce per-user access.

## Disclaimer and credits

This is an educational project and is **not affiliated with, endorsed by, or connected to Netflix**. It only imitates the look of a streaming service for learning purposes.

Movie data and images are provided by [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.