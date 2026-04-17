# Nexus Platform - Full Stack Integration

This workspace contains the Nexus frontend with a newly added backend integration for authentication, meetings, documents, payments, and video signaling.

## Project Structure

- `src/` - React frontend
- `backend/` - Express + Mongoose backend

## Backend Features

- JWT authentication
- Role-based investor/entrepreneur user profiles
- Meeting scheduling APIs
- Document upload & signature APIs
- Stripe payment intent API (sandbox)
- WebRTC signaling server using Socket.IO
- In-memory MongoDB fallback for local development via `mongodb-memory-server`

## How to Run

### Backend

1. Open a terminal in `backend/`
2. Copy `backend/.env.example` to `backend/.env` and fill in your values
3. Install dependencies: `npm install`
4. Start the backend: `npm start`

### Frontend

1. Open a terminal in the root folder
2. Install dependencies: `npm install`
3. Start the app: `npm run dev`

### Local Setup Notes

- The frontend expects the backend API at `http://localhost:5000/api` by default.
- If you run the backend on a different port, set `VITE_API_BASE_URL` before starting the frontend.

### Deploying the Frontend to Vercel

1. Install Vercel locally with `npm install -g vercel` or use `npx vercel`
2. Run `npx vercel` from the project root
3. On Vercel, configure an environment variable named `VITE_API_BASE_URL` to point at your hosted backend URL
4. Note: this repo currently deploys the frontend as a static Vercel site; the backend should be hosted separately and the frontend should point at that backend URL

## Notes

- The backend currently uses an in-memory MongoDB when `MONGO_URI` is not configured.
- Add real secrets to `backend/.env` before deploying.
- `backend/uploads` and `.env` files are excluded from Git.
