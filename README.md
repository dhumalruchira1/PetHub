# PetHub – Happy Pets, Happy Life 🐾

A complete MERN stack pet care platform built as an MCA individual project. PetHub combines pet care guides, adoption, a pet shop, veterinary appointments, pet health records, an AI-assisted care chatbot and a full admin dashboard — all backed by MongoDB.

> **Health notice:** PetHub provides general pet care information and is not a replacement for professional veterinary diagnosis or treatment.

---

## 1. Features

### Public website
- Sticky, responsive navigation with logo, all main links, login state, cart and a **Book Now** button.
- Homepage matching the orange-and-white reference design: hero with pet illustration, trust badges, services, live statistics from MongoDB, pet categories, why-choose section, customer reviews and latest blogs.
- **Six pet care guides** (Dogs, Cats, Birds, Rabbits, Hamsters, Fish) with introduction, breeds, food & nutrition, health & hygiene, grooming, care instructions and related services.
- Services page with pricing, inclusions and a four-step process.
- **Adoption module**: searchable/filterable listings, full pet profile, online application form and status tracking.
- **Pet shop**: seven categories, search, sort, product pages, cart (persisted in the browser) and a demo checkout that creates real orders in MongoDB.
- Blog with category filters, search and article pages.
- Contact page with validated form (stored in MongoDB), contact details and a location map.
- **PetHub Assistant** chat widget: answers from a built-in care guide, and uses a real AI model automatically when an API key is configured. Emergency keywords always return an urgent “contact a veterinarian” response.

### Accounts and dashboard
- Registration, login, logout, forgot password (secure token) and reset password. Passwords are hashed with **bcrypt**; sessions use **JWT**.
- User dashboard: profile editing, avatar upload, password change, **My Pets** (add/edit/delete plus vaccinations, medicine reminders and medical history), appointments with cancellation, adoption applications, order history, reviews and database-driven notifications.
- **RBAC**: users can only read/edit their own records; admin-only routes are protected on both API and UI.

### Admin dashboard
Manage registered users, pet categories, adoption pets, adoption applications (approve/reject with a note), veterinary doctors and their slots, appointments, products, orders, blogs, customer reviews and the contact inbox. Add, edit and delete records; image upload supported for pets, products, doctors and blogs.

---

## 2. Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router 6, Tailwind CSS 3, Axios, Lucide icons, React Hot Toast |
| Backend | Node.js, Express 4, JWT, bcryptjs, Multer (image upload), Morgan |
| Database | MongoDB with Mongoose (10+ collections) |
| Design | Orange `#F47716`, white `#FFFFFF`, cream `#FFF8F0`, ink `#222222`, rounded cards and soft shadows |

---

## 3. Project structure

```
PetHub/
├── client/                    # React frontend
│   ├── public/images/         # Pet illustrations and photos
│   └── src/
│       ├── components/        # Navbar, Footer, cards, chat widget, guards...
│       ├── context/           # Auth + Cart providers
│       ├── lib/               # Axios client, helpers, static content
│       └── pages/             # Public pages, dashboard/, admin/
├── server/                    # Express API
│   ├── uploads/               # Uploaded images (served at /uploads)
│   └── src/
│       ├── config/            # MongoDB connection
│       ├── controllers/       # Business logic per module
│       ├── middleware/        # auth (JWT + admin), errors, upload, asyncHandler
│       ├── models/            # Mongoose schemas
│       ├── routes/            # REST route definitions
│       ├── seed/              # Seed data + seeding scripts
│       └── server.js          # App entry point
├── package.json               # Root scripts (install + run both apps)
└── README.md
```

---

## 4. Run it locally

### Prerequisites
- Node.js 18 or newer (tested on Node 24)
- MongoDB **or** no MongoDB at all — see the note below

### Setup

```bash
# 1. Install all dependencies (root, server, client)
npm run install:all

# 2. Create the server environment file
cp server/.env.example server/.env

# 3. Start API + React app together
npm run dev
```

