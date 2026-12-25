# GearShare – A Smart Tool Rental and Sharing Platform

## About the Project

**GearShare** is a smart tool rental and sharing platform built with the **MERN Stack** for **24CS409 – Web Programming IV**. It connects local tool owners (Sellers) with customers who need equipment temporarily (Buyers), supporting tool discovery, advanced search and filtering, rental price calculation, availability checks, JWT authentication, real-time Socket.IO notifications, role-based dashboards with MongoDB aggregations, and cloud deployment preparation.

## Technologies Used

- **Database:** MongoDB & Mongoose (with indexes and aggregation pipelines)
- **Backend:** Express.js & Node.js
- **Frontend:** React.js, React Router DOM, Vite, HTML5, CSS3
- **Real-Time Communication:** Socket.IO (`socket.io` & `socket.io-client`)
- **Authentication & Security:** JSON Web Tokens (JWT), bcryptjs, dotenv, CORS

## Main Features

- **Buyer Management:** Buyer registration, JWT login, Buyer Dashboard with aggregated stats, rental history, and booking cancellation.
- **Seller Management:** Seller registration, JWT login, Seller Dashboard with tool CRUD, booking request approval/rejection, availability management, and earnings tracking.
- **Real-Time Notifications (Socket.IO):** Instant `booking_created`, `booking_accepted`, `booking_rejected`, and `booking_status_updated` notifications with unread badge, dropdown panel, live toast, and MongoDB history.
- **Advanced MongoDB Search & Filtering:** Search by tool name/city, filter by category, location, availability, and min/max price range, sort by price/latest, and paginate results.
- **Cloud Deployment Ready:** Production Vite build, `vercel.json` SPA rewrites, `render.yaml` backend blueprint, and safe `.env.example` templates.

## Experiments

1. [EXP 1 – Introduction to MERN Stack](EXP%201/Readme.md) (`EXP 1/backend/` and `EXP 1/frontend/` integrated GearShare codebase)
2. [EXP 2 – Building REST APIs with Express.js and MongoDB](EXP%202/Readme.md) (`EXP 2/` models, controllers, routes, and API tests)
3. [EXP 3 – Building the Frontend with React](EXP%203/Readme.md) (`EXP 3/src/` React pages, components, and API integration)
4. [EXP 4 – User Authentication with JWT](EXP%204/Readme.md) (`EXP 4/` JWT middleware, controllers, AuthContext, and ProtectedRoute)
5. [EXP 5 – Form Validation and Error Handling in React](EXP%205/Readme.md) (`EXP 5/src/` validation utilities and error components)
6. [EXP 6 – Connecting Frontend with Backend (Full-Stack Application)](EXP%206/Readme.md) (`EXP 6/` integrated full-stack routes, pages, API client, and `test-fullstack.js`)
7. [EXP 7 – Real-Time Web Application using WebSockets](EXP%207/Readme.md) (`EXP 7/` Socket.IO server, `Notification` model, `NotificationContext`, `NotificationBell`, and `test-realtime.js`)
8. [EXP 8 – Integrating MongoDB with React for Data Display](EXP%208/Readme.md) (`EXP 8/` dynamic MongoDB models, routes, React display pages, and `test-mongodb-display.js`)
9. [EXP 9 – Advanced Data Operations with MongoDB](EXP%209/Readme.md) (`EXP 9/` indexes, search/filter/sort/pagination, aggregation pipelines, and `test-advanced-mongo.js`)
10. [EXP 10 – Deployment of MERN Application on Cloud](EXP%2010/Readme.md) (`EXP 10/` Vercel/Render/Atlas config, safe `.env.example`, and `check-deployment.js`)

## Project Structure

```text
VaishnaviK-24CS409/
├── .gitignore
├── README.md
├── EXP 1/
├── EXP 2/
├── EXP 3/
├── EXP 4/
├── EXP 5/
├── EXP 6/
├── EXP 7/
├── EXP 8/
├── EXP 9/
└── EXP 10/
```

## Local Execution Instructions (Windows PowerShell)

### 1. MongoDB Configuration

Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` or configure `MONGO_URI` in `EXP 1/backend/.env` using `EXP 1/backend/.env.example`.

### 2. Backend Setup & Startup

Open PowerShell in the repository root:

```powershell
cd "EXP 1\backend"
npm install
npm run seed
node server.js
```

The Express API and Socket.IO server run at `http://localhost:5000`.

Seeded demo accounts:

- **Seller:** `seller@gearshare.in` / `Password@123`
- **Buyer:** `buyer@gearshare.in` / `Password@123`

### 3. Frontend Setup & Startup

Open a second PowerShell terminal in the repository root:

```powershell
cd "EXP 1\frontend"
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### 4. Experiment Verification Commands

Run these commands from the repository root. Ensure the required backend and database services are running for experiments that need them.

**EXP 6 – Full-stack integration tests**

```powershell
cd "EXP 6"
node test-fullstack.js
```

**EXP 7 – Socket.IO real-time notification tests**

```powershell
cd "EXP 7"
node test-realtime.js
```

**EXP 8 – MongoDB data display tests**

```powershell
cd "EXP 8"
node test-mongodb-display.js
```

**EXP 9 – Advanced MongoDB operations and aggregation tests**

```powershell
cd "EXP 9"
node test-advanced-mongo.js
```

**EXP 10 – Deployment readiness check**

```powershell
cd "EXP 10"
node check-deployment.js
```

## Deployment Preparation

- **Frontend:** Vercel deployment configuration with Vite production build and SPA rewrites.
- **Backend:** Render deployment configuration using `render.yaml`.
- **Database:** MongoDB Atlas connection configuration.
- **Environment Variables:** Configure `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CORS_ORIGIN` using the appropriate `.env.example` file. Never upload actual `.env` files or secrets to GitHub.

## Output Screenshots

Each experiment's screenshots and execution outputs are available inside its respective `images/` folder, wherever included.

## Live Demo

To be added after future deployment.