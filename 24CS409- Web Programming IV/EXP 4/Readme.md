# EXPERIMENT 04

## Title
User Authentication with JWT – Role-Based Buyer & Seller Security in GearShare

## Aim
To implement secure buyer and seller registration, `bcryptjs` password hashing, JSON Web Token (JWT) authentication, protected backend endpoints, and role-based route protection in **GearShare**.

## Algorithm
1. Configure `JWT_SECRET`, `JWT_EXPIRES_IN`, `MONGO_URI`, and `CORS_ORIGIN` in `EXP 1/backend/.env` (with `.env.example` and `.gitignore` excluding `.env` and `node_modules`).
2. Hash all user passwords with `bcryptjs` (`bcrypt.hash(password, 10)`) during `POST /api/auth/register` and verify logins using `bcrypt.compare` in `POST /api/auth/login` (without any plain-text password fallback).
3. Issue a signed JWT containing `{ id, email, role }` upon registration and login.
4. Implement `protect` and `authorizeRoles(...allowedRoles)` middleware to extract and verify `Authorization: Bearer <token>`, returning `401` for missing/invalid/expired tokens and `403` for unauthorized roles.
5. Expose protected endpoints: `GET /api/auth/profile`, `GET /api/buyer/dashboard` (`Buyer` only), and `GET /api/seller/dashboard` (`Seller` only), and enforce seller ownership checks on tool edits/deletions and buyer/seller ownership checks on bookings.
6. Implement `AuthContext.jsx` and `ProtectedRoute.jsx` in React to persist JWT sessions, verify tokens against `/api/auth/profile`, display authenticated user details and Logout in `Navbar.jsx`, and redirect Buyers to `/buyer/dashboard` and Sellers to `/seller/dashboard`.

## Software Required
- **Backend:** Node.js (`v24.13.1`), Express.js (`^5.3.0`), Mongoose (`^9.13.5`), `bcryptjs` (`^3.0.3`), `jsonwebtoken` (`^9.0.3`), `dotenv` (`^18.0.10`)
- **Frontend:** React (`^19.3.1`), React Router DOM (`^7.18.7`), Vite (`^8.4.3`)
- **Database:** MongoDB (`mongodb://127.0.0.1:27017/gearshare`)

## Program

### Key Source Files

**Experiment 04 Source Files (`EXP 4/`):**
- `EXP 4/backend/middleware/authMiddleware.js` – `protect` & `authorizeRoles` JWT middleware
- `EXP 4/backend/controllers/authController.js` – Registration, bcryptjs hashing, login, and profile controller
- `EXP 4/backend/routes/authRoutes.js` & `dashboardRoutes.js` – Protected auth and role-based dashboard routes
- `EXP 4/frontend/src/context/AuthContext.jsx` – Client JWT persistence & session verification
- `EXP 4/frontend/src/components/ProtectedRoute.jsx` – Role-based route guard
- `EXP 4/frontend/src/pages/Login.jsx`, `Register.jsx`, `Profile.jsx`
- `EXP 4/test-auth.js` – Automated JWT & role-based authorization verification script

**Shared Integrated Application (`EXP 1/`):**
- `EXP 1/backend/middleware/authMiddleware.js`, `routes/authRoutes.js`, `routes/dashboardRoutes.js`, `routes/toolRoutes.js`, `routes/bookingRoutes.js`
- `EXP 1/frontend/src/context/AuthContext.jsx`, `components/ProtectedRoute.jsx`, `pages/Login.jsx`, `pages/Register.jsx`, `pages/Profile.jsx`

### Local Execution & Testing Commands (Windows PowerShell)
```powershell
# Run integrated backend
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 1\backend"
node server.js

# In another terminal, run EXP 4 JWT & role authorization tests
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 4"
node test-auth.js
```

## Output
- **Automated JWT Authentication & Role Authorization Test Transcript:** [images/auth-test-results.txt](images/auth-test-results.txt)
- **Registration success:**
  ![GearShare registration success](images/registration-success.png)
- **Seller registration success:**
  ![GearShare seller registration success](images/seller-registration-success.png)
- **Login form and authenticated login result:**
  ![GearShare login form](images/login-form.png)
  ![GearShare login success](images/login-success.png)
- **JWT-authenticated profile:**
  ![JWT-authenticated profile](images/jwt-authenticated-profile.png)
- **Protected route redirects unauthenticated users to login:**
  ![Protected route redirect](images/protected-route-redirect.png)

## Result
Secure JWT authentication with `bcryptjs` password hashing, Bearer token verification, role-based dashboard APIs, tool/booking ownership checks, and protected React routing were implemented and verified against MongoDB.