Open **http://localhost:5173** for the website and **http://localhost:5000/api/health** for the API. If your firewall blocks one of those ports, PetHub moves to the next free one automatically: the API prints its real port and Vite prints its own URL (for example `http://localhost:5174`).

The database is seeded automatically on the first API start, so the site is populated immediately.

### If you have MongoDB installed
Set your connection string in `server/.env`:

```
MONGODB_URI=mongodb://127.0.0.1:27017/pethub
```

### If you do NOT have MongoDB installed
PetHub automatically starts a **bundled local MongoDB server** when it cannot reach the configured server, so the project still runs. The first start downloads the MongoDB binary (a few minutes, one time only).

- The bundled server stores its data in `~/.pethub-db/` (for example `C:\Users\<you>\.pethub-db`), so records survive restarts. It is deliberately outside the project folder, because OneDrive/antivirus can lock database files inside a synced folder.
- It listens on loopback only, on a free port between 27100 and 28900 (recorded in `~/.pethub-db/server-state.json`). Override the folder with `PETHUB_DB_DIR`.
- Install MongoDB Community Server locally or create a free MongoDB Atlas cluster and put its connection string in `MONGODB_URI` for a production-style setup.
- Set `ALLOW_IN_MEMORY_DB=false` to disable the bundled server and require a real database.

### Reseed the database

```bash
npm run seed
```

This wipes and rebuilds the catalogue, blogs, doctors, adoption pets and demo accounts.

### Production build of the frontend

```bash
npm run build --prefix client
```

---

## 5. Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@pethub.com` | `Admin@123` |
| Member | `priya@example.com` | `User@123` |

Other seeded members: `rahul@example.com`, `sneha@example.com`, `arjun@example.com`, `divya@example.com` — all with password `User@123`. The member account already has pets, health records, an appointment, an order, an adoption application and reminders so the dashboard is not empty.

---

## 6. Environment variables (`server/.env`)

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default 5000) |
| `MONGODB_URI` | MongoDB / Atlas connection string |
| `ALLOW_IN_MEMORY_DB` | `false` disables the bundled local MongoDB fallback |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `GOOGLE_CLIENT_ID` | Optional. Enables “Continue with Google” on the Login and Register pages |
| `OPENAI_API_KEY` | Optional. Enables real AI replies in PetHub Assistant |
| `OPENAI_BASE_URL` | OpenAI-compatible endpoint (default `https://freebuff.com/api/v1/paid`) |
| `OPENAI_MODEL` | Model name (default `gpt-4o-mini`) |
| `CLIENT_URL` | Used to build password reset links |

**AI assistant:** with no `OPENAI_API_KEY`, the chat widget answers from a built-in care guide and clearly labels itself “Built-in care guide”. Once a key is set on the server, the same widget calls the model and shows “AI powered · connected”. The key never reaches the browser.

### Google Sign-In setup

Google Sign-In uses the official Google Identity Services button. The browser receives a signed ID token from Google, and the server verifies it (signature, audience, expiry) before it logs in or creates the PetHub account. Google users get a new account on first sign-in; if the email already exists, the Google account is linked to it.

