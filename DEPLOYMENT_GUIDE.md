# Production Deployment Guide: Urban Air Quality Assistant

This guide outlines the production deployment topology, recommended hosting platforms, security checklists, and environment configuration steps.

---

## 1. Hosting Architecture Evaluation

| Component | Recommended Platform | Alternative Platform | Pricing Tier | Free Tier Limits | Key Advantages |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Frontend SPA** | **Vercel** | Netlify / Cloudflare Pages | Free (Hobby) | 100 GB bandwidth / mo, Unlimited deploys | Built-in edge CDN, automatic HTTPS, zero-config rewrites (`vercel.json`), instant GitHub CI/CD. |
| **Backend API** | **Render** | Railway / Fly.io | Free (Hobby) / $7 mo | 750 free hours / mo, sleeps after 15m inactivity | Native Node.js support, easy secret management, zero-downtime deploys, automatic SSL. |
| **Database** | **MongoDB Atlas** | Self-hosted AWS EC2 | Free (M0 Sandbox) | 512 MB storage, shared RAM, 100 connections | Built-in daily snapshots, zero maintenance, standard connection string, auto-failover. |
| **Teammate ML Microservice** | **Render / Hugging Face Spaces** | Modal / AWS ECS | Free / Pay-as-you-go | Dependent on framework | Decoupled REST gateway (`POST /predict`), isolated compute, fault-isolated by Express proxy. |

> [!NOTE]
> All recommended choices offer generous **Free Tiers ($0.00/month)**. No paid hosting is required to deploy and demonstrate the platform.

---

## 2. Deployment Steps

### Step A: Database (MongoDB Atlas)
1. Log in to [MongoDB Atlas](https://cloud.mongodb.com/).
2. Create or select a free **M0 Sandbox** cluster.
3. In **Network Access**, add IP `0.0.0.0/0` (Allow Access from Anywhere) to permit connections from dynamic cloud platform IPs (Vercel/Render).
4. In **Database Access**, create a user (e.g. `air_admin`) with `readWriteAnyDatabase` privileges.
5. In **Database**, ensure database name is set to `airc_pro`.
6. Obtain connection string format:
   ```
   mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/airc_pro?retryWrites=true&w=majority
   ```

---

### Step B: Backend Deployment (Render)
1. Fork or push repository to GitHub.
2. In [Render Dashboard](https://dashboard.render.com/), click **New +** → **Web Service**.
3. Connect your GitHub repository.
4. Configure service parameters:
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Under **Environment Variables**, set:
   ```env
   NODE_ENV=production
   PORT=10000
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/airc_pro?retryWrites=true&w=majority
   JWT_SECRET=super_secure_random_production_jwt_secret_key_2026
   JWT_EXPIRE=7d
   CORS_ORIGIN=https://<your-vercel-app-name>.vercel.app
   ML_SERVICE_URL=http://localhost:8000/api/v1/predict
   ```
6. Click **Deploy Web Service**.
7. Test the health check endpoint:
   `https://<your-render-app>.onrender.com/api/v1/health`

---

### Step C: Frontend Deployment (Vercel)
1. In [Vercel Dashboard](https://vercel.com/), click **Add New** → **Project**.
2. Import the same repository.
3. In Project Settings:
   - **Framework Preset**: `Create React App`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`
4. Under **Environment Variables**, add:
   ```env
   REACT_APP_API_URL=https://<your-render-app>.onrender.com/api/v1
   ```
5. Click **Deploy**.
6. The `client/vercel.json` already included in this repository handles SPA routing fallback for direct URL links.

---

## 3. Production Smoke-Test Checklist

- [ ] **Homepage & Landing**: Renders hero banner, key statistics, feature highlights, and navigation links.
- [ ] **Dashboard**: Displays real Delhi AQI and criteria pollutants from Open-Meteo with EPA severity badge.
- [ ] **Interactive Map**: Displays station markers with correct coordinates, filter pills, and keyboard selection.
- [ ] **Historical Analytics**: Shows 24h/7d/30d historical timeseries curves and comparative PM2.5/PM10 bar chart.
- [ ] **AI Assistant**: Natural language question processing with live atmospheric context injection.
- [ ] **ML Predictions**: Displays 24h/48h horizon toggle, confidence interval band, or graceful fallback banner if teammate service is offline.
- [ ] **Health & Direct Route Refreshing**: Direct navigation to `/analytics`, `/predictions`, and `/settings` succeeds without 404 errors.
