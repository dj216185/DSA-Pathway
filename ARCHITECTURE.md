# 🏗️ DSA Learning Platform - Architecture & Design

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         USER BROWSER                         │
│                    http://localhost:3000                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ HTTP Requests
                         │
┌────────────────────────▼────────────────────────────────────┐
│                  REACT FRONTEND (Vite)                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  App.jsx (Main Application State)                    │  │
│  │  ├─ Header.jsx                                        │  │
│  │  ├─ QuestionInput.jsx ──► api.js ───┐               │  │
│  │  └─ LearningFlow.jsx                │               │  │
│  │     ├─ QuestionDisplay.jsx          │               │  │
│  │     ├─ IntuitionInput.jsx           │               │  │
│  │     ├─ SolutionReview.jsx           ▼               │  │
│  │     │  └─ CodeBlock.jsx        API Client           │  │
│  │     └─ ConceptExplorer.jsx          │               │  │
│  └──────────────────────────────────────┼───────────────┘  │
└─────────────────────────────────────────┼──────────────────┘
                                          │
                    Proxy: /api/* ────────┤
                                          │
┌─────────────────────────────────────────▼──────────────────┐
│              FLASK BACKEND (Python)                         │
│              http://localhost:5000                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  app.py (Flask Routes)                               │  │
│  │  ├─ /api/health                                      │  │
│  │  ├─ /api/questions/fetch                            │  │
│  │  ├─ /api/learning/submit-intuition                  │  │
│  │  ├─ /api/learning/explore-concept                   │  │
│  │  ├─ /api/learning/practice-questions                │  │
│  │  └─ /api/learning/explain-code                      │  │
│  │                                                       │  │
│  │  Services:                                           │  │
│  │  ├─ question_service.py                             │  │
│  │  ├─ learning_service.py                             │  │
│  │  └─ llm_service.py ────────┐                        │  │
│  └────────────────────────────┼─────────────────────────┘  │
└───────────────────────────────┼────────────────────────────┘
                                │
                    Gemini API Call
                                │
┌───────────────────────────────▼────────────────────────────┐
│              GOOGLE GEMINI AI                               │
│              https://generativelanguage.googleapis.com      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  • Analyzes student intuition                        │  │
│  │  • Generates optimal solutions                       │  │
│  │  • Explains concepts in depth                        │  │
│  │  • Creates practice problems                         │  │
│  │  • Provides code explanations                        │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow: Learning Session

```
1. QUESTION SELECTION
   User Input ──► QuestionInput.jsx
                     │
                     ├─► POST /api/questions/fetch
                     │   { platform: "leetcode", question_id: "1" }
                     │
                     └─► question_service.py
                           │
                           ├─► LLM generates realistic question
                           └─► Returns question object

2. INTUITION SUBMISSION
   User writes approach ──► IntuitionInput.jsx
                              │
                              ├─► POST /api/learning/submit-intuition
                              │   { question: {...}, intuition: "..." }
                              │
                              └─► learning_service.py
                                    │
                                    ├─► llm_service.py
                                    │   └─► Gemini API
                                    │       • Analyzes intuition
                                    │       • Generates solution
                                    │       • Breaks down code
                                    │       • Identifies concepts
                                    │
                                    └─► Returns {
                                          review,
                                          rating,
                                          optimal_solution,
                                          code_sections,
                                          key_concepts
                                        }

3. CONCEPT EXPLORATION
   User clicks concept ──► ConceptExplorer.jsx
                             │
                             ├─► POST /api/learning/explore-concept
                             │   { concept: "Hash Map", context: {...} }
                             │
                             └─► learning_service.py
                                   │
                                   ├─► llm_service.py
                                   │   └─► Gemini API
                                   │       • Explains concept
                                   │       • Provides examples
                                   │       • Shows use cases
                                   │       • Lists pitfalls
                                   │
                                   └─► Returns {
                                         definition,
                                         explanation,
                                         code_example,
                                         visual,
                                         tips,
                                         related_concepts
                                       }

4. PRACTICE PROBLEMS
   User requests practice ──► ConceptExplorer.jsx
                                │
                                ├─► POST /api/learning/practice-questions
                                │   { concept: "Hash Map", difficulty: "easy" }
                                │
                                └─► learning_service.py
                                      │
                                      ├─► llm_service.py
                                      │   └─► Gemini API
                                      │       • Generates 3 problems
                                      │       • Progressive difficulty
                                      │       • Includes hints
                                      │
                                      └─► Returns {
                                            questions: [...],
                                            next_level: "medium"
                                          }
```

## Component Hierarchy

```
App.jsx
├── Header.jsx
│   └── Navigation & Reset Button
│
└── Main Content
    │
    ├── QuestionInput.jsx (if no question selected)
    │   ├── Platform Selector
    │   ├── Question ID Input
    │   ├── Fetch Button
    │   └── Random Button
    │
    └── LearningFlow.jsx (if question selected)
        ├── Stepper (4 steps)
        │
        ├── Step 1: QuestionDisplay.jsx
        │   ├── Question Title & Metadata
        │   ├── Description
        │   ├── Examples
        │   └── Next Button
        │
        ├── Step 2: IntuitionInput.jsx
        │   ├── Text Area (Intuition)
        │   ├── Submit Button
        │   └── Back Button
        │
        ├── Step 3: SolutionReview.jsx
        │   ├── Feedback Card
        │   │   ├── Rating Display
        │   │   ├── Review Text
        │   │   └── Suggestions
        │   ├── Solution Card
        │   │   ├── CodeBlock.jsx
        │   │   └── Complexity Chips
        │   ├── Code Breakdown
        │   │   └── Accordions (per section)
        │   └── Key Concepts
        │
        └── Step 4: ConceptExplorer.jsx
            ├── Concept Selection (Chips)
            ├── Concept Details Card
            │   ├── Definition
            │   ├── Explanation
            │   ├── Visual Representation
            │   ├── CodeBlock.jsx
            │   ├── Pitfalls (Alerts)
            │   ├── Tips (Alerts)
            │   └── Related Concepts
            └── Practice Problems Card
                └── Accordions (per problem)
```

## Backend Service Layer

```
app.py (Flask Routes)
    │
    ├── Receives HTTP requests
    ├── Validates input
    ├── Calls appropriate service
    └── Returns JSON response

Services Layer:

1. llm_service.py
   ├── call_llm(prompt, model, temperature)
   │   ├── Creates Gemini client
   │   ├── Streams response
   │   ├── Handles errors/retries
   │   └── Returns text

2. question_service.py
   ├── QuestionService class
   │   ├── fetch_question(platform, id)
   │   │   └── Uses LLM to generate question
   │   └── get_random_question()
   │       └── Returns sample question

3. learning_service.py
   ├── LearningService class
   │   ├── analyze_intuition(question, intuition)
   │   │   └── LLM analyzes + generates solution
   │   ├── explore_concept(concept, context)
   │   │   └── LLM explains concept deeply
   │   ├── get_practice_questions(concept, difficulty)
   │   │   └── LLM generates practice problems
   │   └── explain_code_section(code, lines, context)
   │       └── LLM explains specific code
```

## State Management

```
App.jsx State:
├── currentQuestion: null | Question
│   Set when user selects a question
│
└── learningSession: null | Session
    Set when intuition is analyzed
    Contains: review, rating, solution, concepts

LearningFlow.jsx State:
└── activeStep: 0-3
    Controls which component is shown

ConceptExplorer.jsx State:
├── selectedConcept: null | string
├── conceptDetails: null | ConceptData
└── practiceQuestions: null | Questions[]
```

## API Communication

```javascript
// api.js exports functions that wrap axios calls

Frontend Component          API Function                  Backend Route
─────────────────────────────────────────────────────────────────────
QuestionInput.jsx    ──►    fetchQuestion()        ──►    POST /api/questions/fetch
                      ──►    getRandomQuestion()   ──►    POST /api/questions/fetch

IntuitionInput.jsx   ──►    submitIntuition()     ──►    POST /api/learning/submit-intuition

ConceptExplorer.jsx  ──►    exploreConcept()      ──►    POST /api/learning/explore-concept
                      ──►    getPracticeQuestions() ──►   POST /api/learning/practice-questions

(Future)             ──►    explainCode()         ──►    POST /api/learning/explain-code
```

## AI Prompt Engineering Strategy

Each service method constructs specialized prompts:

### 1. analyze_intuition()
```
Prompt Structure:
- Problem context
- User's intuition
- Expected output format (JSON)
- Specific fields needed
→ Returns: structured feedback
```

### 2. explore_concept()
```
Prompt Structure:
- Concept name
- Context (what problem it came from)
- Request for: definition, examples, tips, pitfalls
- JSON output format
→ Returns: comprehensive explanation
```

### 3. get_practice_questions()
```
Prompt Structure:
- Concept to practice
- Difficulty level
- Number of problems (3)
- Progressive difficulty requirement
→ Returns: practice problems with hints
```

## Material UI Theme

```javascript
Theme Configuration:
├── Primary Color: #1976d2 (Blue)
├── Secondary Color: #dc004e (Pink)
├── Background: #f5f5f5 (Light Gray)
└── Font: Roboto

Key Components Used:
├── Card, CardContent
├── Button, IconButton
├── TextField, Select
├── Chip, Alert
├── Stepper, Step, StepLabel
├── Accordion, AccordionSummary, AccordionDetails
├── Typography, Box, Grid
└── CircularProgress
```

## File Organization

```
Backend (Python):
├── app.py                    # Routes & Flask setup
├── services/
│   ├── __init__.py
│   ├── llm_service.py       # AI integration
│   ├── question_service.py  # Question management
│   └── learning_service.py  # Learning logic
├── requirements.txt         # Dependencies
└── .env                     # Configuration

Frontend (React):
├── index.html               # HTML entry point
├── src/
│   ├── main.jsx            # React entry point
│   ├── App.jsx             # Main component
│   ├── api.js              # API client
│   ├── index.css           # Global styles
│   └── components/
│       ├── Header.jsx
│       ├── QuestionInput.jsx
│       ├── QuestionDisplay.jsx
│       ├── IntuitionInput.jsx
│       ├── LearningFlow.jsx
│       ├── SolutionReview.jsx
│       ├── ConceptExplorer.jsx
│       └── CodeBlock.jsx
├── package.json
└── vite.config.js          # Build configuration
```

## Security Considerations

1. **API Key Protection**
   - Stored in `.env` (not committed)
   - Only accessed server-side
   - Never sent to frontend

2. **CORS Configuration**
   - Enabled for local development
   - Should be restricted in production

3. **Input Validation**
   - Frontend validates before sending
   - Backend validates all inputs
   - JSON parsing with error handling

## Performance Optimizations

1. **Frontend**
   - Vite for fast builds
   - Component lazy loading (future)
   - Syntax highlighter only loaded when needed

2. **Backend**
   - Streaming API for faster responses
   - Retry logic with exponential backoff
   - Connection pooling

3. **AI Integration**
   - Temperature parameter for consistency
   - Structured JSON outputs
   - Error handling with fallbacks

## Extension Points

### Easy to Add:
1. User authentication
2. Save learning progress
3. More programming languages
4. Real LeetCode API integration
5. Video explanations
6. Community features

### Architecture Supports:
- Additional AI models
- Multiple question sources
- Offline mode (with local model)
- Mobile app (React Native)
- Desktop app (Electron)

---

This architecture provides a solid foundation for an intelligent, scalable DSA learning platform!
