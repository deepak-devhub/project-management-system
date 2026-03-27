# Frontend Quick Start Guide

## 🚀 Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Navigate to client directory
cd client

# Install dependencies
npm install

# Create env file (already provided as .env.local)
# Make sure it points to your backend:
# NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

## 🏃 Running the App

### Development Mode
```bash
npm run dev
```

Visit `http://localhost:3000`

### Production Build
```bash
npm run build
npm start
```

## 📋 Features

### ✅ Authentication
- Login with email/password
- Token-based JWT auth
- Protected dashboard routes

### ✅ Projects
- View all projects
- Create new projects
- Edit projects
- Delete projects
- Grid/card layout

### ✅ Tasks
- View assigned tasks
- Create tasks in projects
- Update task status (Todo, In Progress, Done)
- Delete tasks
- Status badges with colors

## 🔑 Key Pages

| URL | Description |
|-----|-------------|
| `/` | Home page |
| `/auth/login` | Login page |
| `/auth/register` | Registration page |
| `/dashboard` | Dashboard (protected) |
| `/dashboard/projects` | Projects management |
| `/dashboard/tasks` | Tasks management |

## 📝 Environment Variables

```
# .env.local
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

## 🧪 Test the App

### 1. Register
- Visit `/auth/register`
- Fill in email, username, password, full name
- Click Register

### 2. Login
- Visit `/auth/login`
- Enter your credentials
- Click Login

### 3. Create Project
- Go to `/dashboard/projects`
- Click "Create Project"
- Fill in title and description
- Click Save

### 4. Create Task
- Go to `/dashboard/tasks`
- Click "Create Task"
- Fill in title, description, status
- Click Save

## 🏗️ Project Structure

```
src/
├── app/           # Pages & layouts
├── components/    # Reusable UI components
├── lib/          # Utilities (API, auth, constants)
├── services/     # API services
├── hooks/        # Custom React hooks
├── store/        # State management (Zustand)
├── types/        # TypeScript types
└── styles/       # Global CSS
```

## 🔗 API Integration

All API calls go through services in `src/services/`:

- `auth.service.ts` - Login, register
- `project.service.ts` - CRUD projects
- `task.service.ts` - CRUD tasks

API client configured in `src/lib/api.ts`:
- Auto-injects JWT token
- Handles errors
- Redirects on 401

## 🎨 Components

### UI Components (Reusable)
- `Button` - Three variants (primary, secondary, danger)
- `Input` - Text input with error handling
- `Modal` - Popup with backdrop

### Feature Components
- `ProjectCard` - Display single project
- `ProjectList` - Grid of projects
- `TaskCard` - Task display with status
- `TaskForm` - Create/edit task form
- `Navbar` - Navigation bar
- `Loader` - Loading spinner

## 🪝 Custom Hooks

### useAuth()
```typescript
const { user, isAuthenticated, login, register, logout } = useAuth();
```

### useProjects()
```typescript
const { projects, isLoading, createProject, updateProject, deleteProject } = useProjects();
```

### useTasks()
```typescript
const { tasks, isLoading, createTask, updateTask, deleteTask } = useTasks();
```

## 🛡️ Type Safety

Everything is TypeScript:
- Components are typed
- API responses are typed
- Props are typed
- No `any` types

## 🐛 Common Issues

### API Connection Failed
✅ Make sure backend is running on `http://localhost:8000`
✅ Check `NEXT_PUBLIC_API_BASE_URL` in `.env.local`

### Token Not Persisting
✅ Check browser's localStorage
✅ Verify token is being set after login

### 401 Unauthorized
✅ Make sure token is fresh
✅ Re-login if token expired

## 📚 Learn More

- [Next.js Docs](https://nextjs.org/docs)
- [React Docs](https://react.dev)
- [TypeScript Docs](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Zustand](https://github.com/pmndrs/zustand)

## 🚀 Deploy

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Docker
```bash
docker build -t projecthub-client .
docker run -p 3000:3000 projecthub-client
```

### Manual
```bash
npm run build
npm start
```

---

**Happy coding!** 🎉
