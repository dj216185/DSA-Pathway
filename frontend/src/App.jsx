import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, CircularProgress, Card, CardContent, Typography, Chip, Alert, Button, Divider } from '@mui/material';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Header from './components/Header';
import QuestionInput from './components/QuestionInput';
import LearningFlow from './components/LearningFlow';
import Login from './components/Login';
import Signup from './components/Signup';
import UserProgress from './components/UserProgress';
import LandingPage from './components/LandingPage';
import ModeSelection from './components/ModeSelection';
import SystemDesignFlow from './components/SystemDesignFlow';
import CodeBlock from './components/CodeBlock';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import { visitQuestion, saveLearningSession, getCachedSession, updateQuestionScore, exploreConcept } from './api';
import { ToastProvider, useToast } from './contexts/ToastContext';

const createAppTheme = (mode) => createTheme({
  palette: {
    mode,
    primary: {
      main: '#63A361',
      light: '#7AB878',
      dark: '#4D8A4B',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#FFC50F',
      light: '#FFD24D',
      dark: '#E6B00E',
      contrastText: mode === 'dark' ? '#FFFFFF' : '#5B532C',
    },
    background: {
      default: mode === 'dark' ? '#1a1025' : '#FDE7B3',
      paper: mode === 'dark' ? 'rgba(30, 20, 50, 0.7)' : 'rgba(255, 255, 255, 0.7)',
    },
    text: {
      primary: mode === 'dark' ? '#e8e0f0' : '#5B532C',
      secondary: mode === 'dark' ? '#b8a8d0' : '#6B6340',
    },
    success: { main: '#63A361' },
    warning: { main: '#FFC50F' },
  },
  typography: {
    fontFamily: 'Roboto, sans-serif',
    // Scale down headings on mobile
    h1: { fontSize: 'clamp(2rem, 8vw, 4.5rem)' },
    h2: { fontSize: 'clamp(1.6rem, 6vw, 3rem)' },
    h3: { fontSize: 'clamp(1.3rem, 5vw, 2.4rem)' },
    h4: { fontSize: 'clamp(1.1rem, 4vw, 2rem)' },
    h5: { fontSize: 'clamp(1rem, 3.5vw, 1.5rem)' },
    h6: { fontSize: 'clamp(0.9rem, 3vw, 1.25rem)' },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          background: mode === 'dark' ? 'rgba(40, 25, 70, 0.45)' : 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(10px)',
          borderRadius: '20px',
          border: mode === 'dark' ? '1px solid rgba(120, 80, 200, 0.2)' : '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: mode === 'dark' ? '0 8px 32px 0 rgba(10, 5, 20, 0.4)' : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          background: mode === 'dark' ? 'rgba(40, 25, 70, 0.45)' : 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(10px)',
          borderRadius: '20px',
          border: mode === 'dark' ? '1px solid rgba(120, 80, 200, 0.2)' : '1px solid rgba(255, 255, 255, 0.3)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '15px',
          textTransform: 'none',
          fontWeight: 600,
          // Minimum touch target
          minHeight: 44,
          '@media (hover: none)': {
            // Disable hover lifts on touch devices to avoid stuck states
            '&:hover': { transform: 'none !important' },
          },
        },
        contained: {
          background: 'rgba(99, 163, 97, 0.9)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 15px 0 rgba(99, 163, 97, 0.3)',
          '&:hover': {
            background: 'rgba(99, 163, 97, 1)',
            boxShadow: '0 6px 20px 0 rgba(99, 163, 97, 0.4)',
          },
        },
        outlined: {
          borderColor: mode === 'dark' ? 'rgba(120, 80, 200, 0.4)' : 'rgba(99, 163, 97, 0.5)',
          background: mode === 'dark' ? 'rgba(40, 25, 70, 0.3)' : 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          color: mode === 'dark' ? '#e8e0f0' : undefined,
          '&:hover': {
            borderColor: mode === 'dark' ? 'rgba(120, 80, 200, 0.7)' : 'rgba(99, 163, 97, 0.8)',
            background: mode === 'dark' ? 'rgba(40, 25, 70, 0.5)' : 'rgba(255, 255, 255, 0.2)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            background: mode === 'dark' ? 'rgba(40, 25, 70, 0.4)' : 'rgba(255, 255, 255, 0.3)',
            backdropFilter: 'blur(10px)',
            borderRadius: '12px',
            color: mode === 'dark' ? '#e8e0f0' : undefined,
            '& fieldset': { borderColor: mode === 'dark' ? 'rgba(120, 80, 200, 0.3)' : 'rgba(255, 255, 255, 0.4)' },
            '&:hover fieldset': { borderColor: mode === 'dark' ? 'rgba(120, 80, 200, 0.5)' : 'rgba(99, 163, 97, 0.5)' },
            '&.Mui-focused fieldset': { borderColor: mode === 'dark' ? 'rgba(120, 80, 200, 0.8)' : 'rgba(99, 163, 97, 0.8)' },
          },
          '& .MuiInputLabel-root': { color: mode === 'dark' ? '#b8a8d0' : undefined },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          background: mode === 'dark' ? 'rgba(40, 25, 70, 0.5)' : 'rgba(255, 255, 255, 0.3)',
          backdropFilter: 'blur(10px)',
          border: mode === 'dark' ? '1px solid rgba(120, 80, 200, 0.2)' : '1px solid rgba(255, 255, 255, 0.3)',
          color: mode === 'dark' ? '#e8e0f0' : undefined,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          background: mode === 'dark' ? 'rgba(40, 25, 70, 0.5)' : 'rgba(255, 255, 255, 0.3)',
          backdropFilter: 'blur(10px)',
          borderRadius: '15px',
          border: mode === 'dark' ? '1px solid rgba(120, 80, 200, 0.2)' : '1px solid rgba(255, 255, 255, 0.3)',
          color: mode === 'dark' ? '#e8e0f0' : undefined,
        },
      },
    },
    MuiStepLabel: {
      styleOverrides: {
        label: { color: mode === 'dark' ? '#b8a8d0' : undefined },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          background: mode === 'dark' ? 'rgba(40, 25, 70, 0.4)' : undefined,
          color: mode === 'dark' ? '#e8e0f0' : undefined,
        },
      },
    },
  },
});

