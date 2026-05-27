# DSA-Pathway Split Deployment Guide 🚀

This guide explains how to deploy the **Flask Backend API** on **Render** (free tier Web Service) and the **React Frontend** on **Vercel** (free tier Static Site).

---

## 🗺️ Split Architecture

```mermaid
graph TD
    User([User Browser]) -->|Loads Client| Vercel[Vercel Static Site]
    User -->|API Requests /api/*| Render[Render Web Service]
    Render -->|Read/Write| MongoDB[(MongoDB Atlas)]
    Render -->|AI Prompts| Perplexity[Perplexity AI API]
```

---

## 📦 Step 1: Deploy the Backend on Render

Deploying the backend to Render gives you a persistent runtime that supports running compilers/interpreters for the code runner.

1. Go to the [Render Dashboard](https://dashboard.render.com/) and click **New + → Web Service**.
2. Connect your GitHub repository.
3. Configure the service settings:
   * **Name**: `dsa-pathway-api`
   * **Runtime**: `Python`
   * **Build Command**: `pip install -r requirements.txt`
   * **Start Command**: `gunicorn app:app --bind 0.0.0.0:$PORT`
   * **Instance Type**: `Free`
4. Add the following **Environment Variables** in Render:
   * `FLASK_ENV`: `production`
   * `PERPLEXITY_API_KEY`: Your Perplexity AI API Key
   * `PERPLEXITY_MODEL`: `sonar`
   * `MONGODB_URI`: Your MongoDB Atlas URI (ensure it is active)
   * `MONGODB_DB_NAME`: `dsa_pathway`
   * `JWT_SECRET`: A secure random string
5. Click **Create Web Service**.
6. Once deployed, copy your backend URL (e.g., `https://dsa-pathway-api.onrender.com`).

---

## ⚛️ Step 2: Deploy the Frontend on Vercel

Vercel is the best platform to host Vite React static websites.

1. Go to the [Vercel Dashboard](https://vercel.com/) and click **Add New... → Project**.
2. Import your GitHub repository.
3. **Crucial Settings Configuration**:
   * **Root Directory**: Click *Edit* and select the **`frontend`** folder. (This tells Vercel to only build the React code and ignore the Python root files).
   * **Framework Preset**: Should automatically detect **Vite**.
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
4. Expand the **Environment Variables** section and add:
   * **Key**: `VITE_API_URL`
   * **Value**: `https://your-backend-service-url.onrender.com` (Use the Render URL you copied in Step 1)
5. Click **Deploy**. Vercel will compile the React code and link it to your backend!

---

## 🧪 Local Testing Checklist

If you want to run the project locally before deploying:

1. **Activate Environment and Start Backend**:
   ```powershell
   .\.venv\Scripts\python.exe app.py
   ```
   *Note: If your MongoDB Atlas cluster has expired or is down, the console will print a warning and fallback to a **local JSON database** in the `data/` folder automatically.*

2. **Start Frontend Dev Server**:
   ```powershell
   cd frontend
   npm run dev
   ```
   *Visit `http://localhost:3000` to interact with the local application.*
