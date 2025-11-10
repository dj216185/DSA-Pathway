# Start Backend Server

Write-Host "🚀 Starting Flask Backend Server..." -ForegroundColor Cyan

$projectRoot = "c:\Users\deves\Desktop\Projects\Algorithms visulizer and concept builder"
Set-Location $projectRoot

# Activate virtual environment
Write-Host "Activating virtual environment..." -ForegroundColor Yellow
& ".\venv\Scripts\Activate.ps1"

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  ERROR: .env file not found!" -ForegroundColor Red
    Write-Host "Please copy .env.example to .env and add your Gemini API key" -ForegroundColor Yellow
    exit 1
}

# Start Flask server
Write-Host "Starting Flask server on http://localhost:5000..." -ForegroundColor Green
Write-Host ""
python app.py
