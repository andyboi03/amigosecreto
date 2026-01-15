# Mi Amigo Secreto 🎁

A full-stack TypeScript application for organizing Secret Santa gift exchanges. Users can log in to see who they're gifting, update their wishlists, and admins can manage groups and generate random assignments.

## Features

### For Users
- 🔐 Secure authentication (login/register)
- 🎯 View your secret gift assignment
- 📝 Create and update your gift wishlist
- 👥 See which groups you belong to

### For Admins
- 👤 Manage all users (promote to admin, delete)
- 📁 Create and manage gift exchange groups
- ➕ Add/remove members from groups
- 🎲 Generate random secret assignments
- 🔄 Reset and regenerate assignments

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Express.js + TypeScript
- **Database**: SQLite with Prisma ORM
- **Authentication**: JWT tokens
- **Styling**: Custom CSS (no frameworks)

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm

### Installation

1. Install all dependencies:
```bash
npm run install:all
```

2. Set up the database:
```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed
```

3. Start the development servers:
```bash
# From root directory
npm run dev
```

This will start:
- Backend API on http://localhost:3001
- Frontend on http://localhost:5173

### Default Test Accounts

After seeding the database, you can use these accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | admin123 |
| User | maria@example.com | user123 |
| User | juan@example.com | user123 |
| User | ana@example.com | user123 |

## Project Structure

```
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.ts          # Seed data
│   └── src/
│       ├── index.ts         # Express app entry
│       ├── middleware/      # Auth middleware
│       └── routes/          # API routes
│
├── frontend/
│   ├── public/              # Static assets
│   └── src/
│       ├── api/             # API client
│       ├── components/      # React components
│       ├── context/         # Auth context
│       ├── pages/           # Page components
│       ├── styles/          # Global CSS
│       └── types/           # TypeScript types
│
└── package.json             # Root scripts
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - List all users (admin)
- `PATCH /api/users/gift-request` - Update wishlist
- `PATCH /api/users/:id/admin` - Toggle admin status
- `DELETE /api/users/:id` - Delete user

### Groups
- `GET /api/groups` - List groups
- `GET /api/groups/:id` - Get group details
- `POST /api/groups` - Create group (admin)
- `PATCH /api/groups/:id` - Update group (admin)
- `DELETE /api/groups/:id` - Delete group (admin)
- `POST /api/groups/:id/members` - Add member (admin)
- `DELETE /api/groups/:id/members/:userId` - Remove member (admin)

### Assignments
- `GET /api/assignments/my-assignments` - Get my assignments
- `GET /api/assignments/group/:groupId` - Get group assignments (admin)
- `POST /api/assignments/generate/:groupId` - Generate assignments (admin)
- `DELETE /api/assignments/group/:groupId` - Delete assignments (admin)

## License

MIT
