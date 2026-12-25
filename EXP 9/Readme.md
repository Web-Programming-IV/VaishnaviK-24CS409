# EXPERIMENT 09

## Title

Advanced Data Operations with MongoDB

## Aim

To perform advanced database operations using MongoDB and Mongoose — including multi-criteria search, filtering, sorting, pagination, indexing, and aggregation pipelines — in the GearShare application.

## Algorithm

1. Add MongoDB indexes on frequently queried fields in `Tool` (`name`, `category`, `availability`, `location`, `rentalPrice`, `sellerId`, `createdAt`) and `Booking` (`buyerId`, `sellerId`, `toolId`, `bookingStatus`, `startDate`, `endDate`).
2. Extend `GET /api/tools` with validated query parameters for `search`, `category`, `location`, `availability`, `sellerId`, `minPrice`, `maxPrice`, `sort` (`latest`, `price_asc`, `price_desc`, `oldest`), `page`, and `limit`.
3. Reject invalid filter inputs (such as negative prices, `minPrice > maxPrice`, invalid categories, or invalid page numbers) with HTTP `400`.
4. Implement pagination using `countDocuments()`, `skip()`, and `limit()` and return `totalCount`, `page`, `limit`, `totalPages`, `hasNextPage`, and `hasPrevPage`.
5. Implement MongoDB aggregation pipelines (`aggregate()` with `$match`, `$group`, `$lookup`, `$project`, and `$sort`) in `GET /api/tools/stats/summary`, `GET /api/buyer/dashboard`, and `GET /api/seller/dashboard`.
6. Update `ExploreTools.jsx` with **Min Price**, **Max Price**, **Sort**, **Category**, **Location**, **Availability**, and **Pagination** controls.
7. Update `BuyerDashboard.jsx` and `SellerDashboard.jsx` to display live aggregated MongoDB statistics.
8. Run `test-advanced-mongo.js` to validate pagination, sorting, invalid filter handling, and aggregation output.

## Software Required

- MongoDB and Mongoose
- Express.js and Node.js
- React.js and Vite
- HTML5, CSS3, and JavaScript (ES6+/JSX)
- Windows PowerShell

## Program

Key source files included in this folder (mirroring the integrated app in `EXP 1/backend/` and `EXP 1/frontend/`):

- `backend/models/Tool.js` — Tool schema with compound and single-field indexes for fast querying.
- `backend/models/Booking.js` — Booking schema with indexes for dashboard aggregations and overlap checks.
- `backend/routes/toolRoutes.js` — Advanced search, filtering, validation, sorting, pagination, and `GET /api/tools/stats/summary` aggregation pipeline.
- `backend/routes/dashboardRoutes.js` — Buyer and Seller dashboard statistics calculated using MongoDB `aggregate()` pipelines (`$match`, `$group`, `$project`).
- `frontend/src/pages/ExploreTools.jsx` — Interactive search, category/location/availability/price-range filters, sorting, and pagination bar.
- `frontend/src/pages/BuyerDashboard.jsx` — Aggregated buyer stats (Total, Pending, Accepted, Active, Completed, Upcoming Returns).
- `frontend/src/pages/SellerDashboard.jsx` — Aggregated seller stats (Total Tools, Available Tools, Pending Requests, Accepted Bookings, Completed, Total Earnings).
- `test-advanced-mongo.js` — Verification script for pagination, sorting, filter validation, and aggregation endpoints.

### How to Execute Locally (Windows PowerShell)

```powershell
# While backend & MongoDB are running
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 9"
node test-advanced-mongo.js
```

## Output

### Automated Advanced MongoDB Verification Transcript

Full live test output saved in [images/advanced-mongo-test-results.txt](images/advanced-mongo-test-results.txt) — **7/7 checks passed (`exit=0`)**:

- Pagination metadata returned (`page`, `limit`, `totalCount`, `totalPages`)
- Sorting by price ascending (`price_asc`) and descending (`price_desc`) verified
- Invalid price range (`minPrice > maxPrice`), invalid category, and invalid page number (`0`) rejected with `400`
- Aggregation endpoint (`/api/tools/stats/summary`) returned live snapshot: `{"totalTools":6,"minPrice":9,"maxPrice":450,"avgPrice":268}`

### Captured Screenshots

![Tool Search Results](images/tool-search.png)
![Category Filter](images/category-filter.png)
![Price Sorting (Low to High)](images/price-sorting.png)
![Buyer Dashboard Aggregated Statistics](images/buyer-statistics.png)
![Seller Dashboard Aggregated Statistics](images/seller-statistics.png)

### Optional Additional Screenshots

- `images/location-filter.png` & `images/price-filter.png` & `images/pagination.png` *(all verified in `test-advanced-mongo.js`)*

## Result

Advanced MongoDB operations including indexing, multi-field search, validated filtering, sorting, pagination, and aggregation pipelines were successfully implemented and connected to the GearShare React interface.
