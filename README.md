# Sukoon

Sukoon is a modern violet-themed music streaming web app built with React + Vite and Supabase.

## Features
- Spotify-style UI with violet theme, glass effects, and animations
- Music discovery/search (Jamendo + iTunes preview APIs)
- Global bottom player (play/pause/seek/next/prev/queue)
- Login/Signup with Supabase Auth
- Liked songs, playlists, recently played
- Demo mode fallback (localStorage) when Supabase is unavailable

## Tech Stack
- Frontend: React, Vite, React Router, Framer Motion
- Backend: Node.js, Express (API scaffold)
- Auth/DB: Supabase
- APIs: Jamendo, iTunes Search

## Project Structure
```text
sukoon/
  client/   # React frontend
  server/   # Express backend
```

## Setup
### 1. Install
```bash
cd client && npm install
cd ../server && npm install
```

### 2. Environment variables
Create `client/.env`:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_or_publishable_key
VITE_JAMENDO_CLIENT_ID=your_jamendo_client_id
VITE_LISTENNOTES_API_KEY=optional
```

Create `server/.env`:
```env
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
LISTEN_NOTES_API_KEY=optional
```

### 3. Run locally
```bash
cd server && npm run dev
cd client && npm run dev
```
Open `http://localhost:5173`.

## Supabase Tables (expected)
- `media_items`
- `liked_items`
- `playlists`
- `playlist_items`
- `recently_played`

## Deploy (Vercel)
- Root Directory: `client`
- Build Command: `npm run build`
- Output Directory: `dist`
- Add the `VITE_*` env vars in Vercel project settings

## Notes
- If Supabase DNS/auth is unavailable, use **Continue in demo mode** on login/signup.
- Do not commit `.env` files or secret keys.