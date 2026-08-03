# Task Collab — Basic Task Collaboration Tool



## Features
- User signup/login with JWT auth (passwords hashed with bcrypt)
- Create projects and invite members by email
- Create/edit/delete tasks within a project
- Assign tasks to project members
- Task status (To Do / In Progress / Done) shown as a 3-column board
- Task priority (Low / Medium / High) and due dates

## Folder structure
```
task-collab/
├── server/   # Express + MongoDB API
└── client/   # React (Vite) frontend
```

## Prerequisites
- Node.js 18+
- A MongoDB instance — either local (`mongod`) or a free MongoDB Atlas cluster

## 1. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/task-collab
JWT_SECRET=some_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Run the server:
```bash
npm run dev
```
The API will run on `http://localhost:5000`. Test it with `GET /api/health`.

## 2. Frontend setup

```bash
cd client
npm install
cp .env.example .env
```

`.env` should contain:
```
VITE_API_URL=http://localhost:5000/api
```

Run the dev server:
```bash
npm run dev
```
The app will run on `http://localhost:5173`.

## 3. Using the app
1. Register a new account.
2. Create a project.
3. Invite a teammate by their registered email (they need an account first).
4. Add tasks, assign them to members, drag status between To Do / In Progress / Done via the dropdown.

## API overview

| Method | Route | Description |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login, returns JWT |
| GET | /api/auth/me | Get current user (auth required) |
| POST | /api/projects | Create project |
| GET | /api/projects | List projects you're a member of |
| GET | /api/projects/:id | Get one project |
| POST | /api/projects/:id/members | Invite a member by email |
| DELETE | /api/projects/:id | Delete project (owner only) |
| POST | /api/tasks | Create task |
| GET | /api/tasks?project=ID | List tasks for a project |
| PUT | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |

## Next steps (beyond this basic version)
- Real-time updates with Socket.io
- Comments/activity feed on tasks
- File attachments
- Email notifications
- Drag-and-drop board (currently uses a dropdown to change status)
- Search & filtering
