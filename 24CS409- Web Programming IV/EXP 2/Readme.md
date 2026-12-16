# EXPERIMENT 02

## Title
Building REST APIs with Express.js and MongoDB – GearShare Tool & Booking APIs

## Aim
To design and implement RESTful APIs using Express.js and MongoDB (via Mongoose) inside the integrated GearShare backend (`EXP 1/backend/`) for managing Users, Tools, and Rental Bookings with input validation, ObjectId verification, missing-record checks, and structured JSON error responses.

## Algorithm
1. Reuse the integrated Express + Mongoose backend in `EXP 1/backend/` (`PORT=5000`, `MONGO_URI=mongodb://127.0.0.1:27017/gearshare`).
2. Update and define the three Mongoose schemas:
   - `EXP 1/backend/models/User.js` – Stores `fullName`, `email`, `password` (hashed with `bcryptjs`), `mobileNumber`, `role` (`Buyer` / `Seller`), `address`, and `location`.
   - `EXP 1/backend/models/Tool.js` – Stores `name`, `description`, `category`, `rentalPrice`, `location`, `imageUrl`, `availability`, and `sellerId` (ref `User`).
   - `EXP 1/backend/models/Booking.js` – Stores `toolId`, `buyerId`, `sellerId`, `startDate`, `endDate`, `numberOfDays`, `totalAmount`, and `bookingStatus` (7 tracking statuses).
3. Implement CRUD REST routes for Tools in `EXP 1/backend/routes/toolRoutes.js`:
   - `POST /api/tools`, `GET /api/tools`, `GET /api/tools/category/:category`, `GET /api/tools/:id`, `PUT /api/tools/:id`, `DELETE /api/tools/:id`.
4. Implement CRUD REST routes for Bookings in `EXP 1/backend/routes/bookingRoutes.js`:
   - `POST /api/bookings` (validates date order, tool availability, overlapping active bookings, and calculates `numberOfDays` & `totalAmount`), `GET /api/bookings`, `GET /api/bookings/:id`, `PUT /api/bookings/:id`, `DELETE /api/bookings/:id`.
5. Add centralized 404 and Mongoose error-handling middleware in `EXP 1/backend/middleware/errorHandler.js` and mount all routes in `EXP 1/backend/server.js`.
6. Seed clean sample records using `EXP 1/backend/seed.js` and test every endpoint against MongoDB.

## Software Required
- **Database:** MongoDB (`mongodb://127.0.0.1:27017/gearshare`) with Mongoose (`^9.13.5`)
- **Backend:** Node.js (`v24.13.1`), Express.js (`^5.3.0`), `bcryptjs` (`^3.0.3`), CORS (`^2.8.6`), dotenv (`^18.0.10`)
- **API Client:** Postman / Node `fetch` / PowerShell

## Program

### Key Source Files

**Experiment 02 Source Files (`EXP 2/`):**
- `EXP 2/config/db.js` – MongoDB Mongoose connection helper
- `EXP 2/models/User.js`, `EXP 2/models/Tool.js`, `EXP 2/models/Booking.js` – Mongoose schemas
- `EXP 2/controllers/toolController.js` & `EXP 2/controllers/bookingController.js` – REST API controller handlers
- `EXP 2/routes/toolRoutes.js` & `EXP 2/routes/bookingRoutes.js` – Express routers for `/api/tools` and `/api/bookings`
- `EXP 2/middleware/errorHandler.js` – Centralized 404 and JSON error middleware
- `EXP 2/test-apis.js` – Automated HTTP verification script

**Shared Integrated Backend (`EXP 1/backend/`):**
- `EXP 1/backend/server.js`, `models/`, `routes/`, `middleware/errorHandler.js`, `seed.js` (serves the live integrated GearShare backend on `http://localhost:5000`)

### Execution & Testing Commands (Windows PowerShell)
```powershell
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 1\backend"
npm install
npm run seed
node server.js
```
Test endpoints against `http://localhost:5000`:
- `POST /api/tools`, `GET /api/tools`, `GET /api/tools/category/Power%20Tools`, `GET /api/tools/:id`, `PUT /api/tools/:id`, `DELETE /api/tools/:id`
- `POST /api/bookings`, `GET /api/bookings`, `GET /api/bookings/:id`, `PUT /api/bookings/:id`, `DELETE /api/bookings/:id`

## Output
- **HTTP API and MongoDB test transcript:** [images/api-test-results.txt](images/api-test-results.txt)
- **Backend health and MongoDB connection response:**
  ![GearShare API health and MongoDB connection](images/api-health.png)
- **Invalid MongoDB ObjectId API response (HTTP 400):**
  ![Invalid ObjectId API response](images/api-invalid-object-id.png)
- **Tools loaded from the MongoDB-backed `/api/tools` endpoint:**
  ![MongoDB-backed tools output](images/mongodb-tools-data-verification.png)

## Result
The GearShare RESTful APIs for User, Tool, and Rental Booking management were implemented inside the integrated Express + MongoDB backend (`EXP 1/backend/`) and verified through live HTTP tests covering CRUD operations, category filtering, date overlap detection, invalid ObjectId handling (`400`), missing records (`404`), and payload validation.
