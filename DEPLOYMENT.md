# DSA-Pathway Vercel Deployment Guide 🚀

This project is configured for **Unified Deployment on Vercel**, hosting both the Python Flask API backend and the React frontend client under a single Vercel project for **free**.

---

## 🗺️ Project Architecture

```mermaid
graph TD
    User([User Browser]) -->|All Requests| Vercel[Vercel Gateway]
    Vercel -->|Static Routes / | ReactSPA[React Frontend <br/> static assets]
    Vercel -->|API Routes /api/*| FlaskAPI[Flask API <br/> Serverless Function]
    FlaskAPI -->|Data Read/Write| MongoDB[(MongoDB Atlas)]
    FlaskAPI -->|AI Queries| Perplexity[Perplexity AI API]
```

---

## ⚙️ How Vercel Setup Works

1. **`vercel.json` (Root)**: Configures Vercel to compile your [api/index.py](file:///c:/Users/deves/Desktop/Projects/Algorithms%20visulizer%20and%20concept%20builder/DSA-Pathway/api/index.py) using the `@vercel/python` builder, and compile the [frontend/package.json](file:///c:/Users/deves/Desktop/Projects/Algorithms%20visulizer%20and%20concept%20builder/DSA-Pathway/frontend/package.json) using the `@vercel/static-build` builder.
2. **Same-Origin API Requests**: In production, the React frontend makes relative calls to `/api/*` on the same host, which is routed directly to the Flask serverless function, bypassing CORS completely.

---

## ⚠️ Important Limitation: Local Code Running

> [!WARNING]
> Because Vercel deploys your Flask app inside a **read-only serverless environment** (Lambda container), the **Local Code Runner** feature (`/api/run-code` endpoint) will **not** be able to execute user code in C++, C, Go, Java, TypeScript, etc., as those compilers and runtimes are not installed in the Vercel execution environment.
>
> All core features like **User Auth**, **AI Intuition Analysis**, **Spaced Repetition Review**, and **Concept Explorer** will work perfectly. If you require the local code runner execution compiler, you must deploy the backend to a dedicated container host (like Render Web Service or Railway) instead.

---

## 🚀 Steps to Deploy on Vercel

1. **Push Changes to GitHub**:
   Ensure you commit the new [vercel.json](file:///c:/Users/deves/Desktop/Projects/Algorithms%20visulizer%20and%20concept%20builder/DSA-Pathway/vercel.json) and [api/index.py](file:///c:/Users/deves/Desktop/Projects/Algorithms%20visulizer%20and%20concept%20builder/DSA-Pathway/api/index.py) files.

2. **Import Project to Vercel**:
   * Go to the [Vercel Dashboard](https://vercel.com/) and click **Add New... → Project**.
   * Import your GitHub repository.
   * Vercel will automatically detect the configuration in `vercel.json`. Leave the framework preset as **Other**.

3. **Configure Environment Variables**:
   Under **Settings → Environment Variables** on Vercel, add the following variables:
   
   | Name | Value |
   | :--- | :--- |
   | `FLASK_ENV` | `production` |
   | `PERPLEXITY_API_KEY` | Your Perplexity AI API key |
   | `PERPLEXITY_MODEL` | `sonar` |
   | `MONGODB_URI` | Your MongoDB Atlas connection URI |
   | `MONGODB_DB_NAME` | `dsa_pathway` |
   | `JWT_SECRET` | A secure random string to sign user auth tokens |

4. **Deploy**:
   Click **Deploy**. Vercel will build both your static React assets and the Python backend serverless function!
