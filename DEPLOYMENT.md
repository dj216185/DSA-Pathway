# DSA-Pathway Deployment Guide

## Render Deployment (Single Service)

This project is configured for single-service deployment on Render, where Flask serves both the API and the React frontend.

### Prerequisites
- GitHub account with this repository
- Render account (free tier available)
- Perplexity API key

### Deployment Steps

1. **Push to GitHub**
   ```bash
   cd "C:\Users\deves\Desktop\Projects\Algorithms visulizer and concept builder\DSA-Pathway"
   git add .
   git commit -m "Prepare for Render deployment"
   git push origin main
   ```

2. **Create Web Service on Render**
   - Go to [Render Dashboard](https://dashboard.render.com/)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the `DSA-Pathway` repository

3. **Configure Service**
   - **Name**: `dsa-pathway` (or your preferred name)
   - **Environment**: `Python`
   - **Build Command**: `./build.sh`
   - **Start Command**: `gunicorn app:app --bind 0.0.0.0:$PORT`
   - **Instance Type**: Free (or paid for better performance)

4. **Environment Variables**
   Add the following environment variables in Render dashboard:
   
   | Key | Value |
   |-----|-------|
   | `FLASK_ENV` | `production` |
   | `PERPLEXITY_API_KEY` | Your Perplexity API key |

5. **Deploy**
   - Click "Create Web Service"
   - Render will automatically:
     - Install Python dependencies
     - Build the React frontend
     - Start the Flask server with gunicorn
   
6. **Update Frontend API URL (After First Deploy)**
   - Once deployed, note your Render URL (e.g., `https://dsa-pathway.onrender.com`)
   - Update `frontend/.env`:
     ```
     VITE_API_URL=https://dsa-pathway.onrender.com
     ```
   - Commit and push:
     ```bash
     git add frontend/.env
     git commit -m "Update API URL to production"
     git push origin main
     ```
   - Render will automatically redeploy

### How It Works

1. **Build Process** (`build.sh`):
   - Installs Python dependencies from `requirements.txt`
   - Installs Node.js dependencies in `frontend/`
   - Builds React app to `frontend/dist/`

2. **Runtime**:
   - Flask runs with gunicorn (production WSGI server)
   - API endpoints: `/api/*`
   - Static files: All other routes serve the React app

3. **Architecture**:
   ```
   Render Web Service
   └── Flask + Gunicorn
       ├── API Routes (/api/*)
       └── Static Files (React build from /frontend/dist)
   ```

### File Structure for Deployment

```
DSA-Pathway/
├── app.py                 # Flask app (serves API + static files)
├── requirements.txt       # Python dependencies
├── build.sh              # Build script
├── render.yaml           # Render configuration
├── services/             # Backend services
├── models/               # Data models
├── data/                 # User data (JSON files)
└── frontend/
    ├── package.json      # Node dependencies
    ├── src/              # React source
    └── dist/             # Built React app (created during build)
```

### Important Files

- **render.yaml**: Render service configuration
- **build.sh**: Combines Python and Node.js build steps
- **app.py**: Configured to serve static files from `frontend/dist`
- **requirements.txt**: Includes `gunicorn` for production

### Environment Variables Needed

1. **PERPLEXITY_API_KEY** (Required)
   - Get from: https://www.perplexity.ai/settings/api
   - Used for AI-powered code analysis

2. **FLASK_ENV** (Optional, defaults to production on Render)
   - Set to `production` for production deployment

### Monitoring

- **Logs**: Available in Render dashboard → Your service → Logs
- **Metrics**: View CPU, memory usage in Render dashboard
- **Health Check**: Endpoint at `/api/health`

### Troubleshooting

1. **Build fails**:
   - Check build logs in Render
   - Ensure `build.sh` has execute permissions (should be set in Git)

2. **App won't start**:
   - Verify `PERPLEXITY_API_KEY` is set
   - Check start command: `gunicorn app:app --bind 0.0.0.0:$PORT`

3. **Frontend shows errors**:
   - Ensure `frontend/.env` has correct API URL
   - Check browser console for errors

4. **API not responding**:
   - Test health endpoint: `https://your-app.onrender.com/api/health`
   - Check Render logs for errors

### Free Tier Limitations

- **Cold starts**: App sleeps after 15 minutes of inactivity
- **RAM**: 512MB limit
- **Build time**: Slower builds
- **Bandwidth**: 100GB/month

### Upgrading to Paid

For better performance:
- No cold starts
- More RAM/CPU
- Faster builds
- Custom domains

Cost: Starting at $7/month

### Local Testing Before Deploy

```bash
# Install dependencies
pip install -r requirements.txt

# Build frontend
cd frontend
npm install
npm run build
cd ..

# Test with gunicorn
gunicorn app:app --bind 0.0.0.0:5000

# Visit http://localhost:5000
```

### Support

- Render Docs: https://render.com/docs
- Render Discord: https://discord.gg/render
- GitHub Issues: Create an issue in your repository
