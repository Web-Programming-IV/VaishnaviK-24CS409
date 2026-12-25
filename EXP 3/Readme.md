# EXPERIMENT 03

## Title
Building the Frontend with React – GearShare Marketplace, Dashboards & Rental Tracking

## Aim
To develop an interactive **GearShare** React frontend using functional components, hooks (`useState`, `useEffect`, `useMemo`, `useCallback`), React Router, and Fetch API integration with the Express + MongoDB backend for tool discovery, rental booking, and buyer/seller management.

## Algorithm
1. Configure a shared API client (`services/api.js`) supporting `VITE_API_BASE_URL` and automatic Bearer JWT attachment.
2. Build reusable GearShare components (`Navbar.jsx`, `Footer.jsx`, `ToolCard.jsx`, `StatusBadge.jsx`) styled in GearShare's green-and-white theme (`#174D38`, `#17352A`, `#18804E`, `#FFFFFF`).
3. Implement **Explore Tools** (`ExploreTools.jsx`) fetching live records from `GET /api/tools` with search by tool name/location, category pills, availability filter, max price filter, and price sorting.
4. Implement **Tool Details** (`ToolDetails.jsx`) fetching `GET /api/tools/:id` to display specifications, seller contact details, availability, and a **Rent Now** action.
5. Implement **Rental Booking Form** (`RentalBookingForm.jsx`) to select a tool and rental dates, compute rental days and total amount (`days × rentalPrice`), prevent invalid dates/unavailable tools, and submit `POST /api/bookings`.
6. Implement **Buyer Dashboard** (`BuyerDashboard.jsx`) and **Seller Dashboard** (`SellerDashboard.jsx`) supporting booking cancellation, tool CRUD (`POST`/`PUT`/`DELETE /api/tools`), rental request approval/rejection, 7-status tracking (`Booking Requested` → `Booking Accepted` → `Rental Active` → `Return Pending` → `Completed`, `Rejected`, `Cancelled`), and earnings calculation.

## Software Required
- **Frontend:** React (`^19.3.1`), React Router DOM (`^7.18.7`), Vite (`^8.4.3`), Fetch API
- **Backend & Database:** Integrated GearShare Express + MongoDB backend (`EXP 1/backend/`, port `5000`)

## Program

### Key Source Files

**Experiment 03 Source Files (`EXP 3/src/`):**
- `EXP 3/src/pages/ExploreTools.jsx` – Search, category/price/availability filtering, and price sorting
- `EXP 3/src/pages/ToolDetails.jsx` – Tool detail view with seller info and Rent Now action
- `EXP 3/src/pages/RentalBookingForm.jsx` – Rental date calculation and booking submission
- `EXP 3/src/pages/BuyerDashboard.jsx` – Buyer rental stats, history, and cancellation
- `EXP 3/src/pages/SellerDashboard.jsx` – Seller tool CRUD, rental request actions, status tracking, and earnings
- `EXP 3/src/components/` (`Navbar.jsx`, `Footer.jsx`, `ToolCard.jsx`, `StatusBadge.jsx`), `EXP 3/src/services/api.js`, `EXP 3/src/styles/gearshare-pages.css`

**Shared Integrated Frontend (`EXP 1/frontend/src/`):**
- `EXP 1/frontend/src/App.jsx`, `pages/`, `components/`, `services/api.js`, `styles/gearshare-pages.css` (serves the integrated application on `http://localhost:5173`)

### Local Execution Commands (Windows PowerShell)
```powershell
# Terminal 1 – Backend (port 5000)
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 1\backend"
npm run seed
node server.js

# Terminal 2 – Frontend (port 5173)
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 1\frontend"
npm run dev
```
Open `http://localhost:5173` in your browser.

## Output
- **End-to-End Integrated Marketplace, Booking, 7-Status Tracking & Dashboard API Verification:** [images/integrated-flow-test.txt](images/integrated-flow-test.txt)
- **Explore Tools:**
  ![GearShare Explore Tools](images/explore-tools.png)
- **Tool Details:**
  ![GearShare Tool Details](images/tool-details.png)
- **Rental Booking Form:**
  ![GearShare Booking Form](images/booking-form.png)
- **Buyer Dashboard:**
  ![GearShare Buyer Dashboard](images/buyer-dashboard.png)
- **Seller Dashboard:**
  ![GearShare Seller Dashboard](images/seller-dashboard.png)

## Result
The interactive GearShare React pages (`ExploreTools`, `ToolDetails`, `RentalBookingForm`, `BuyerDashboard`, `SellerDashboard`) and reusable components were implemented, integrated into the GearShare frontend, compiled via `vite build`, and verified end-to-end against the live Express + MongoDB APIs.