1. Open [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services** → **OAuth consent screen**. Choose *External*, fill the app name (PetHub), your email, and add your own email under *Test users*.
2. Go to **Credentials** → **Create credentials** → **OAuth client ID** → type **Web application**.
3. Under **Authorized JavaScript origins**, add the website address you open, for example `http://localhost:5173` and `http://localhost:5174`. Add the exact port shown in the `[WEB]` line each time the port changes, or set a fixed `VITE_PORT` in `client/.env`.
4. Copy the **Client ID** (ends with `.apps.googleusercontent.com`) and put it in `server/.env`:
   ```
   GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com
   ```
5. Restart `npm run dev`. The Login and Register pages now show the **Continue with Google** button.

No client secret is needed. The Client ID is public. If `GOOGLE_CLIENT_ID` is empty, the pages show a short note instead of the Google button, and email/password still works. Demo accounts with a password cannot be entered through Google unless their email belongs to your Google account.

---

## 7. Main API routes

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/google` | Public |
| GET | `/api/auth/config` | Public (shows if Google sign-in is enabled) |
| GET/PUT | `/api/auth/me`, `/api/auth/profile`, `/api/auth/password` | User |
| POST | `/api/auth/forgot-password`, `/api/auth/reset-password` | Public |
| GET | `/api/categories`, `/api/categories/:slug` | Public |
| CRUD | `/api/categories` (writes) | Admin |
| GET/POST/PUT/DELETE | `/api/pets` + `/vaccinations`, `/medications`, `/records` | Owner |
| GET | `/api/adoption`, `/api/adoption/:id` | Public |
| POST | `/api/adoption/:id/apply`, `/api/adoption/applications/mine` | User |
| CRUD | `/api/adoption/manage`, `/api/adoption/manage/applications` | Admin |
| GET | `/api/doctors`, `/api/doctors/:id/slots` | Public |
| POST/GET/PATCH | `/api/appointments`, `/api/appointments/mine`, `/:id/cancel` | User |
| GET | `/api/appointments` (all) | Admin |
| GET | `/api/products`, `/api/products/:id` | Public |
| POST/GET | `/api/orders`, `/api/orders/mine` | User |
| GET | `/api/blogs`, `/api/blogs/:slug` | Public |
| GET/POST | `/api/reviews`, `/api/reviews/mine` | Public / User |
| POST | `/api/contact` | Public |
| GET | `/api/stats` | Public |
| GET/POST | `/api/ai/status`, `/api/ai/chat` | Public |
| POST | `/api/upload` | User |
| GET | `/api/users/notifications` | User |
| CRUD | `/api/users` (admin), `/api/contact` (admin), `/api/reviews/admin/*` | Admin |

Every protected endpoint requires `Authorization: Bearer <token>`.

---

## 8. Notes for the viva / evaluation

- **Real data, not fake numbers.** Homepage statistics come from live `countDocuments` queries: registered users, adoption pets listed, completed appointments and average rating.
- **Security.** bcrypt password hashing, JWT auth, role-based access control, ownership checks on every user-scoped record, validation on both client and server, no secrets in frontend code, upload type/size limits.
- **Image upload.** Multer stores files in `server/uploads` and the API serves them at `/uploads/...`; the frontend also accepts image URLs.
- **AI honesty.** The assistant never claims to be AI-powered without a configured key, and always advises a veterinarian for emergency symptoms.
- **Demo checkout.** Orders are real MongoDB records with server-side price recalculation and stock decrements, but no payment gateway is called.
- **Password reset.** No email provider is configured, so the reset link is returned to the page after the request; with an email service you would send that link instead.

---

## 9. Troubleshooting

| Problem | Fix |
| --- | --- |
| API exits with a database error | Set `ALLOW_IN_MEMORY_DB=true` (default) or start MongoDB / use Atlas |
| Port 5000 already in use or blocked | The API tries 5000, then 5001, 5121, 8000, 8081, 3001, 5500, 7000 and prints the one it bound; the client proxy follows automatically. Set `PORT` in `server/.env` to force one |
| Port 5173 in use or blocked | The client tries 5173, then 5174–5179, 3000, 4173 and 8080; open the URL it prints |
| Login says session expired | Tokens are signed with `JWT_SECRET`; keep the same value between restarts |
| API prints a different port after you edit server files | The dev proxy is set when Vite starts. Stop the terminal (Ctrl+C) and run `npm run dev` again so both pick the same ports |
| `listen EACCES` on the API or Vite port | An antivirus firewall is blocking that port. `npm run dev` already falls back to free ports on its own; to pin them, use `PORT=5121 VITE_PORT=5178 VITE_API_TARGET=http://127.0.0.1:5121 npm run dev` |
| Bundled MongoDB will not start | Check `~/.pethub-db/mongod.log`. A `DBPathInUse` error means another mongod still holds the folder: close all terminals running the project, then start again, or install MongoDB / use Atlas |
| No reviews or stats | Run `npm run seed` to repopulate the database |

---

Built with React, Express and MongoDB. Happy Pets, Happy Life. 🐾
