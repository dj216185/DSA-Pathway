# 📂 Complete Project Structure

```
Algorithms visulizer and concept builder/
│
├── 📖 START_HERE.txt ⭐ READ THIS FIRST!
│
├── 📚 Documentation/
│   ├── README.md                    Complete project guide
│   ├── QUICK_START.md              Step-by-step setup
│   ├── EXAMPLE_SESSION.md          Full learning example
│   ├── ARCHITECTURE.md             System design
│   └── SETUP_COMPLETE.md           What's been created
│
├── 🚀 Quick Start Scripts/
│   ├── setup.ps1                   Optional: Run complete setup
│   ├── start-backend.ps1          Start Flask server
│   └── start-frontend.ps1         Start React app
│
├── 🐍 Backend (Flask + Python)/
│   ├── app.py                      Main Flask application
│   │                               • 6 API endpoints
│   │                               • CORS enabled
│   │                               • Health check
│   │
│   ├── services/                   Business logic layer
│   │   ├── __init__.py
│   │   ├── llm_service.py         Gemini AI integration
│   │   │                           • call_llm() function
│   │   │                           • Streaming support
│   │   │                           • Error handling
│   │   │
│   │   ├── question_service.py    Question management
│   │   │                           • Fetch from platforms
│   │   │                           • Random questions
│   │   │                           • Sample database
│   │   │
│   │   └── learning_service.py    Learning intelligence
│   │                               • Analyze intuition
│   │                               • Explore concepts
│   │                               • Generate practice
│   │                               • Explain code
│   │
│   ├── venv/                       Python virtual environment
│   │   └── [Python packages] ✅    All installed
│   │
│   ├── requirements.txt            Python dependencies
│   │   ├── flask==3.0.0
│   │   ├── flask-cors==4.0.0
│   │   ├── google-genai==0.2.2
│   │   ├── python-dotenv==1.0.0
│   │   └── requests==2.31.0
│   │
│   ├── .env                        🔑 YOUR API KEY HERE
│   ├── .env.example               Template for .env
│   └── .gitignore                 Git ignore rules
│
├── ⚛️ Frontend (React + Material UI)/
│   └── frontend/
│       │
│       ├── index.html             HTML entry point
│       │
│       ├── vite.config.js         Build configuration
│       │                          • Dev server on :3000
│       │                          • Proxy /api to :5000
│       │
│       ├── package.json           Frontend dependencies
│       │   ├── react ^18.2.0
│       │   ├── @mui/material ^5.15.0
│       │   ├── @mui/icons-material
│       │   ├── axios ^1.6.2
│       │   ├── react-syntax-highlighter
│       │   └── vite ^5.0.8
│       │
│       ├── node_modules/          ✅ 213 packages installed
│       │
│       └── src/
│           ├── main.jsx           React entry point
│           ├── index.css          Global styles
│           ├── App.jsx            Main application
│           │                      • Theme provider
│           │                      • State management
│           │                      • Routing logic
│           │
│           ├── api.js             API client
│           │                      • Axios configuration
│           │                      • 6 API functions
│           │                      • Error handling
│           │
│           └── components/        React components
│               │
│               ├── Header.jsx                  Navigation bar
│               │   └── [Features]             • App title
│               │                               • Reset button
│               │
│               ├── QuestionInput.jsx          Problem selection
│               │   └── [Features]             • Platform selector
│               │                               • Question ID input
│               │                               • Random button
│               │                               • Error handling
│               │
│               ├── LearningFlow.jsx           Main flow controller
│               │   └── [Features]             • 4-step stepper
│               │                               • State management
│               │                               • Navigation
│               │
│               ├── QuestionDisplay.jsx        Problem viewer
│               │   └── [Features]             • Title & difficulty
│               │                               • Description
│               │                               • Examples
│               │                               • Next button
│               │
│               ├── IntuitionInput.jsx         Thought submission
│               │   └── [Features]             • Multi-line text area
│               │                               • Submit intuition
│               │                               • Loading state
│               │
│               ├── SolutionReview.jsx         AI feedback
│               │   └── [Features]             • Rating display
│               │                               • Review text
│               │                               • Optimal solution
│               │                               • Code breakdown
│               │                               • Concept chips
│               │
│               ├── ConceptExplorer.jsx        Concept deep-dive
│               │   └── [Features]             • Concept selection
│               │                               • Detailed explanations
│               │                               • Code examples
│               │                               • Practice problems
│               │                               • Related concepts
│               │
│               └── CodeBlock.jsx              Syntax highlighting
│                   └── [Features]             • Python syntax
│                                               • Line numbers
│                                               • Copy button
│                                               • Dark theme
│
└── 📊 Project Metadata
    ├── Total Files: 30+
    ├── Lines of Code: ~3,000
    ├── Components: 9 React
    ├── Services: 3 Python
    ├── API Endpoints: 6
    └── Dependencies: ~240 packages

════════════════════════════════════════════════════════════════════════

🎯 KEY CAPABILITIES:

Backend API Endpoints:
  ✓ GET  /api/health                      Health check
  ✓ POST /api/questions/fetch             Get problem
  ✓ POST /api/learning/submit-intuition   Analyze thinking
  ✓ POST /api/learning/explore-concept    Deep concept dive
  ✓ POST /api/learning/practice-questions Get practice
  ✓ POST /api/learning/explain-code       Code explanation

Frontend Pages/Views:
  ✓ Question Selection (QuestionInput)
  ✓ Problem Display (QuestionDisplay)
  ✓ Intuition Input (IntuitionInput)
  ✓ Solution Review (SolutionReview)
  ✓ Concept Explorer (ConceptExplorer)

AI Capabilities (via Gemini):
  ✓ Analyze student intuition
  ✓ Generate optimal solutions
  ✓ Break down code into sections
  ✓ Explain concepts in depth
  ✓ Create practice problems
  ✓ Provide tips & pitfalls

════════════════════════════════════════════════════════════════════════

🚀 TO RUN:

Terminal 1:  .\start-backend.ps1   → http://localhost:5000
Terminal 2:  .\start-frontend.ps1  → http://localhost:3000

════════════════════════════════════════════════════════════════════════
```

