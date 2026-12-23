# FSD-project-sem3--StudySphere# StudySphere

StudySphere is a MERN stack personal study dashboard for managing tasks. It uses JWT authentication, MongoDB Atlas persistence, and a responsive React/Vite interface.

## Features

- User registration and login
- BCrypt password hashing
- JWT authentication with persistent browser sessions
- Logout and expired-session handling
- Create, view, complete, update, and delete tasks
- Tasks isolated by authenticated user
- Dynamic dashboard task statistics and progress
- Responsive dashboard based on the existing StudySphere design
- Configurable frontend/backend URLs for local and hosted environments

## Tech Stack

- Frontend: React, Vite
- Backend: Node.js, Express
- Database: MongoDB Atlas, Mongoose
- Authentication: JWT, bcryptjs

## Project Structure

```text
StudySphere/
├── backend/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   ├── vercel.json
│   └── .env.example
└── render.yaml
```

## Local Setup

### Prerequisites

- Node.js 18 or newer
- npm
- A MongoDB Atlas cluster

### Backend

```powershell
cd backend
copy .env.example .env
npm install
npm start
```

Set `MONGO_URI` to your MongoDB Atlas connection string and `JWT_SECRET` to a long random value in `backend/.env`. Set `CLIENT_URL=http://localhost:5173`.

### Frontend

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL=http://localhost:5000` in `frontend/.env` for local development. Open the Vite URL printed by the terminal.

## MongoDB Atlas

Create a database user and allow network access for the environments that will run the backend. Copy the Atlas connection string into `MONGO_URI`. Do not commit this value or any `.env` file.

## Render Deployment (Backend)

1. Push the project to GitHub.
2. In Render, create a Blueprint from the repository (or create a Web Service for `backend`).
3. Set the service root directory to `backend`, build command `npm install`, and start command `npm start`.
4. Add `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` as environment variables.
5. Set `CLIENT_URL` to the deployed Vercel frontend URL. Multiple origins may be comma-separated.

The repository also includes `render.yaml` for Blueprint deployment.

## Vercel Deployment (Frontend)

1. Import the repository into Vercel and set the project root directory to `frontend`.
2. Set the build command to `npm run build` and output directory to `dist`.
3. Add `VITE_API_URL` with the deployed Render API base URL.
4. Redeploy after changing environment variables.

The included `vercel.json` configures SPA routing.

## Security and Repository Notes

- Never commit `.env`, MongoDB credentials, or JWT secrets.
- Use separate, strong `JWT_SECRET` values for development and production.
- The browser stores the JWT for persistent login; logout removes it locally.
- Keep MongoDB Atlas network access restricted to required origins where possible.
