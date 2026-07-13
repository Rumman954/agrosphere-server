# AgroSphere Server

Express + TypeScript API for the [AgroSphere](https://github.com/Rumman954/agrosphere-client) online agro supermarket.

## Features

- JWT register / login / me
- Google OAuth login
- MongoDB product CRUD with search, filter, sort, pagination
- Stripe checkout + webhook stock updates
- Role-based access (`user`, `admin`)

## Tech Stack

- Node.js + Express + TypeScript
- MongoDB + Mongoose
- JWT + bcrypt
- Google Auth Library
- Stripe

## Setup

```bash
npm install
cp .env.example .env
# start MongoDB locally, then:
npm run seed
npm run dev
```

API: `http://localhost:5000`  
Health: `http://localhost:5000/api/health`

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| User | `user@agrosphere.com` | `User@12345` |
| Admin | `admin@agrosphere.com` | `Admin@12345` |

## Main Endpoints

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/google` | Public |
| GET | `/api/auth/me` | Bearer |
| GET | `/api/products` | Public |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` | Bearer |
| PATCH | `/api/products/:id` | Bearer |
| DELETE | `/api/products/:id` | Bearer |
| POST | `/api/payments/checkout` | Bearer |
| POST | `/api/payments/webhook` | Stripe |

## Related

- Client: https://github.com/Rumman954/agrosphere-client
