# DSA-Pathway Split Deployment Guide 🚀

This project is configured for **Split Hosting**, which separates the Flask backend API from the React frontend SPA. This is the recommended architecture for performance, scalability, and ease of maintenance.

---

## 🗺️ Architecture Overview

```mermaid
graph TD
    User([User Browser]) -->|React SPA | Frontend[Frontend Static Host <br/> Vercel / Netlify / Render Static]
    User -->|API Requests /api/*| Backend[Backend Web Service <br/> Render / Railway]
    Backend -->|Data Persistence| DB[(MongoDB Atlas)]
    Backend -->|AI Evaluations| Perplexity[Perplexity AI API]
```

---

## 🛠️ Prerequisites

Before deploying, ensure you have:
1. A **GitHub repository** containing this code.
2. A **MongoDB Atlas** cluster connection string.
3. A **Perplexity AI API Key** (from your [Perplexity Dashboard](https://www.perplexity.ai/settings/api)).
4. A **JWT Secret Key** (any long random string used to sign user session tokens).

---

## ⚡ Option A: One-Click Render Blueprint (Recommended)

The repository includes a [render.yaml](file:///c:/Users/deves/Desktop/Projects/Algorithms%20visulizer%20and%20concept%20builder/DSA-Pathway/render.yaml) blueprint that configures both the backend and frontend services on Render simultaneously.

### Steps:
1. Go to the [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** → **Blueprint**.
3. Connect your GitHub repository.
4. Render will read the `render.yaml` configuration and prompt you to fill in the required environment variables:
   * **`PERPLEXITY_API_KEY`**: Your Perplexity API Key.
   * **`MONGODB_URI`**: Your MongoDB connection string.
   * **`JWT_SECRET`**: Your custom JWT secret.
   * **`VITE_API_URL`**: Set this to the live URL of your deployed backend service (e.g., `https://dsa-pathway-api.onrender.com`).
5. Click **Apply**. Render will automatically provision:
   * A Python Web Service named `dsa-pathway-api`.
   * A Static Site named `dsa-pathway-frontend`.

---

## 📦 Option B: Manual Split Deployment

If you prefer to deploy the frontend and backend to different platforms (e.g., Backend on Render and Frontend on Vercel), follow these manual steps:

### 1. Deploy the Backend (Flask API)
You can deploy the backend to **Render**, **Railway**, or **Heroku**.

* **Service Type**: Web Service (Python / Docker)
* **Build Command**: `pip install -r requirements.txt`
* **Start Command**: `gunicorn app:app --bind 0.0.0.0:$PORT`
* **Environment Variables**:
  * `FLASK_ENV=production`
  * `PERPLEXITY_API_KEY=your_key_here`
  * `MONGODB_URI=your_mongodb_uri`
  * `MONGODB_DB_NAME=dsa_pathway`
  * `JWT_SECRET=your_jwt_secret`

*Note down your backend URL (e.g., `https://dsa-pathway-api.onrender.com`).*

---

### 2. Deploy the Frontend (React Client)
Deploy the `frontend` folder to **Vercel**, **Netlify**, or **Render Static Site**.

* **Root Directory**: `frontend` (Ensure this is set if deploying to Vercel/Netlify)
* **Build Command**: `npm run build`
* **Publish/Output Directory**: `dist`
* **Environment Variables**:
  * `VITE_API_URL=https://your-backend-service-url.onrender.com` (Use the URL noted from the backend deployment)

---

## 🧪 Local Testing Before Deploying

You can run both services locally to ensure everything works before pushing to production:

### 1. Run the MongoDB Connection Test
```powershell
python test_mongo_connection.py
```

### 2. Start the Backend API
```powershell
python app.py
```
*Backend will run on `http://localhost:5000`.*

### 3. Start the Frontend
```powershell
cd frontend
npm install
npm run dev
```
*Frontend will run on `http://localhost:3000`.*

---

## 🐛 Troubleshooting

* **CORS Errors**: The backend is configured to accept incoming requests from all origins (`*`) by default. If you need to restrict this in production, update the `CORS` initialization block in [app.py](file:///c:/Users/deves/Desktop/Projects/Algorithms%20visulizer%20and%20concept%20builder/DSA-Pathway/app.py).
* **Missing Environment Variables**: If the backend fails to boot, inspect your service logs to ensure `MONGODB_URI` and `PERPLEXITY_API_KEY` are successfully loaded.
