# Quick Start Guide 🚀

## First Time Setup

### 1. Get Your Perplexity API Key
1. Visit https://www.perplexity.ai/
2. Sign in or create an account
3. Navigate to API settings
4. Copy your API key

### 2. Configure the Application
Open the `.env` file and add your API key:
```env
PERPLEXITY_API_KEY=your_actual_api_key_here
PERPLEXITY_MODEL=sonar
FLASK_ENV=development
FLASK_PORT=5000
JWT_SECRET=your-secret-key-change-in-production
```

### 3. Start the Application

**Option A: Using PowerShell Scripts (Recommended)**

1. Open TWO PowerShell terminals

2. In Terminal 1 - Start Backend:
   ```powershell
   .\start-backend.ps1
   ```

3. In Terminal 2 - Start Frontend:
   ```powershell
   .\start-frontend.ps1
   ```

**Option B: Manual Start**

1. Backend (Terminal 1):
   ```powershell
   cd "c:\Users\deves\Desktop\Projects\Algorithms visulizer and concept builder"
   .\venv\Scripts\Activate.ps1
   python app.py
   ```

2. Frontend (Terminal 2):
   ```powershell
   cd "c:\Users\deves\Desktop\Projects\Algorithms visulizer and concept builder\frontend"
   npm run dev
   ```

### 4. Access the Application
Open your browser and navigate to: **http://localhost:3000**

## Usage Flow

### Step 0: Create Account / Login
- **First Time**: Click "Sign Up" and create your account
  - Enter username, email, and password (min 6 characters)
  - Automatically logged in after signup
- **Returning**: Login with your email and password
  - Session persists for 7 days
- Your progress is automatically tracked!

### Step 1: Choose Your Language
- Select your preferred programming language from the dropdown:
  - Python, C++, C, Java, JavaScript, TypeScript, Go, or Rust
- All code examples and solutions will be in your chosen language

### Step 2: Select a Problem
- **Option 1**: Enter a platform (LeetCode, HackerRank, etc.) and question ID
- **Option 2**: Click "Random Question" to get an AI-generated practice problem
- **Feature**: Click "View on [Platform]" to see the original problem

### Step 3: Understand the Problem
- Read the problem description carefully
- Review the examples
- Think about possible approaches
- Click "Share Your Intuition" when ready
- **Note**: Question is automatically saved to your history!

### Step 4: Share Your Thinking
Write down your approach:
- What data structures would you use?
- What's your strategy/algorithm?
- What edge cases do you see?
- Time/space complexity estimate

**Example:**
```
I would use a hash map to store values I've seen as I iterate.
For each element, I'll check if (target - current_element) exists 
in the hash map. This should be O(n) time and O(n) space.
```

### Step 5: Review Feedback
- See your intuition rating (1-10)
- Read detailed feedback on your approach
- Study the optimal solution with explanations (in your chosen language!)
- Examine code sections and their purposes

### Step 6: Explore Concepts
- Click on any concept chip to learn more
- Read detailed explanations with examples (in your language)
- See visual representations
- Understand when and why to use each concept
- Learn about common pitfalls and tips

### Step 7: Practice & Track Progress
- Click "Get Practice Problems"
- Click "Get Practice Problems"
- Start with easy problems
- Progress to medium and hard
- Build mastery through repetition

## Tips for Best Learning Experience

### 💡 General Tips
- **Take Your Time**: Don't rush through problems
- **Think Before Reading**: Try to solve mentally first
- **Be Honest**: Share your actual thinking, even if uncertain
- **Explore Everything**: Click on all concepts to learn
- **Practice Progressively**: Easy → Medium → Hard

### 📝 Writing Good Intuitions
**Good Example:**
```
I notice this is about finding pairs that sum to a target.
My approach:
1. Use a hash map to store values and their indices
2. For each number, check if (target - number) exists in the map
3. If found, return both indices
4. Otherwise, add current number to map

This avoids nested loops and should be O(n) time.
Edge cases: duplicates, negative numbers, target = 0
```

**Avoid:**
```
I don't know.
Use loops.
```

### 🎯 Making the Most of Concept Explorer
1. **Start with unfamiliar concepts first**
2. **Read the full explanation**
3. **Study the code examples**
4. **Note the pitfalls and tips**
5. **Try practice problems immediately**
6. **Explore related concepts**

## Keyboard Shortcuts

- `Ctrl + C` in terminal: Stop the server
- `F5` in browser: Refresh page
- Browser DevTools (`F12`): See console for errors

## Common Issues & Solutions

### Backend Issues

**Problem**: "ModuleNotFoundError"
```powershell
# Solution: Ensure venv is activated
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**Problem**: "API Key Error"
```
# Solution: Check .env file
# Make sure PERPLEXITY_API_KEY is set correctly
```

**Problem**: Port 5000 already in use
```
# Solution: Change port in .env
FLASK_PORT=5001
# Also update frontend/vite.config.js proxy target
```

### Frontend Issues

**Problem**: "Cannot connect to backend"
```
# Solution: Make sure backend is running
# Check http://localhost:5000/api/health in browser
```

**Problem**: npm install errors
```powershell
# Solution: Clear cache and reinstall
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

## Project Structure Overview

```
├── app.py                    # Flask server entry point
├── services/
│   ├── llm_service.py       # Perplexity AI integration
│   ├── question_service.py  # Question fetching
│   └── learning_service.py  # Learning logic
├── frontend/
│   ├── src/
│   │   ├── components/      # React UI components
│   │   ├── api.js          # API calls
│   │   └── App.jsx         # Main app
│   └── package.json
├── .env                     # Your API keys (DO NOT COMMIT)
└── requirements.txt         # Python dependencies
```

## API Testing (Optional)

You can test the backend directly using PowerShell:

```powershell
# Health check
Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method Get

# Get random question
$body = @{ random = $true } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:5000/api/questions/fetch" -Method Post -Body $body -ContentType "application/json"
```

## Learning Path Recommendations

### Beginner (Weeks 1-2)
- Start with "Easy" difficulty
- Focus on Arrays, Strings, Hash Maps
- Practice 2-3 problems daily
- Explore all concepts thoroughly

### Intermediate (Weeks 3-4)
- Move to "Medium" difficulty
- Study Trees, Graphs, Dynamic Programming
- Practice 1-2 problems daily
- Connect concepts together

### Advanced (Week 5+)
- Tackle "Hard" problems
- Master advanced algorithms
- Focus on optimization
- Review multiple solutions

## Next Steps

1. ✅ Complete setup
2. 🎯 Solve your first problem
3. 📚 Explore 3-5 concepts
4. 💪 Practice 3 related problems
5. 🔄 Repeat daily

---

Happy Learning! 🎓

For questions or issues, check the main README.md or create an issue on GitHub.
