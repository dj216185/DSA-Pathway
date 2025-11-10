#!/bin/bash

# Build script for Render deployment
echo "Starting build process..."

# Install Python dependencies
echo "Installing Python dependencies..."
pip install -r requirements.txt


# Build frontend
echo "Building frontend..."
cd frontend

# Create production .env file (empty API URL for same-domain)
echo "VITE_API_URL=" > .env.production

npm install
npm run build
cd ..

echo "Build completed successfully!"