// Dark mode context
const DarkModeContext = React.createContext({ darkMode: false, toggleDarkMode: () => { } });
export const useDarkMode = () => React.useContext(DarkModeContext);

const BG_LIGHT = 'linear-gradient(135deg, #FDE7B3 0%, #FFD89B 100%)';
const BG_DARK = 'linear-gradient(135deg, #1a1025 0%, #2d1b4e 50%, #1a1025 100%)';

function AppContent() {
  const { user, loading, login, logout } = useAuth();
  const toast = useToast();
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [learningSession, setLearningSession] = useState(null);
  const [showSignup, setShowSignup] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [showLanding, setShowLanding] = useState(true);
  const [exploringTopic, setExploringTopic] = useState(null);
  const [appMode, setAppMode] = useState(null); // null | 'dsa' | 'system_design'
  const [lastVisited, setLastVisited] = useState(null); // { mode, label, subtitle }
  const { darkMode } = useDarkMode();
  const bgGradient = darkMode ? BG_DARK : BG_LIGHT;

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape → navigate home (only if not in input)
      if (e.key === 'Escape' && !e.target.matches('input, textarea, select')) {
        setAppMode(null);
        setCurrentQuestion(null);
        setLearningSession(null);
        setShowProgress(false);
        setExploringTopic(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleQuestionSelected = async (question) => {
    setCurrentQuestion(question);
    setLearningSession(null);
    setShowProgress(false);

    // Track visited question if user is logged in - send FULL question data
    if (user) {
      try {
        // Build a consistent question_id
        const questionId = question.question_id || question.id || `${question.platform}-${question.title}`;

        const questionToTrack = {
          question_id: questionId,
          title: question.title,
          difficulty: question.difficulty,
          platform: question.platform,
          description: question.description || '',
          examples: question.examples || [],
          tags: question.tags || [],
          tips: question.tips || [],
          language: question.preferredLanguage || '',
        };
        await visitQuestion(questionToTrack);

        // Check if we have a cached AI response for this question
        try {
          const cachedResult = await getCachedSession(questionId);
          if (cachedResult.success && cachedResult.session) {
            console.log('Found cached AI response for question:', questionId);
            setLearningSession(cachedResult.session);
          }
        } catch (cacheErr) {
          // No cached session, that's fine - user will get fresh AI response
          console.log('No cached session found, will generate fresh response');
        }
      } catch (error) {
        console.error('Failed to track question visit:', error);
        toast.error('Failed to track question visit');
      }
    }
  };

  const handleIntuitionSubmitted = async (session) => {
    setLearningSession(session);

    // Save the AI-generated session to MongoDB so we don't re-query AI
    if (user && currentQuestion) {
      try {
        const questionId = currentQuestion.question_id || currentQuestion.id ||
          `${currentQuestion.platform}-${currentQuestion.title}`;
        await saveLearningSession(questionId, currentQuestion, session);

        // Also update the question's score in visited_questions
        if (session.rating) {
          try {
            await updateQuestionScore(questionId, session.rating);
          } catch (err) {
            console.error('Failed to update question score:', err);
          }
        }
      } catch (error) {
        console.error('Failed to cache learning session:', error);
        toast.warning('Session works but could not save to cloud');
        // Non-critical, session still works in-memory
      }
    }
  };

  const handleNavigateHome = () => {
    setAppMode(null);
    setCurrentQuestion(null);
    setLearningSession(null);
    setShowProgress(false);
    setExploringTopic(null);
  };

  const handleModeSelect = (mode) => {
    const labels = {
      dsa: { label: 'Data Structures & Algorithms', subtitle: 'Practice & AI-powered explanations' },
      system_design: { label: 'System Design Studio', subtitle: 'Architectures, HLD/LLD diagrams & AI generation' }
    };
    if (mode) {
      setLastVisited({ mode, ...labels[mode] });
    }
    setAppMode(mode);
  };

  const handleReset = () => {
    setCurrentQuestion(null);
    setLearningSession(null);
    setExploringTopic(null);
  };

  const handleTopicClick = async (conceptName) => {
    setExploringTopic({ concept: conceptName, data: null, loading: true, error: null });
    setCurrentQuestion(null);
    setLearningSession(null);
    setShowProgress(false);
    try {
      const result = await exploreConcept(conceptName, {});
      setExploringTopic({ concept: conceptName, data: result, loading: false, error: null });
    } catch (err) {
      console.error('Failed to explore topic:', err);
      setExploringTopic({ concept: conceptName, data: null, loading: false, error: 'Failed to load topic details.' });
    }
  };

  const handleLoginSuccess = (userData, token) => {
    login(userData, token);
  };

  const handleSignupSuccess = (userData, token) => {
    login(userData, token);
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          background: bgGradient,
        }}
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  // Show login/signup if not authenticated
  if (!user) {
    if (showLanding) {
      return (
        <LandingPage
          onGetStarted={() => setShowLanding(false)}
          onLogin={() => {
            setShowLanding(false);
            setShowSignup(false);
          }}
        />
      );
    }

    if (showSignup) {
      return (
        <Signup
          onSignupSuccess={handleSignupSuccess}
          onSwitchToLogin={() => setShowSignup(false)}
        />
      );
    }
    return (
      <Login
        onLoginSuccess={handleLoginSuccess}
        onSwitchToSignup={() => setShowSignup(true)}
      />
    );
  }

  // Show progress view
  if (showProgress) {
    return (
      <Box sx={{ minHeight: '100vh', background: bgGradient }}>
        <Header
          onReset={handleReset}
          onLogout={logout}
          onShowProgress={() => setShowProgress(true)}
          onNavigateHome={handleNavigateHome}
          user={user}
        />
        <Box sx={{ maxWidth: 1400, margin: '0 auto', px: { xs: 1.5, sm: 2, md: 3 }, pb: 4 }}>
          <UserProgress
            onClose={() => setShowProgress(false)}
            onQuestionLoad={handleQuestionSelected}
          />
        </Box>
      </Box>
    );
  }

  // Main app view
  return (
    <Box sx={{ minHeight: '100vh', background: bgGradient }}>
      <Header
        onReset={handleReset}
        onLogout={logout}
        onShowProgress={() => setShowProgress(true)}
        onNavigateHome={handleNavigateHome}
        user={user}
      />
      <Box sx={{ maxWidth: 1400, margin: '0 auto', px: { xs: 1.5, sm: 2, md: 3 }, pb: { xs: 10, sm: 3 } }}>
        {!appMode ? (
          <ModeSelection onModeSelect={handleModeSelect} darkMode={darkMode} user={user} lastVisited={lastVisited} />
        ) : appMode === 'system_design' ? (
          <SystemDesignFlow onBack={() => setAppMode(null)} />
        ) : exploringTopic ? (
          // Standalone topic exploration view
          <Box>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => setExploringTopic(null)}
              sx={{ mb: 3 }}
            >
              Back to Home
            </Button>

            {exploringTopic.loading && (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8 }}>
                <CircularProgress size={50} />
                <Typography variant="body1" sx={{ mt: 2, color: '#6B6340' }}>
                  Loading {exploringTopic.concept}...
                </Typography>
              </Box>
            )}

            {exploringTopic.error && (
              <Alert severity="error" sx={{ mb: 3 }}>{exploringTopic.error}</Alert>
            )}

            {exploringTopic.data && !exploringTopic.loading && (
              <Card elevation={3}>
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                    <LightbulbIcon sx={{ color: '#FFC50F', fontSize: 32 }} />
                    <Typography variant="h4" sx={{ fontWeight: 700 }} className="text-black">
                      {exploringTopic.data.concept || exploringTopic.concept}
                    </Typography>
                  </Box>

                  <Divider sx={{ my: 3 }} />

                  {exploringTopic.data.definition && (
                    <>
                      <Typography variant="h6" gutterBottom className="text-black">Definition</Typography>
                      <Typography variant="body1" paragraph className="text-dark">
                        {exploringTopic.data.definition}
                      </Typography>
                    </>
                  )}

                  {exploringTopic.data.when_to_use && (
                    <>
                      <Typography variant="h6" gutterBottom sx={{ mt: 3 }} className="text-black">When to Use</Typography>
                      <Typography variant="body1" paragraph className="text-dark">
                        {exploringTopic.data.when_to_use}
                      </Typography>
                    </>
                  )}

                  {exploringTopic.data.explanation && (
                    <>
                      <Typography variant="h6" gutterBottom sx={{ mt: 3 }} className="text-black">Detailed Explanation</Typography>
                      <Typography variant="body1" paragraph className="text-dark">
                        {exploringTopic.data.explanation}
                      </Typography>
                    </>
                  )}

                  {exploringTopic.data.visual && (
                    <>
                      <Typography variant="h6" gutterBottom sx={{ mt: 3 }} className="text-black">Visual</Typography>
                      <Box sx={{ bgcolor: 'rgba(0,0,0,0.04)', p: 2, borderRadius: 2, fontFamily: 'monospace', whiteSpace: 'pre', overflowX: 'auto' }}>
                        {exploringTopic.data.visual}
                      </Box>
                    </>
                  )}

                  {exploringTopic.data.code_example && (
                    <>
                      <Typography variant="h6" gutterBottom sx={{ mt: 3 }} className="text-black">Code Example</Typography>
                      <CodeBlock code={exploringTopic.data.code_example} language="python" />
                    </>
                  )}

                  {exploringTopic.data.complexity && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="h6" gutterBottom className="text-black">Complexity</Typography>
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <Chip label={`Time: ${exploringTopic.data.complexity.time}`} color="primary" variant="outlined" />
                        <Chip label={`Space: ${exploringTopic.data.complexity.space}`} color="primary" variant="outlined" />
                      </Box>
                    </Box>
                  )}

                  {exploringTopic.data.pitfalls?.length > 0 && (
                    <>
                      <Typography variant="h6" gutterBottom sx={{ mt: 3 }} className="text-black">Common Pitfalls</Typography>
                      {exploringTopic.data.pitfalls.map((p, i) => (
                        <Alert key={i} severity="warning" sx={{ mb: 1 }}>{p}</Alert>
                      ))}
                    </>
                  )}

                  {exploringTopic.data.tips?.length > 0 && (
                    <>
                      <Typography variant="h6" gutterBottom sx={{ mt: 3 }} className="text-black">Pro Tips</Typography>
                      {exploringTopic.data.tips.map((t, i) => (
                        <Alert key={i} severity="success" sx={{ mb: 1 }}>{t}</Alert>
                      ))}
                    </>
                  )}

                  {exploringTopic.data.related_concepts?.length > 0 && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant="h6" gutterBottom className="text-black">Related Concepts</Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {exploringTopic.data.related_concepts.map((rc, i) => (
                          <Chip
                            key={i}
                            label={rc}
                            onClick={() => handleTopicClick(rc)}
                            variant="outlined"
                            sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'rgba(99,163,97,0.12)' } }}
                          />
                        ))}
                      </Box>
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}
          </Box>
        ) : !currentQuestion ? (
          <QuestionInput onQuestionSelected={handleQuestionSelected} onTopicClick={handleTopicClick} />
        ) : (
          <LearningFlow
            question={currentQuestion}
            learningSession={learningSession}
            onIntuitionSubmitted={handleIntuitionSubmitted}
            onReset={handleReset}
          />
        )}
      </Box>
    </Box>
  );
}

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem('dsa-dark-mode') === 'true'; } catch { return false; }
  });
  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      try { localStorage.setItem('dsa-dark-mode', String(next)); } catch { }
      return next;
    });
  };
  const theme = React.useMemo(() => createAppTheme(darkMode ? 'dark' : 'light'), [darkMode]);

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
  }, [darkMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <DarkModeContext.Provider value={{ darkMode, toggleDarkMode }}>
        <ToastProvider>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </ToastProvider>
      </DarkModeContext.Provider>
    </ThemeProvider>
  );
}

export default App;
