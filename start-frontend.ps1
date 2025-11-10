# Start Frontend Development Server

Write-Host "🎨 Starting React Frontend..." -ForegroundColor Cyan

$projectRoot = "c:\Users\deves\Desktop\Projects\Algorithms visulizer and concept builder"
Set-Location "$projectRoot\frontend"

Write-Host "Starting Vite dev server on http://localhost:3000..." -ForegroundColor Green
Write-Host ""
npm run dev
