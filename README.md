# GearShare – A Smart Tool Rental and Sharing Platform

## About the Project
**GearShare** is a smart tool rental and sharing platform built with the **MERN Stack** for **24CS409 – Web Programming IV**. It connects local tool owners (Sellers) with customers who need equipment temporarily (Buyers), supporting tool discovery, rental price calculation, availability checks, JWT authentication, role-based dashboards, and end-to-end rental tracking.

## Technologies Used
- **Database:** MongoDB & Mongoose
- **Backend:** Express.js & Node.js
- **Frontend:** React.js, React Router DOM, Vite, HTML5, CSS3
- **Authentication & Security:** JSON Web Tokens (JWT), bcryptjs, dotenv, CORS

## Main Features
- **Buyer Management:** Buyer registration, JWT login, Buyer Dashboard, rental history, and booking cancellation
- **Seller Management:** Seller registration, JWT login, Seller Dashboard, tool CRUD, rental request approval/rejection, and earnings tracking
- **Tool Listing & Discovery:** Search by tool name or city, filter by category, availability, and max price, and sort by rental price
- **Rental Booking & Tracking:** Server-side duration and total amount calculation, overlap prevention, and 7-stage status tracking (`Booking Requested`, `Booking Accepted`, `Rental Active`, `Return Pending`, `Completed`, `Rejected`, `Cancelled`)
- **Form Validation & Error Handling:** Inline field validation and network/API error handling across Registration, Login, Add/Edit Tool, and Booking forms

## Experiments
1. [EXP 1 – Introduction to MERN Stack](24CS409-%20Web%20Programming%20IV/EXP%201/Readme.md) (`EXP 1/backend/` & `EXP 1/frontend/` integrated GearShare codebase)
2. [EXP 2 – Building REST APIs with Express.js and MongoDB](24CS409-%20Web%20Programming%20IV/EXP%202/Readme.md) (`EXP 2/` models, controllers, routes, and API tests)
3. [EXP 3 – Building the Frontend with React](24CS409-%20Web%20Programming%20IV/EXP%203/Readme.md) (`EXP 3/src/` React pages, components, and API integration)
4. [EXP 4 – User Authentication with JWT](24CS409-%20Web%20Programming%20IV/EXP%204/Readme.md) (`EXP 4/` JWT middleware, controllers, AuthContext, and ProtectedRoute)
5. [EXP 5 – Form Validation and Error Handling in React](24CS409-%20Web%20Programming%20IV/EXP%205/Readme.md) (`EXP 5/src/` validation utilities and error components)

## Project Structure
```text
VaishnaviK-24CS409/
├── .gitignore
├── README.md
└── 24CS409- Web Programming IV/
    ├── EXP 1/
    │   ├── backend/          # Integrated Express + Mongoose API (port 5000)
    │   ├── frontend/         # Integrated React + Vite App (port 5173)
    │   ├── images/           # EXP 1 screenshots & backend output
    │   └── Readme.md
    ├── EXP 2/
    │   ├── config/, models/, controllers/, routes/, middleware/
    │   ├── images/           # API test transcript & Postman outputs
    │   ├── test-apis.js
    │   └── Readme.md
    ├── EXP 3/
    │   ├── src/              # ExploreTools, ToolDetails, RentalBookingForm, Dashboards
    │   ├── images/           # Flow test transcript & UI screenshots
    │   └── Readme.md
    ├── EXP 4/
    │   ├── backend/          # JWT middleware, authController, auth & dashboard routes
    │   ├── frontend/         # AuthContext, ProtectedRoute, Login, Register, Profile
    │   ├── images/           # JWT & role test transcript
    │   ├── test-auth.js
    │   └── Readme.md
    ├── EXP 5/
    │   ├── src/              # Validation rules, errorHandler, FieldError, FormAlert
    │   ├── images/           # Validation test transcript
    │   ├── test-validation.js
    │   └── Readme.md
    ├── EXP 6/ ... EXP 10/
```

## Local Execution Instructions (Windows PowerShell)

### 1. MongoDB Configuration
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or configure `MONGO_URI` in `EXP 1/backend/.env` using `EXP 1/backend/.env.example`).

### 2. Backend Setup & Startup
```powershell
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 1\backend"
npm install
npm run seed
node server.js
```
The Express API runs at `http://localhost:5000`.
Seeded demo accounts:
- **Seller:** `seller@gearshare.in` / `Password@123`
- **Buyer:** `buyer@gearshare.in` / `Password@123`

### 3. Frontend Setup & Startup
Open a second PowerShell terminal:
```powershell
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 1\frontend"
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. API & Experiment Testing Commands
```powershell
# EXP 2 REST API tests (while backend is running)
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 2"
node test-apis.js

# EXP 4 JWT & Role Authorization tests (while backend is running)
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 4"
node test-auth.js

# EXP 5 Form Validation tests
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 5"
node test-validation.js
```

### 5. Future Deployment Preparation
- **Frontend (Vercel):** Root directory `24CS409- Web Programming IV/EXP 1/frontend`, build command `npm run build`, output `dist`, SPA routing configured in `vercel.json`, and `VITE_API_BASE_URL` documented in `.env.example`.
- **Backend (Render) & Database (MongoDB Atlas):** Set `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CORS_ORIGIN` using `EXP 1/backend/.env.example`.

## Output Screenshots
- [EXP 1 Landing Page](24CS409-%20Web%20Programming%20IV/EXP%201/images/home-navbar-hero.png)
- [EXP 1 Featured Tools](24CS409-%20Web%20Programming%20IV/EXP%201/images/featured-tools.png)
- [EXP 1 Customer Login](24CS409-%20Web%20Programming%20IV/EXP%201/images/login-page.png)

## Live Demo
To be added after future deployment.
