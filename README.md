# Azentrix Task Board

![Build Passing](https://img.shields.io/badge/build-passing-brightgreen?style=flat-square)
![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)
![React](https://img.shields.io/badge/React-19.0-61DAFB?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.x-010101?style=flat-square&logo=socketdotio)
![Deployed on Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?style=flat-square&logo=vercel)
![Deployed on Render](https://img.shields.io/badge/Backend-Render-46E3B7?style=flat-square&logo=render)

> **A full-stack, real-time Kanban task management system** — built for teams, inspired by Trello.

---

## 📖 Overview

**Azentrix Task Board** is a production-ready, multi-user task management application that brings the simplicity of Trello's Kanban interface to your own infrastructure. Users can sign up, create boards, and manage tasks across `To Do`, `In Progress`, `In Review`, and `Done` columns — all in real time. Powered by React 19, Express.js, MongoDB Atlas, and Socket.IO, the app delivers a seamless collaborative experience with role-based access control, drag-and-drop reordering, full-text search, and a polished dark/light mode UI. Whether you're a solo developer tracking your sprints or a small team coordinating delivery, Azentrix Task Board gives you everything you need out of the box.

---

## ✨ Features

- 🔐 **JWT Authentication** — Secure signup & login with hashed passwords (bcrypt)
- 👥 **Role-Based Access Control** — Admin and Member roles with permission guards
- 📋 **Kanban Board** — Four-column drag-and-drop board (To Do → In Progress → In Review → Done)
- 🖱️ **Drag & Drop** — Smooth card reordering via `@dnd-kit/sortable`
- ⚡ **Real-Time Collaboration** — Live updates via Socket.IO — no page refresh needed
- 🌙 **Dark / Light Mode** — Persistent theme toggle saved to localStorage
- 🔎 **Full-Text Search** — Instant client-side task search by title, assignee, or label
- 🏷️ **Labels & Priorities** — Color-coded labels and priority badges (Low / Medium / High / Urgent)
- 📅 **Due Dates** — Date picker with overdue highlighting
- 👤 **Avatar Initials** — Auto-generated color avatars for all users
- 📜 **Activity Log** — Per-task activity timeline (created, moved, edited, commented)
- 💬 **Task Comments** — Inline commenting per task card
- 📄 **Pagination** — Server-side pagination on task lists and activity logs
- 🔔 **Toast Notifications** — Non-blocking success/error feedback via `react-hot-toast`
- 📱 **Responsive Design** — Mobile-friendly layout with Tailwind CSS

---

## 🖼️ Screenshots

> 📸 _Screenshots will be added here after deployment. Suggested screenshots:_
>
> | Screen | Description |
> |--------|-------------|
> | Login Page | Auth form with dark mode |
> | Kanban Board | All four columns with cards |
> | Task Modal | Full task detail view |
> | Activity Log | Timeline of task changes |
> | Mobile View | Responsive single-column view |
>
> _To add screenshots: place images in `/docs/screenshots/` and update paths below._

```
![Login](./docs/screenshots/login.png)
![Board](./docs/screenshots/board.png)
![Task Modal](./docs/screenshots/task-modal.png)
```

---

## 🎬 Loom Demo

> 🎥 _A Loom walkthrough will be recorded after deployment._
>
> [![Watch Demo](https://img.shields.io/badge/Watch-Loom%20Demo-FF5E5B?style=for-the-badge&logo=loom)](https://www.loom.com/share/YOUR_LOOM_ID_HERE)

---

## 🌐 Live Demo

| Service | URL |
|---------|-----|
| 🖥️ Frontend (Vercel) | [https://azentrix-task-board.vercel.app](https://azentrix-task-board.vercel.app) _(update after deploy)_ |
| ⚙️ Backend API (Render) | [https://azentrix-trello-backend.onrender.com](https://azentrix-trello-backend.onrender.com) _(update after deploy)_ |

> **Demo Credentials:**
> - Email: `demo@azentrix.com`
> - Password: `Demo@1234`

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite 5, Tailwind CSS 3, React Router v6, Zustand, @dnd-kit/sortable, Axios, react-hot-toast |
| **Backend** | Node.js 18+, Express.js 4, JWT (jsonwebtoken), bcryptjs, express-validator, express-rate-limit |
| **Database** | MongoDB Atlas, Mongoose 8 |
| **Real-time** | Socket.IO 4 (server + client) |
| **Auth** | JWT (Bearer tokens), HTTP-only cookie option |
| **Testing** | Jest, Supertest (backend), Vitest, React Testing Library (frontend) |
| **Deployment** | Vercel (frontend), Render (backend), MongoDB Atlas (database) |
| **Code Quality** | ESLint, Prettier |

---

## 📁 Folder Structure

```
azentrix-fullstack-task2/
├── .env.example               # Root env template (copy → .env)
├── .gitignore                 # Gitignore for Node + React + Vite
├── vercel.json                # Vercel deployment config (frontend)
├── render.yaml                # Render deployment config (backend)
├── README.md                  # This file
│
├── backend/                   # Express.js API server
│   ├── .eslintrc.cjs          # ESLint config for backend
│   ├── .env.example           # Backend-specific env template
│   ├── package.json
│   ├── server.js              # Entry point — Express + Socket.IO
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── authMiddleware.js  # JWT verification
│   │   ├── roleMiddleware.js  # Role-based access guards
│   │   └── errorMiddleware.js # Global error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Task.js
│   │   └── Activity.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   └── taskRoutes.js
│   ├── sockets/
│   │   └── taskSocket.js      # Socket.IO event handlers
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── paginate.js
│   └── tests/
│       ├── auth.test.js
│       └── tasks.test.js
│
└── frontend/                  # React + Vite SPA
    ├── .eslintrc.cjs          # ESLint config for frontend
    ├── .env.example           # Frontend-specific env template
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api/
        │   ├── axiosInstance.js
        │   ├── authApi.js
        │   ├── taskApi.js
        │   └── userApi.js
        ├── components/
        │   ├── auth/
        │   │   ├── LoginForm.jsx
        │   │   └── RegisterForm.jsx
        │   ├── board/
        │   │   ├── KanbanBoard.jsx
        │   │   ├── KanbanColumn.jsx
        │   │   └── TaskCard.jsx
        │   ├── task/
        │   │   ├── TaskModal.jsx
        │   │   ├── TaskForm.jsx
        │   │   ├── ActivityLog.jsx
        │   │   └── CommentSection.jsx
        │   └── ui/
        │       ├── Avatar.jsx
        │       ├── Badge.jsx
        │       ├── Button.jsx
        │       ├── Input.jsx
        │       ├── Modal.jsx
        │       ├── Spinner.jsx
        │       ├── ThemeToggle.jsx
        │       └── Toaster.jsx
        ├── hooks/
        │   ├── useAuth.js
        │   ├── useTasks.js
        │   ├── useSocket.js
        │   └── useTheme.js
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   ├── BoardPage.jsx
        │   └── NotFoundPage.jsx
        ├── store/
        │   ├── authStore.js
        │   └── taskStore.js
        └── tests/
            ├── LoginForm.test.jsx
            └── TaskCard.test.jsx
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ — [Download](https://nodejs.org/)
- **MongoDB** — [Atlas free cluster](https://www.mongodb.com/atlas) or local `mongod`
- **Git** — [Download](https://git-scm.com/)

---

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/azentrix-fullstack-task2.git
cd azentrix-fullstack-task2
```

---

### 2. Backend Setup

```bash
# Navigate into the backend directory
cd backend

# Install dependencies
npm install

# Copy the environment template
cp ../.env.example .env   # or: copy ..\.env.example .env (Windows)

# Open .env and fill in your values:
#   MONGO_URI   → your MongoDB Atlas connection string
#   JWT_SECRET  → any long random string
#   CORS_ORIGIN → http://localhost:5173 (for local dev)

# Start the backend in development mode (with nodemon)
npm run dev
```

> The API server will start at **http://localhost:5000**

---

### 3. Frontend Setup

```bash
# Open a new terminal and navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Copy the environment template
cp ../.env.example .env   # or: copy ..\.env.example .env (Windows)

# Open .env and set:
#   VITE_API_URL    → http://localhost:5000/api
#   VITE_SOCKET_URL → http://localhost:5000

# Start the frontend dev server
npm run dev
```

> The React app will open at **http://localhost:5173**

---

## 🔐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Port for the backend Express server | ✅ Yes |
| `MONGO_URI` | MongoDB connection string (Atlas or local) | ✅ Yes |
| `JWT_SECRET` | Secret key for signing JWT tokens | ✅ Yes |
| `JWT_EXPIRES_IN` | JWT token lifetime (e.g. `7d`, `1h`) | ✅ Yes |
| `CORS_ORIGIN` | Allowed frontend URL for CORS | ✅ Yes |
| `NODE_ENV` | Runtime environment (`development` / `production`) | ✅ Yes |
| `RATE_LIMIT_WINDOW_MS` | Time window for rate limiting in ms (default: 900000) | ⬜ No |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window (default: 100) | ⬜ No |
| `VITE_API_URL` | Backend API base URL (must set in Vercel dashboard) | ✅ Yes |
| `VITE_SOCKET_URL` | Backend Socket.IO URL | ✅ Yes |
| `VITE_APP_NAME` | App display name shown in browser tab | ⬜ No |

---

## 📚 API Documentation

Base URL: `http://localhost:5000/api` (development) | `https://azentrix-trello-backend.onrender.com/api` (production)

### 🔑 Auth Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/register` | ❌ Public | Register a new user |
| `POST` | `/auth/login` | ❌ Public | Login and receive JWT |
| `GET` | `/auth/me` | ✅ Bearer | Get current authenticated user |
| `POST` | `/auth/logout` | ✅ Bearer | Invalidate session |
| `POST` | `/auth/refresh` | ✅ Bearer | Refresh JWT token |

### 👥 Users Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/users` | ✅ Admin | List all users (paginated) |
| `GET` | `/users/:id` | ✅ Bearer | Get a user by ID |
| `PUT` | `/users/:id` | ✅ Owner/Admin | Update user profile |
| `DELETE` | `/users/:id` | ✅ Admin | Delete a user |
| `PATCH` | `/users/:id/role` | ✅ Admin | Change a user's role |

### 📋 Tasks Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/tasks` | ✅ Bearer | List all tasks (paginated, filterable) |
| `POST` | `/tasks` | ✅ Bearer | Create a new task |
| `GET` | `/tasks/:id` | ✅ Bearer | Get task by ID |
| `PUT` | `/tasks/:id` | ✅ Bearer | Update task details |
| `DELETE` | `/tasks/:id` | ✅ Owner/Admin | Delete a task |
| `PATCH` | `/tasks/:id/status` | ✅ Bearer | Move task to a new column |
| `PATCH` | `/tasks/:id/reorder` | ✅ Bearer | Reorder task within a column |
| `GET` | `/tasks/:id/activity` | ✅ Bearer | Get task activity log (paginated) |
| `POST` | `/tasks/:id/comments` | ✅ Bearer | Add a comment to a task |

### 🏥 Health Check

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/health` | ❌ Public | Server health status |

---

## 🎨 Design System

The app uses a custom Tailwind CSS design system with the following color palette:

| Token | Light Mode | Dark Mode | Usage |
|-------|-----------|-----------|-------|
| `primary` | `#6366F1` (Indigo 500) | `#818CF8` (Indigo 400) | Buttons, links, focus rings |
| `surface` | `#FFFFFF` | `#1E1E2E` | Card backgrounds |
| `background` | `#F3F4F6` | `#13131F` | Page background |
| `border` | `#E5E7EB` | `#2A2A3E` | Card borders, dividers |
| `success` | `#10B981` | `#34D399` | Done status, success toasts |
| `warning` | `#F59E0B` | `#FBBF24` | In Review, warnings |
| `danger` | `#EF4444` | `#F87171` | Overdue, delete, errors |
| `text-primary` | `#111827` | `#F9FAFB` | Main text |
| `text-muted` | `#6B7280` | `#9CA3AF` | Secondary text |

---

## 🌍 Deployment Guide

### Step 1: MongoDB Atlas

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com) and create a free account
2. Click **"Build a Cluster"** → choose the **M0 Free** tier → select a region
3. In **Database Access**, create a user with a strong password and `readWriteAnyDatabase` role
4. In **Network Access**, add IP `0.0.0.0/0` to allow connections from Render
5. Click **"Connect"** → **"Connect your application"** → copy the connection string
6. Replace `<password>` with your database user password in the string
7. Save this as your `MONGO_URI`

---

### Step 2: Deploy Backend to Render

1. Push your code to a GitHub repository
2. Go to [https://dashboard.render.com](https://dashboard.render.com) and sign in
3. Click **"New +"** → **"Web Service"**
4. Connect your GitHub repo and select it
5. Render will auto-detect `render.yaml` — confirm the settings:
   - **Name:** `azentrix-trello-backend`
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
6. Under **Environment Variables**, add:
   - `MONGO_URI` → your MongoDB Atlas connection string
   - `CORS_ORIGIN` → your Vercel frontend URL (set after step 3)
7. Click **"Create Web Service"** — Render will build and deploy
8. Note your Render URL: `https://azentrix-trello-backend.onrender.com`

---

### Step 3: Deploy Frontend to Vercel

1. Go to [https://vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"Add New Project"** → import your repository
3. Set the **Root Directory** to `frontend`
4. Framework preset: **Vite** (auto-detected)
5. Under **Environment Variables**, add:
   - `VITE_API_URL` → `https://azentrix-trello-backend.onrender.com/api`
   - `VITE_SOCKET_URL` → `https://azentrix-trello-backend.onrender.com`
6. Click **"Deploy"**
7. Copy your Vercel URL and go back to Render → update `CORS_ORIGIN` to match

---

## 🧪 Testing

### Backend Tests (Jest + Supertest)

```bash
cd backend

# Run all tests
npm test

# Run tests with coverage report
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Frontend Tests (Vitest + React Testing Library)

```bash
cd frontend

# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests with Vitest UI
npm run test:ui
```

> Tests are located in `backend/tests/` and `frontend/src/tests/`. Ensure your `.env` contains `NODE_ENV=test` and a test MongoDB URI when running backend tests.

---

## 👥 Contributing

Contributions are welcome! Here's how to get involved:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/my-awesome-feature`
3. **Commit** your changes: `git commit -m "feat: add my awesome feature"`
4. **Push** to your branch: `git push origin feature/my-awesome-feature`
5. **Open** a Pull Request against `main`

Please follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages. Run `npm run lint` before submitting PRs. All contributions must include relevant tests.

### Reporting Bugs

Open an issue with:
- Steps to reproduce
- Expected vs actual behavior
- Environment info (OS, Node version, browser)

---

## 📄 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2025 Azentrix

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

<div align="center">
  <p>Built with ❤️ by the Azentrix Team</p>
  <p>
    <a href="https://github.com/your-username/azentrix-fullstack-task2">GitHub</a> ·
    <a href="https://azentrix-task-board.vercel.app">Live Demo</a> ·
    <a href="https://www.loom.com/share/YOUR_LOOM_ID_HERE">Loom Demo</a>
  </p>
</div>
