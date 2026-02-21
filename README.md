# TaskFlow – Full-Stack Web App

A modern, scalable full-stack web application with JWT authentication, task management dashboard, and a clean UI built with Next.js + Node.js.

---

## Tech Stack

| Layer      | Technology                          |
| ---------- | ----------------------------------- |
| Frontend   | Next.js 16, React 19, TailwindCSS 4 |
| Backend    | Node.js, Express.js                 |
| Database   | PostgreSQL via Prisma ORM           |
| Auth       | JWT (JSON Web Tokens) + bcryptjs    |
| Validation | express-validator (BE), native (FE) |

---

## Project Structure

```
FE-assignment/
├── fe/                        # Next.js frontend
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx       # Login page
│   │   │   └── register/page.tsx    # Register page
│   │   └── (dashboard)/
│   │       ├── layout.tsx           # Dashboard layout + sidebar
│   │       └── dashboard/
│   │           ├── page.tsx         # Overview page
│   │           ├── tasks/page.tsx   # Tasks CRUD page
│   │           └── profile/page.tsx # Profile edit page
│   ├── contexts/AuthContext.tsx     # Global auth state
│   ├── lib/
│   │   ├── api.ts                   # API fetch wrapper
│   │   └── types.ts                 # TypeScript types
│   └── middleware.ts                # Next.js route protection
│
└── be/                        # Node.js backend
    ├── prisma/schema.prisma         # DB schema (User, Task)
    ├── src/
    │   ├── server.js                # Entry point
    │   ├── config/prisma.js         # Prisma client singleton
    │   ├── controllers/
    │   │   ├── authController.js    # register, login, getMe
    │   │   ├── profileController.js # getProfile, updateProfile
    │   │   └── taskController.js    # full CRUD + bulk delete
    │   ├── middleware/
    │   │   ├── authMiddleware.js    # JWT verification
    │   │   └── errorHandler.js      # Global error handler
    │   ├── routes/
    │   │   ├── authRoutes.js
    │   │   ├── profileRoutes.js
    │   │   └── taskRoutes.js
    │   └── utils/validators.js      # express-validator rules
    └── .env                         # Environment variables
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database

### 1. Backend Setup

```bash
cd be
npm install
```

Create `.env` (see `.env.example`):
```env
DATABASE_URL="postgresql://user:password@localhost:5432/fe_assignment"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"
PORT=5000
CLIENT_URL="http://localhost:3000"
```

Run migrations & start:
```bash
npx prisma migrate dev --name init
npm run dev
```

### 2. Frontend Setup

```bash
cd fe
npm install
```

`.env.local` is already configured:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start:
```bash
npm run dev
```

Visit `http://localhost:3000`

---

## API Reference

### Auth
| Method | Endpoint             | Auth | Description       |
| ------ | -------------------- | ---- | ----------------- |
| POST   | `/api/auth/register` | No   | Register new user |
| POST   | `/api/auth/login`    | No   | Login + get token |
| GET    | `/api/auth/me`       | Yes  | Get current user  |

### Profile
| Method | Endpoint       | Auth | Description    |
| ------ | -------------- | ---- | -------------- |
| GET    | `/api/profile` | Yes  | Fetch profile  |
| PUT    | `/api/profile` | Yes  | Update profile |

### Tasks
| Method | Endpoint         | Auth | Description               |
| ------ | ---------------- | ---- | ------------------------- |
| GET    | `/api/tasks`     | Yes  | List (search/filter/page) |
| GET    | `/api/tasks/:id` | Yes  | Get single task           |
| POST   | `/api/tasks`     | Yes  | Create task               |
| PUT    | `/api/tasks/:id` | Yes  | Update task               |
| DELETE | `/api/tasks/:id` | Yes  | Delete task               |
| DELETE | `/api/tasks`     | Yes  | Bulk delete `{ids:[...]}` |

#### Task query params: `?search=&status=TODO|IN_PROGRESS|DONE&priority=LOW|MEDIUM|HIGH&page=1&limit=10&sortBy=createdAt&order=desc`

---

## Security Practices

- **Password hashing** – bcryptjs with salt rounds = 12
- **JWT middleware** – All protected routes verify `Authorization: Bearer <token>`
- **Input validation** – express-validator on all mutation endpoints
- **Error handling** – Centralized error handler with Prisma error mapping
- **CORS** – Restricted to frontend origin only
- **Token cookies** – Token stored in both localStorage and cookie for SSR middleware

---

## Scaling Notes

For production scaling:
1. **Rate limiting** – Add `express-rate-limit` per IP on auth routes
2. **Redis caching** – Cache frequent reads (profile, task counts)
3. **Connection pooling** – Use PgBouncer or Prisma's built-in pool config
4. **Horizontal scaling** – Stateless JWT means multiple backend instances work out of the box
5. **CDN** – Next.js static assets behind Vercel/Cloudflare
6. **DB indexing** – Already indexed by `userId`, `status`, `createdAt`
7. **Pagination** – All list endpoints are paginated (default 10/page)
8. **Environment separation** – `.env` for BE, `.env.local` for FE
