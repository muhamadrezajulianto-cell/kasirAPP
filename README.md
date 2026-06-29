# NexusPOS - Professional Cloud POS

A modern, scalable, and production-ready Point of Sale application.

## Tech Stack
- **Frontend**: Vue 3 (Vite), Pinia, Tailwind CSS, Headless UI, Lucide Icons.
- **Backend**: Node.js, Express, Socket.io, Prisma ORM.
- **Database**: PostgreSQL.
- **Auth**: JWT + Refresh Tokens.

## Installation

### 1. Prerequisites
- Node.js (v16+)
- PostgreSQL instance

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your database credentials
npx prisma generate
npx prisma db push
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

## Folder Structure
- `server/src/`: Backend logic with Service-Controller-Repository pattern.
- `client/src/`: Frontend logic with Pinia stores and Vue components.
- `server/prisma/`: Database schema definitions.

## Key Features
- **Real-time POS**: Instant cart updates and stock management.
- **Multi-outlet**: Data isolation per branch.
- **Analytics**: Dashboard with sales trends (Ready for Chart.js).
- **Responsive**: Mobile and tablet friendly design.
- **Security**: JWT authentication and RBAC.

## License
MIT
