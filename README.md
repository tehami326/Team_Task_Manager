# TaskFlow — Team Task Manager

A full-stack web application for managing projects, assigning tasks, and tracking team progress with role-based access control.

![TaskFlow Dashboard](https://img.shields.io/badge/Status-Live-brightgreen) ![Node.js](https://img.shields.io/badge/Node.js-v24-green) ![React](https://img.shields.io/badge/React-v18-blue) ![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)

## 🚀 Features

- **Authentication** — Secure JWT-based signup/login with bcrypt password hashing
- **Role-Based Access Control** — Admin and Member roles with different permissions
- **Project Management** — Create, update, delete projects with deadlines and status tracking
- **Team Management** — Add members to projects with specific roles
- **Task Management** — Create tasks, assign to team members, set priority and due dates
- **Status Tracking** — Todo, In Progress, Completed with real-time updates
- **Dashboard** — Personal task overview with stats (total, completed, in-progress, overdue)
- **Overdue Detection** — Automatically flags tasks past their due date

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 + Vite | UI framework with fast dev server |
| React Router v6 | Client-side routing |
| Axios | HTTP client with JWT interceptors |
| Lucide React | Icon library |
| Tailwind CSS v4 | Utility-first styling |

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express 4 | REST API server |
| MongoDB + Mongoose | Database and ODM |
| JWT | Stateless authentication |
| bcryptjs | Password hashing |
| CORS | Cross-origin resource sharing |

### Infrastructure
| Service | Purpose |
|---|---|
| MongoDB Atlas | Cloud database |
| Railway | Backend hosting |
| Vercel | Frontend hosting |
| GitHub | Version control |

---

## 📁 Project Structure
taskflow/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js              # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.js  # Auth logic
│   │   │   ├── projectController.js
│   │   │   └── taskController.js
│   │   ├── middleware/
│   │   │   └── authMiddleware.js  # JWT + RBAC middleware
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Project.js
│   │   │   └── Task.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── projectRoutes.js
│   │   │   └── taskRoutes.js
│   │   └── index.js               # Express entry point
│   ├── .env.example
│   └── package.json
└── frontend/
├── src/
│   ├── api/
│   │   └── axios.js           # Axios instance + interceptors
│   ├── context/
│   │   └── AuthContext.jsx    # Global auth state
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Projects.jsx
│   │   └── ProjectDetail.jsx
│   ├── components/
│   │   └── Layout.jsx         # Sidebar + navigation
│   └── main.jsx
└── package.json
---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Login + get token |
| GET | `/api/auth/me` | Private | Get current user |

### Projects
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/projects` | Private | Get all my projects |
| POST | `/api/projects` | Private | Create project |
| GET | `/api/projects/:id` | Member | Get single project |
| PUT | `/api/projects/:id` | Admin | Update project |
| DELETE | `/api/projects/:id` | Owner | Delete project |
| POST | `/api/projects/:id/members` | Admin | Add member |

### Tasks
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/tasks/dashboard` | Private | Get my task stats |
| GET | `/api/tasks/project/:id` | Member | Get project tasks |
| POST | `/api/tasks/project/:id` | Member | Create task |
| PUT | `/api/tasks/:id` | Member | Update task status |
| DELETE | `/api/tasks/:id` | Admin | Delete task |

---

## 🔐 Role-Based Access Control
Admin  → Full access: create/edit/delete projects, tasks, add members
Member → Limited access: view projects, create tasks, update task status
Owner  → Can delete the project (must be project creator)

---

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier)
- Git

### 1. Clone the repo
```bash
git clone https://github.com/tehami326/Team_Task_Manager
cd teamtaskmanager
```

### 2. Backend setup
```bash
cd backend
npm install
```

Create `.env` file:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key
NODE_ENV=development
```

```bash
npm run dev
```

### 3. Frontend setup
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

---

## 🌐 Deployment

### Backend → Railway
1. Connect GitHub repo to Railway
2. Set root directory to `backend/`
3. Add environment variables in Railway dashboard
4. Deploy

### Frontend → Vercel
1. Connect GitHub repo to Vercel
2. Set root directory to `frontend/`
3. Add `VITE_API_URL=https://your-railway-backend.railway.app/api`
4. Deploy

---

## 🗃️ Database Schema

### User
```json
{
  "name": "string (required)",
  "email": "string (unique, required)",
  "password": "string (hashed)",
  "role": "admin | member",
  "avatar": "string"
}
```

### Project
```json
{
  "name": "string (required)",
  "description": "string",
  "owner": "ObjectId → User",
  "members": [{ "user": "ObjectId", "role": "admin | member" }],
  "deadline": "Date",
  "status": "active | completed | on-hold"
}
```

### Task
```json
{
  "title": "string (required)",
  "description": "string",
  "status": "todo | in-progress | completed",
  "priority": "low | medium | high",
  "project": "ObjectId → Project",
  "assignee": "ObjectId → User",
  "createdBy": "ObjectId → User",
  "dueDate": "Date"
}
```

---

## 👨‍💻 Author

**Muhammad Tehami**
- GitHub: https://github.com/tehami326
- Email: muhammadtehami129@gmail.com

---

## 📄 License

MIT License — feel free to use this project for learning or as a portfolio piece.
