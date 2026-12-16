# EXPERIMENT 01

## Title
Introduction to MERN Stack – GearShare Smart Tool Rental Platform

## Aim
To understand and implement the basic architecture of the MERN Stack by developing the **GearShare** web application using MongoDB, Express.js, React.js, and Node.js, demonstrating frontend-to-backend communication and database connectivity.

## Algorithm
1. Initialize the backend Express server inside `EXP 1/backend/` and configure `PORT` and `MONGO_URI` in `.env` (documented in `.env.example`).
2. Connect Express to MongoDB (`gearshare`) using Mongoose in `EXP 1/backend/config/db.js`.
3. Define the initial `User` schema in `EXP 1/backend/models/User.js` and authentication routes in `EXP 1/backend/routes/authRoutes.js`.
4. Expose `GET /api/health` in `EXP 1/backend/server.js` to return the backend running status and live MongoDB connection state.
5. Configure the React + Vite frontend inside `EXP 1/frontend/` with a `/api` proxy to `http://localhost:5000` in `vite.config.js`.
6. Build the green-and-white GearShare UI (`src/App.jsx`, `src/pages/Home.jsx`, `src/pages/Login.jsx`, `src/pages/Register.jsx`, `src/App.css`) featuring GearShare branding, navigation bar, hero section, search bar, tool categories, featured tools, About Us section, FAQ, footer, and customer login/registration pages.
7. Fetch `/api/health` inside `Home.jsx` using `useEffect` and render the backend status and MongoDB connectivity pill in the UI.
8. Run both Express and Vite servers locally and verify the landing page, login/register routes, and MongoDB connection.

## Software Required
- **Database:** MongoDB (`mongodb://127.0.0.1:27017/gearshare`) with Mongoose (`^9.13.5`)
- **Backend:** Node.js (`v24.13.1`), Express.js (`^5.3.0`), CORS (`^2.8.6`), dotenv (`^18.0.10`)
- **Frontend:** React (`^19.3.1`), React Router DOM (`^7.18.7`), Vite (`^8.4.3`)

## Program

### Key Source Files
- `EXP 1/backend/server.js` – Express setup, `/api/health` endpoint, and MongoDB connection startup
- `EXP 1/backend/config/db.js` – Mongoose database connection helper
- `EXP 1/backend/models/User.js` – Initial User schema
- `EXP 1/backend/routes/authRoutes.js` – Initial register and login routes
- `EXP 1/frontend/vite.config.js` – Vite development proxy (`/api` → `http://localhost:5000`)
- `EXP 1/frontend/src/App.jsx` – Header, Footer, and React Router configuration (`/`, `/login`, `/register`)
- `EXP 1/frontend/src/pages/Home.jsx` – GearShare landing page with `/api/health` communication
- `EXP 1/frontend/src/pages/Login.jsx` & `Register.jsx` – Customer Login and Registration interfaces

### Local Execution Commands (Windows PowerShell)
```powershell
# Terminal 1 – Start Backend
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 1\backend"
npm install
node server.js

# Terminal 2 – Start Frontend
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 1\frontend"
npm install
npm run dev
```
Open `http://localhost:5173` in a browser.

## Output
- **GearShare Landing Page, Navigation Bar & Live Backend Status:**
  ![GearShare Landing Page](images/landing-page.png)
- **Featured Tools & Tool Summary Interaction:**
  ![GearShare Featured Tools](images/featured-tools.png)
- **Customer Login Page:**
  ![GearShare Login Page](images/login-page.png)
- **Customer Registration Page:**
  ![GearShare Registration Page](images/register-page.png)
- **Backend Terminal & MongoDB Connection Output:** [images/backend-mongodb-output.txt](images/backend-mongodb-output.txt)

## Result
The GearShare MERN Stack application (`EXP 1`) was verified locally. Express connected to MongoDB (`gearshare`), `/api/health` returned live backend and database connectivity status, and the React frontend displayed the green-and-white GearShare landing, featured tools, login, and registration interfaces.
