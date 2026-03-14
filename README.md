# MMU Tracking System (Offline-First + Multilingual)

Lightweight MERN stack system for rural Mobile Medical Unit tracking with offline queue sync and Indian language support.

## Stack

- Frontend: React (Vite), TailwindCSS, React Router, Axios, Leaflet, react-i18next
- Backend: Node.js, Express, JWT, bcrypt
- Database: MongoDB Atlas
- Offline cache: IndexedDB queue

## Features Implemented

- JWT auth with role-aware backend middleware
- Core APIs: auth, units, visits, patients, inventory
- Offline-first submit logic for visits, patients, and inventory
- Background sync engine every 30 seconds
- Manual sync trigger
- Multilingual UI support: English, Hindi, Telugu, Tamil, Bengali, Marathi
- Lazy-loaded map screen for lower initial bundle impact
- Lightweight responsive UI suitable for low-end Android devices

## Project Structure

- backend/
- frontend/

## Run Backend

1. cd backend
2. npm install
3. Copy .env.example to .env and fill values
4. npm run dev

## Run Frontend

1. cd frontend
2. npm install
3. Add VITE_API_URL in .env if needed (example: http://localhost:5000/api)
4. npm run dev

## Notes

- Queue actions use IndexedDB store named sync_queue.
- Sync action mapping exists in frontend/src/services/syncService.js.
- For production-grade offline support, add a service worker and conflict resolution strategy.
