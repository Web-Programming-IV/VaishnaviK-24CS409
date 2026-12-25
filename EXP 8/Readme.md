# EXPERIMENT 08

## Title

Integrating MongoDB with React for Data Display

## Aim

To retrieve data from MongoDB through Express.js APIs and display it dynamically in the React frontend.

## Algorithm

1. Connect Express to MongoDB using Mongoose (`backend/config/db.js`).
2. Define structured Mongoose schemas for `Tool`, `Booking`, `User`, and `Notification`.
3. Expose REST API endpoints (`GET /api/tools`, `GET /api/tools/category/:category`, `GET /api/tools/:id`, `GET /api/buyer/dashboard`, `GET /api/seller/dashboard`, `GET /api/notifications`, and `GET /api/auth/profile`) using `populate()` to join related user and tool documents.
4. Fetch data dynamically inside React components using `useState`, `useEffect`, and `useCallback` via `apiRequest()`.
5. Render loading indicators while fetching, friendly error messages when requests fail, and empty-state prompts when MongoDB returns no records.
6. Refresh displayed data automatically after create, update, delete, or real-time Socket.IO notification events.
7. Run `test-mongodb-display.js` to confirm dynamic retrieval and invalid ObjectId handling.

## Software Required

- MongoDB and Mongoose
- Express.js and Node.js
- React.js, React Router DOM, and Vite
- HTML5, CSS3, and JavaScript (ES6+/JSX)
- Windows PowerShell

## Program

All records displayed in GearShare come dynamically from MongoDB (no hardcoded arrays replacing database data). Relevant files copied into this folder:

- `backend/config/db.js` — Reusable Mongoose connection helper.
- `backend/models/Tool.js`, `backend/models/Booking.js`, `backend/models/Notification.js` — Data schemas and validation rules.
- `backend/routes/toolRoutes.js` — Dynamic tool list, category filtering, and single-tool lookup APIs.
- `backend/routes/dashboardRoutes.js` — Buyer and Seller MongoDB dashboard endpoints.
- `frontend/src/components/ToolCard.jsx` — Reusable responsive card for displaying tool documents.
- `frontend/src/pages/ExploreTools.jsx` — Displays all tools and category-wise tools from MongoDB.
- `frontend/src/pages/ToolDetails.jsx` — Displays full tool and seller details retrieved by MongoDB ObjectId.
- `frontend/src/pages/BuyerDashboard.jsx` — Displays buyer bookings, status badges, and notification history.
- `frontend/src/pages/SellerDashboard.jsx` — Displays seller uploaded tools, booking requests, and notification history.
- `frontend/src/pages/Profile.jsx` — Displays authenticated user profile information.
- `test-mongodb-display.js` — Verification script for MongoDB display endpoints.

### How to Execute Locally (Windows PowerShell)

```powershell
# Seed sample data (optional, one-time)
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 1\backend"
npm run seed

# While backend is running, verify display endpoints
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 8"
node test-mongodb-display.js
```

## Output

### Automated MongoDB Data Display Verification Transcript

Full live test output saved in [images/mongodb-display-test-results.txt](images/mongodb-display-test-results.txt) — **4/4 checks passed (`exit=0`)**:

- All tools retrieved dynamically from MongoDB
- Category-wise tools (`Power Tools`) retrieved from MongoDB
- Individual tool details retrieved with seller info
- Invalid MongoDB ObjectId handled gracefully (`400`)

### Captured Screenshots

![Tools Retrieved from MongoDB](images/mongodb-tools.png)
![Category-wise Tool Display](images/category-display.png)
![Individual Tool Details](images/tool-details.png)
![Seller Inventory Table](images/seller-inventory.png)
![Buyer Bookings Table](images/buyer-bookings.png)
![Seller Booking Requests Table](images/seller-booking-requests.png)
![User Profile from MongoDB](images/user-profile.png)

## Result

GearShare successfully integrates MongoDB with React via Express REST APIs. Tools, category listings, seller inventories, buyer bookings, profiles, and notification histories are fetched dynamically with proper loading, error, and empty-state handling.
