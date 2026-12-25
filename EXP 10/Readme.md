# EXPERIMENT 10

## Title

Deployment of MERN Application on Cloud

## Aim

To prepare the GearShare MERN application for cloud deployment on Vercel (frontend), Render (backend), and MongoDB Atlas (database) with production builds, environment-based configuration, and safe deployment documentation.

## Algorithm

1. Configure environment-based backend API URL handling in the React frontend (`VITE_API_BASE_URL`) and SPA fallback rewrites in `frontend/vercel.json`.
2. Add WebSocket proxying (`/socket.io`) in `frontend/vite.config.js` for local development parity.
3. Configure the Express backend (`backend/server.js`) to use the host-assigned `PORT`, comma-separated `CORS_ORIGIN`, private `JWT_SECRET`, and `MONGO_URI` from environment variables.
4. Create a safe Render deployment blueprint (`backend/render.yaml`) using `sync: false` for sensitive secrets so credentials are never committed.
5. Verify safe `.env.example` templates exist for both frontend and backend and confirm `.env` is ignored by Git.
6. Run the production Vite build (`npm run build`) and verify zero build errors.
7. Run `check-deployment.js` to confirm all deployment artifacts are in place.
8. Follow the cloud deployment checklist below when authorized to publish.

## Software Required

- Node.js (v18+) and npm
- Vite (production bundler)
- Git and GitHub
- MongoDB Atlas (cloud database)
- Render (backend hosting)
- Vercel (frontend hosting)
- Windows PowerShell

## Program

This project is **prepared locally for future cloud deployment** (it has **not** been deployed or published). Relevant configuration files included in this folder:

- `frontend/vercel.json` — SPA rewrite rule so React Router paths resolve to `index.html`.
- `frontend/.env.example` — Placeholder for `VITE_API_BASE_URL`.
- `frontend/vite.config.js` — Local dev proxy for `/api` and `/socket.io` (WebSockets).
- `backend/render.yaml` — Render Web Service blueprint with safe `sync: false` secret entries.
- `backend/.env.example` — Safe placeholder template for `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CORS_ORIGIN`.
- `backend/server.js` — Production-ready Express + Socket.IO entry point.
- `check-deployment.js` — Automated local readiness check script.

### Cloud Deployment Guide (When Ready to Publish)

1. **MongoDB Atlas (Database)**
   - Create a free M0 cluster on MongoDB Atlas.
   - Create a database user with a strong password.
   - In **Network Access**, allow access from Render's outbound IPs (or `0.0.0.0/0` for student demo projects).
   - Copy the SRV connection string (`mongodb+srv://<username>:<password>@<cluster>.mongodb.net/gearshare?retryWrites=true&w=majority`).
   - **Never commit this URI or password to Git.**

2. **Render (Express + Socket.IO Backend)**
   - Create a new **Web Service** connected to your GitHub repository.
   - Set **Root Directory** to `24CS409- Web Programming IV/EXP 1/backend`.
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
   - Add environment variables: `MONGO_URI`, `JWT_SECRET` (long random string), `JWT_EXPIRES_IN=7d`, `CORS_ORIGIN=<your-vercel-url>`.

3. **Vercel (React + Vite Frontend)**
   - Import your GitHub repository in Vercel.
   - Set **Root Directory** to `24CS409- Web Programming IV/EXP 1/frontend`.
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - Add environment variable: `VITE_API_BASE_URL=<your-render-backend-url>`.
   - Redeploy so Vite bakes the production URL into the bundle, then update `CORS_ORIGIN` on Render with the final Vercel URL.

4. **Common Deployment Errors & Fixes**
   - **CORS error in browser:** Ensure `CORS_ORIGIN` on Render exactly matches the Vercel origin (no trailing slash).
   - **404 on refreshing `/tools` or `/buyer/dashboard`:** Confirm `vercel.json` rewrite rule is deployed.
   - **MongoDB connection timeout:** Check Atlas Network Access IP allowlist and verify special characters in the DB password are URL-encoded.
   - **Socket.IO fails to connect in production:** Ensure `VITE_API_BASE_URL` points to the HTTPS Render URL and Render Web Service plan is awake.

### Local Build & Readiness Commands (Windows PowerShell)

```powershell
# Build frontend for production
npm --prefix "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 1\frontend" run build

# Run deployment readiness check
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 10"
node check-deployment.js
```

## Output

Verified locally — full transcript saved in [images/deployment-readiness-results.txt](images/deployment-readiness-results.txt):

- `vite build` completed successfully in **864ms**:
  - `dist/index.html` — `0.47 kB`
  - `dist/assets/index-*.css` — `20.07 kB`
  - `dist/assets/index-*.js` — `359.51 kB`
- `node check-deployment.js` passed all **6/6** checks:
  - Frontend `dist/index.html` built
  - Frontend `vercel.json` present
  - Frontend `.env.example` present
  - Backend `render.yaml` present
  - Backend `.env.example` present
  - Backend `.env.example` uses safe placeholder JWT secret

### Captured Screenshots

![Backend Health & MongoDB Connection Response](images/api-health-response.png)

### Optional Terminal/Config Captures

- `images/production-build.png` — `npm run build` terminal output
- `images/deployment-config.png` — `render.yaml` and `vercel.json` files
- `images/environment-example.png` — Safe `.env.example` placeholder files
- `images/deployment-readiness.png` — `node check-deployment.js` terminal output

*(Live deployment URLs and screenshots will be added only after deployment is explicitly authorized and completed.)*

## Result

The GearShare MERN application is fully prepared for cloud deployment with a clean production build, safe environment templates, Render blueprint, Vercel SPA routing config, and comprehensive step-by-step deployment documentation.
