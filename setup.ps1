# Quick Start Scripts for DSA-Pathway

Write-Host "🎓 DSA-Pathway - Quick Setup" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""

# Check if running from project root
$projectRoot = "c:\Users\deves\Desktop\Projects\Algorithms visulizer and concept builder"
if ((Get-Location).Path -ne $projectRoot) {
    Write-Host "Changing to project directory..." -ForegroundColor Yellow
    Set-Location $projectRoot
}

# Step 1: Setup Python Virtual Environment
Write-Host "Step 1: Setting up Python virtual environment..." -ForegroundColor Green

if (Test-Path "venv") {
    Write-Host "✓ Virtual environment already exists" -ForegroundColor Gray
} else {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
    Write-Host "✓ Virtual environment created" -ForegroundColor Green
}

# Activate virtual environment
Write-Host "Activating virtual environment..." -ForegroundColor Yellow
& ".\venv\Scripts\Activate.ps1"

# Step 2: Install Python Dependencies
Write-Host ""
Write-Host "Step 2: Installing Python dependencies..." -ForegroundColor Green
pip install -r requirements.txt

# Step 3: Setup Environment File
Write-Host ""
Write-Host "Step 3: Setting up environment configuration..." -ForegroundColor Green

if (Test-Path ".env") {
    Write-Host "✓ .env file already exists" -ForegroundColor Gray
} else {
    Copy-Item ".env.example" ".env"
    Write-Host "✓ Created .env file from template" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: Please edit .env and add your Gemini API key!" -ForegroundColor Yellow
    Write-Host "   Get your API key from: https://ai.google.dev/" -ForegroundColor Cyan
    Write-Host ""
}

# Step 4: Setup Frontend
Write-Host ""
Write-Host "Step 4: Setting up frontend..." -ForegroundColor Green
Set-Location "frontend"

if (Test-Path "node_modules") {
    Write-Host "✓ Node modules already installed" -ForegroundColor Gray
} else {
    Write-Host "Installing npm dependencies (this may take a few minutes)..." -ForegroundColor Yellow
    npm install
    Write-Host "✓ Frontend dependencies installed" -ForegroundColor Green
}

Set-Location ..

# Summary
Write-Host ""
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host "✓ Setup Complete!" -ForegroundColor Green
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Edit .env file and add your Gemini API key" -ForegroundColor White
Write-Host "2. Run the backend:  python app.py" -ForegroundColor White
Write-Host "3. In a new terminal, run frontend:  cd frontend; npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "📚 Happy Learning! Visit http://localhost:3000 to start" -ForegroundColor Cyan
Write-Host ""
