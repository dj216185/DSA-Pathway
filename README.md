# DSA-Pathway 🎓

An intelligent, interactive platform for learning Data Structures and Algorithms through intuition-based teaching powered by Perplexity AI.

## 🌟 Features

- **User Authentication**: Sign up and login to track your learning progress
- **Question History**: Automatically tracks all questions you've visited
- **Progress Dashboard**: View your completion rate and learning statistics
- **Multi-Language Support**: Choose from Python, C++, C, Java, JavaScript, TypeScript, Go, and Rust
- **Platform Links**: Direct links to original problems on LeetCode, HackerRank, etc.
- **Question Input**: Fetch problems from LeetCode, HackerRank, or get random questions
- **Intuition-First Learning**: Share your thinking process before seeing solutions
- **AI-Powered Feedback**: Get personalized reviews of your approach
- **Code Breakdown**: Detailed explanations of each section of the optimal solution
- **Concept Explorer**: Deep dive into algorithms and data structures
- **Progressive Practice**: Get practice problems from basic to advanced levels
- **Material UI Design**: Beautiful, responsive interface

## 🏗️ Architecture

```
├── backend (Flask)
│   ├── app.py              # Main Flask application
│   ├── models/
│   │   └── user.py            # User data model and database
│   ├── services/
│   │   ├── auth_service.py     # Authentication service
│   │   ├── llm_service.py      # Perplexity AI integration
│   │   ├── question_service.py # Question management
│   │   └── learning_service.py # Learning flow logic
│   └── requirements.txt
│
└── frontend (React + Material UI)
    ├── src/
    │   ├── components/         # React components
    │   │   ├── Login.jsx      # Login page
    │   │   ├── Signup.jsx     # Signup page
    │   │   └── UserProgress.jsx # Progress dashboard
    │   ├── contexts/
    │   │   └── AuthContext.jsx # Auth state management
    │   ├── api.js             # API client
    │   └── App.jsx            # Main app
    └── package.json
```

## 🚀 Getting Started

### Prerequisites

- Python 3.8+
- Node.js 16+
- Perplexity API Key ([Get one here](https://www.perplexity.ai/))

### Backend Setup

1. **Create and activate virtual environment:**
   ```powershell
   cd "c:\Users\deves\Desktop\Projects\Algorithms visulizer and concept builder"
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```

2. **Install dependencies:**
   ```powershell
   pip install -r requirements.txt
   ```

3. **Configure environment:**
   ```powershell
   # Edit .env and add your Perplexity API key
   # PERPLEXITY_API_KEY=your_actual_api_key_here
   # PERPLEXITY_MODEL=sonar
   ```

4. **Run the Flask server:**
   ```powershell
   python app.py
   ```
   Server will start at `http://localhost:5000`

### Frontend Setup

1. **Install dependencies:**
   ```powershell
   cd frontend
   npm install
   ```

2. **Run the development server:**
   ```powershell
   npm run dev
   ```
   Frontend will start at `http://localhost:3000`

## 📖 How It Works

### Learning Flow

1. **Select a Problem**
   - Enter a question ID from LeetCode/HackerRank
   - Or get a random problem to solve

2. **Share Your Intuition**
   - Think about the problem
   - Describe your approach and strategy
   - Don't worry about being perfect!

3. **Get AI Feedback**
   - Receive a rating (1-10) on your intuition
   - See detailed feedback on your approach
   - Get the optimal solution with explanations

4. **Explore Concepts**
   - Click on any concept to learn more
   - See code examples and visual representations
   - Understand when and why to use each concept

5. **Practice**
   - Get progressive practice problems
   - Start with basics, advance to harder levels
   - Build mastery step by step

## 🎯 API Endpoints

### Backend (Flask)

- `GET /api/health` - Health check
- `POST /api/questions/fetch` - Fetch a question
- `POST /api/learning/submit-intuition` - Submit user's intuition
- `POST /api/learning/explore-concept` - Explore a concept
- `POST /api/learning/practice-questions` - Get practice problems
- `POST /api/learning/explain-code` - Explain code sections

## 🛠️ Technologies Used

### Backend
- Flask - Web framework
- Perplexity API - AI integration
- Python dotenv - Environment management
- Requests - HTTP client

### Frontend
- React 18 - UI library
- Material UI v5 - Component library
- Vite - Build tool
- Axios - HTTP client
- React Syntax Highlighter - Code display

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
PERPLEXITY_API_KEY=your_api_key_here
PERPLEXITY_MODEL=sonar
FLASK_ENV=development
FLASK_PORT=5000
```

## 📝 Example Usage

### Fetch a LeetCode Problem
```javascript
POST /api/questions/fetch
{
  "platform": "leetcode",
  "question_id": "1"
}
```

### Submit Your Intuition
```javascript
POST /api/learning/submit-intuition
{
  "question": { ...question object... },
  "intuition": "I would use a hash map to store..."
}
```

## 🎨 UI Components

- **Header** - App navigation
- **QuestionInput** - Problem selection interface
- **LearningFlow** - Stepper for learning progression
- **QuestionDisplay** - Problem presentation
- **IntuitionInput** - User thought submission
- **SolutionReview** - AI feedback and solution
- **ConceptExplorer** - Deep concept learning
- **CodeBlock** - Syntax-highlighted code display

## 🚧 Future Enhancements

- [ ] User authentication and progress tracking
- [ ] Save learning sessions
- [ ] Integration with real LeetCode API
- [ ] Video explanations
- [ ] Community discussions
- [ ] Gamification and achievements
- [ ] Multi-language support

## 📄 License

MIT License - Feel free to use this project for learning!

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 💡 Tips

- Start with easier problems to build confidence
- Take time to think before submitting intuition
- Explore all concepts mentioned in solutions
- Practice consistently with progressive difficulty

## 🐛 Troubleshooting

**Backend won't start:**
- Ensure virtual environment is activated
- Check if all dependencies are installed
- Verify API key is set in `.env`

**Frontend won't start:**
- Delete `node_modules` and run `npm install` again
- Check if port 3000 is available
- Ensure backend is running on port 5000

**API errors:**
- Verify Perplexity API key is valid
- Check network connection
- Look at browser console for detailed errors

---

Built with ❤️ for DSA learners everywhere!
