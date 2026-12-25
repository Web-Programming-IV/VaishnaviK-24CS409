# EXPERIMENT 06

## Title

Connecting Frontend with Backend (Full-Stack Application)

## Aim

To connect the React frontend with the Express.js backend and MongoDB database to develop a fully functional full-stack GearShare application.

## Algorithm

1. Start the MongoDB database and the Express.js backend server (`EXP 1/backend/server.js`) on port `5000`.
2. Configure CORS and JSON body parsing in Express and verify database connectivity through `GET /api/health`.
3. Create a centralized Fetch API helper (`frontend/src/services/api.js`) that attaches the JWT token from `localStorage` in the `Authorization: Bearer <token>` header.
4. Connect React pages (`ExploreTools`, `ToolDetails`, `RentalBookingForm`, `BuyerDashboard`, `SellerDashboard`, `Login`, `Register`, and `Profile`) to their corresponding Express REST APIs.
5. Protect buyer-only and seller-only routes on both the frontend (`ProtectedRoute`) and backend (`protect` and `authorizeRoles` middleware).
6. Handle loading indicators, success alerts, API errors, and empty states across all pages.
7. Run the end-to-end verification script `test-fullstack.js` to validate registration, login, profile access, tool CRUD, booking creation, dashboards, and role isolation.

## Software Required

- Node.js (v18+) and npm
- MongoDB and Mongoose
- Express.js
- React.js, React Router DOM, and Vite
- JSON Web Tokens (JWT) and bcryptjs
- HTML5, CSS3, and JavaScript (ES6+/JSX)
- Windows PowerShell (local execution)

## Program

The integrated runnable GearShare application lives in `EXP 1/backend/` and `EXP 1/frontend/`. The relevant full-stack integration source files included in this folder are:

- `backend/server.js` — Express entry point, CORS setup, `/api/health`, and route registration.
- `backend/routes/authRoutes.js` — Registration, login, and protected profile endpoints.
- `backend/routes/toolRoutes.js` — Tool listing, details, seller creation, update, and delete endpoints.
- `backend/routes/bookingRoutes.js` — Rental booking creation with server-side duration/total calculation, overlap prevention, and status updates.
- `backend/routes/dashboardRoutes.js` — Role-protected Buyer and Seller dashboard APIs.
- `frontend/src/services/api.js` — Reusable `apiRequest()` helper with automatic JWT header injection and error handling.
- `frontend/src/App.jsx` — React Router routes with `AuthProvider`, `NotificationProvider`, and `ProtectedRoute`.
- `frontend/src/pages/ExploreTools.jsx` — Browse, search, filter, sort, and paginate tools from MongoDB.
- `frontend/src/pages/ToolDetails.jsx` — Individual tool details with seller contact info.
- `frontend/src/pages/RentalBookingForm.jsx` — Booking form with live duration and total amount calculation.
- `frontend/src/pages/BuyerDashboard.jsx` & `frontend/src/pages/SellerDashboard.jsx` — Role-specific dashboards wired to live MongoDB APIs.
- `test-fullstack.js` — Automated full-stack API verification script.

### How to Execute Locally (Windows PowerShell)

```powershell
# Terminal 1: Start backend
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 1\backend"
node server.js

# Terminal 2: Start frontend
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 1\frontend"
npm run dev

# Terminal 3: Run EXP 6 verification script (while backend & MongoDB are running)
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 6"
node test-fullstack.js
```

## Output

### Automated Full-Stack Verification Transcript

Full live test output saved in [images/fullstack-test-results.txt](images/fullstack-test-results.txt) — **11/11 checks passed (`exit=0`)** against live MongoDB (`gearshare`):

- Health check & MongoDB connected
- Seller & Buyer registration with JWT issued
- Protected profile retrieval
- Seller tool creation, update, and deletion
- Buyer restricted from seller-only tool creation (`403`)
- Rental booking created with server-side price calculation (`3 * 350 = 1050`)
- Buyer & Seller dashboards loaded from MongoDB

### Captured Screenshots

![GearShare Full-Stack Home Page](images/fullstack-home.png)
![Login Page](images/login.png)
![Registration Page](images/registration.png)
![Explore Tools](images/explore-tools.png)
![Tool Details](images/tool-details.png)
![Rental Booking Page](images/booking-page.png)
![Buyer Dashboard](images/buyer-dashboard.png)
![Seller Dashboard](images/seller-dashboard.png)

## Result

The React frontend was successfully connected to the Express.js backend and MongoDB database with JWT authentication, role-based access control, loading/error states, and full CRUD integration for tools and bookings. All backend syntax checks and the frontend production build passed.
