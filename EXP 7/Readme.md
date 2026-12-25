# EXPERIMENT 07

## Title

Real-Time Web Application using WebSockets

## Aim

To implement real-time communication in the GearShare application using WebSockets and Socket.IO for instant booking notifications.

## Algorithm

1. Install `socket.io` in `EXP 1/backend/` and `socket.io-client` in `EXP 1/frontend/`.
2. Create the `Notification` Mongoose schema (`backend/models/Notification.js`) to persist notifications in MongoDB.
3. Wrap the Express app inside an HTTP server in `EXP 1/backend/server.js` and initialize Socket.IO via `backend/socket.js`.
4. Authenticate every Socket.IO handshake using the user's JWT token and join the socket to a private room named `user:<userId>`.
5. Emit `booking_created` to the seller when a buyer creates a booking, and emit `booking_accepted`, `booking_rejected`, or `booking_status_updated` to the buyer when the seller updates booking status.
6. Also emit `notification_received` alongside persisting each notification in MongoDB so unrelated users never receive private notifications.
7. Provide REST endpoints in `backend/routes/notificationRoutes.js` to fetch notification history, retrieve unread counts, and mark notifications as read.
8. Create `NotificationContext.jsx` and `NotificationBell.jsx` on the React frontend to listen for real-time events, update the unread badge and dropdown panel immediately, display a live toast banner, and auto-refresh dashboards.

## Software Required

- Node.js (v18+) and npm
- MongoDB and Mongoose
- Express.js and `http` module
- Socket.IO (`socket.io` and `socket.io-client`)
- React.js (Context API & Hooks) and Vite
- JSON Web Tokens (JWT)
- Windows PowerShell

## Program

The integrated real-time notification system is wired into `EXP 1/backend/` and `EXP 1/frontend/`. Copies of the key source files are placed in this folder:

- `backend/socket.js` — JWT-authenticated Socket.IO server, private user rooms (`user:<userId>`), and `createAndEmitNotification()`.
- `backend/models/Notification.js` — Mongoose schema storing recipient, sender, booking, tool, event type, title, message, status, and `isRead`.
- `backend/routes/notificationRoutes.js` — `GET /api/notifications`, `PUT /api/notifications/:id/read`, `PUT /api/notifications/read-all`, and `DELETE /api/notifications/:id`.
- `backend/routes/bookingRoutes.js` — Emits real-time events on booking creation, acceptance, rejection, cancellation, and status updates.
- `frontend/src/context/NotificationContext.jsx` — Manages Socket.IO client lifecycle, persisted history, unread count, live toast state, and cleanup on logout/unmount.
- `frontend/src/components/NotificationBell.jsx` — Navbar bell button with unread badge, Live/Offline status indicator, and mark-as-read controls.
- `frontend/src/components/Navbar.jsx` — Renders `<NotificationBell />` for authenticated users.
- `test-realtime.js` — Automated test verifying Socket.IO auth, real-time delivery, unrelated-user isolation, MongoDB persistence, and mark-as-read endpoints.

### How to Execute Locally (Windows PowerShell)

```powershell
# Ensure backend is running (EXP 1/backend: node server.js) and MongoDB is active
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 7"
node test-realtime.js
```

## Output

### Automated Real-Time Socket.IO Verification Transcript

Full live test output saved in [images/realtime-test-results.txt](images/realtime-test-results.txt) — **8/8 checks passed (`exit=0`)** against live MongoDB and Socket.IO:

- Authenticated Socket.IO connections established (Seller, Buyer, Unrelated user)
- Seller received real-time `booking_created` event
- Buyer received real-time `booking_accepted` event
- Buyer received real-time `booking_rejected` event
- Unrelated user did NOT receive private booking notifications
- Notification history & `unreadCount` persisted in MongoDB
- Single notification marked as read & all notifications marked as read

### Captured Screenshots

![Socket.IO Live Connection](images/socket-connection.png)
![Seller Real-Time Booking Request Notification](images/seller-notification.png)
![Buyer Real-Time Booking Accepted Notification](images/booking-accepted.png)
![Persisted Notification History](images/notification-history.png)

### Optional Additional Screenshots

- `images/booking-rejected.png` — UI screenshot of a rejected booking notification *(already verified via `test-realtime.js`)*

## Result

Real-time WebSocket communication was successfully integrated into GearShare using Socket.IO. Authenticated buyers and sellers receive instant, isolated booking notifications without page refresh, with full persistence and unread tracking in MongoDB.