## Component Interaction Map

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                            │
│                    http://localhost:3000                        │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
        ┌──────────────────────────────────────┐
        │          App.jsx (Main)              │
        │  • currentQuestion state             │
        │  • learningSession state             │
        └──────────┬───────────────────────────┘
                   │
        ┌──────────┴──────────┐
        ▼                     ▼
   ┌─────────┐         ┌─────────────┐
   │ Header  │         │ Main Content│
   └─────────┘         └──────┬──────┘
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
            ┌───────────────┐   ┌──────────────┐
            │QuestionInput  │   │LearningFlow  │
            │(No question)  │   │(Has question)│
            └───────────────┘   └──────┬───────┘
                                       │
                    ┌──────────────────┼──────────────────┐
                    ▼                  ▼                  ▼
            ┌──────────────┐   ┌──────────────┐  ┌──────────────┐
            │QuestionDisplay│   │IntuitionInput│  │SolutionReview│
            │   (Step 1)    │   │   (Step 2)   │  │   (Step 3)   │
            └──────────────┘   └──────────────┘  └──────┬───────┘
                                                         │
                                                  ┌──────▼───────┐
                                                  │CodeBlock     │
                                                  │(Syntax HL)   │
                                                  └──────────────┘
                                                         │
                                                  ┌──────▼───────┐
                                                  │ConceptExplorer│
                                                  │   (Step 4)   │
                                                  └──────────────┘
```

## Data Flow Diagram

```
USER INPUT                    API CALL                 AI PROCESSING
    │                             │                          │
    ▼                             ▼                          ▼
┌────────────┐            ┌──────────────┐         ┌─────────────┐
│ Platform:  │──────────► │ POST /api/   │────────►│ Gemini API  │
│ LeetCode   │            │ questions/   │         │ Generates   │
│ ID: 1      │            │ fetch        │         │ Question    │
└────────────┘            └──────┬───────┘         └──────┬──────┘
                                 │                        │
                                 ▼                        ▼
                          ┌──────────────┐         ┌─────────────┐
                          │  Question    │◄────────│   JSON      │
                          │  Object      │         │  Response   │
                          └──────┬───────┘         └─────────────┘
                                 │
                                 ▼
┌────────────┐            ┌──────────────┐         ┌─────────────┐
│ User's     │──────────► │ POST /api/   │────────►│ Gemini API  │
│ Intuition: │            │ learning/    │         │ Analyzes &  │
│ "Use hash  │            │ submit-      │         │ Generates   │
│  map..."   │            │ intuition    │         │ Solution    │
└────────────┘            └──────┬───────┘         └──────┬──────┘
                                 │                        │
                                 ▼                        ▼
                          ┌──────────────┐         ┌─────────────┐
                          │  Learning    │◄────────│  Rating,    │
                          │  Session     │         │  Review,    │
                          │              │         │  Code, etc  │
                          └──────┬───────┘         └─────────────┘
                                 │
                                 ▼
┌────────────┐            ┌──────────────┐         ┌─────────────┐
│ Click:     │──────────► │ POST /api/   │────────►│ Gemini API  │
│ "Hash Map" │            │ learning/    │         │ Explains    │
│  concept   │            │ explore-     │         │ Concept     │
└────────────┘            │ concept      │         └──────┬──────┘
                          └──────┬───────┘                │
                                 │                        │
                                 ▼                        ▼
                          ┌──────────────┐         ┌─────────────┐
                          │  Concept     │◄────────│ Definition, │
                          │  Details     │         │ Examples,   │
                          │              │         │ Tips, etc   │
                          └──────────────┘         └─────────────┘
```

## Quick Reference Card

```
╔═══════════════════════════════════════════════════════════════╗
║               DSA LEARNING PLATFORM - QUICK REF               ║
╠═══════════════════════════════════════════════════════════════╣
║                                                               ║
║  📁 Location:                                                 ║
║  c:\Users\deves\Desktop\Projects\                            ║
║  Algorithms visulizer and concept builder\                   ║
║                                                               ║
║  🚀 Start Backend:                                            ║
║  .\start-backend.ps1                                         ║
║  → http://localhost:5000                                     ║
║                                                               ║
║  🎨 Start Frontend:                                           ║
║  .\start-frontend.ps1                                        ║
║  → http://localhost:3000                                     ║
║                                                               ║
║  🔑 API Key Location:                                         ║
║  .env file (GEMINI_API_KEY)                                  ║
║                                                               ║
║  📖 Main Docs:                                                ║
║  • START_HERE.txt     ← Begin here                          ║
║  • QUICK_START.md     ← Setup guide                         ║
║  • EXAMPLE_SESSION.md ← Full example                        ║
║  • README.md          ← Complete guide                      ║
║  • ARCHITECTURE.md    ← System design                       ║
║                                                               ║
║  🔧 Troubleshooting:                                          ║
║  Backend won't start → Check .env API key                   ║
║  Frontend errors     → Ensure backend running               ║
║  Dependencies        → See requirements.txt/package.json    ║
║                                                               ║
║  📊 Project Stats:                                            ║
║  Files: 30+  |  Code: ~3K lines  |  Deps: ~240 pkgs        ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
```
