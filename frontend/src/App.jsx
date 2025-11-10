import React, { useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, CircularProgress } from '@mui/material';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Header from './components/Header';
import QuestionInput from './components/QuestionInput';
import LearningFlow from './components/LearningFlow';
import Login from './components/Login';
import Signup from './components/Signup';
import UserProgress from './components/UserProgress';
import LandingPage from './components/LandingPage';
import { visitQuestion } from './api';

const theme = createTheme({
  palette: {
    primary: {
      main: '#63A361', // Green
      light: '#7AB878',
      dark: '#4D8A4B',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#FFC50F', // Yellow/Gold
      light: '#FFD24D',
      dark: '#E6B00E',
      contrastText: '#5B532C',
    },
    background: {
      default: '#FDE7B3', // Light beige/cream
      paper: 'rgba(255, 255, 255, 0.7)',
    },
    text: {
      primary: '#5B532C', // Dark brown
      secondary: '#6B6340',
    },
    success: {
      main: '#63A361',
    },
    warning: {
      main: '#FFC50F',
    },
  },
  typography: {
    fontFamily: 'Roboto, sans-serif',
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(10px)',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(10px)',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.3)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '15px',
          textTransform: 'none',
          fontWeight: 600,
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
          borderColor: 'rgba(99, 163, 97, 0.5)',
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          '&:hover': {
            borderColor: 'rgba(99, 163, 97, 0.8)',
            background: 'rgba(255, 255, 255, 0.2)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            background: 'rgba(255, 255, 255, 0.3)',
            backdropFilter: 'blur(10px)',
            borderRadius: '12px',
            '& fieldset': {
              borderColor: 'rgba(255, 255, 255, 0.4)',
            },
            '&:hover fieldset': {
              borderColor: 'rgba(99, 163, 97, 0.5)',
            },
            '&.Mui-focused fieldset': {
              borderColor: 'rgba(99, 163, 97, 0.8)',
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.3)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.3)',
          backdropFilter: 'blur(10px)',
          borderRadius: '15px',
          border: '1px solid rgba(255, 255, 255, 0.3)',
        },
      },
    },
  },
});

function AppContent() {
  const { user, loading, login, logout } = useAuth();
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [learningSession, setLearningSession] = useState(null);
  const [showSignup, setShowSignup] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [showLanding, setShowLanding] = useState(true);

  const handleQuestionSelected = async (question) => {
    setCurrentQuestion(question);
    setLearningSession(null);
    
    // Track visited question if user is logged in
    if (user) {
      try {
        // Ensure question has required fields for tracking
        const questionToTrack = {
          question_id: question.id || question.question_id || `${question.platform}-${question.title}`,
          title: question.title,
          difficulty: question.difficulty,
          platform: question.platform,
          visited_at: new Date().toISOString()
        };
        await visitQuestion(questionToTrack);
      } catch (error) {
        console.error('Failed to track question visit:', error);
      }
    }
  };

  const handleIntuitionSubmitted = (session) => {
    setLearningSession(session);
  };

  const handleReset = () => {
    setCurrentQuestion(null);
    setLearningSession(null);
  };

  const handleLoginSuccess = (userData) => {
    login(userData);
  };

  const handleSignupSuccess = (userData) => {
    login(userData);
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #FDE7B3 0%, #FFD89B 100%)',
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
      <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #FDE7B3 0%, #FFD89B 100%)' }}>
        <Header
          onReset={handleReset}
          onLogout={logout}
          onShowProgress={() => setShowProgress(true)}
          user={user}
        />
        <Box sx={{ maxWidth: 1400, margin: '0 auto', padding: 3 }}>
          <UserProgress onClose={() => setShowProgress(false)} />
        </Box>
      </Box>
    );
  }

  // Main app view
  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #FDE7B3 0%, #FFD89B 100%)' }}>
      <Header
        onReset={handleReset}
        onLogout={logout}
        onShowProgress={() => setShowProgress(true)}
        user={user}
      />
      <Box sx={{ maxWidth: 1400, margin: '0 auto', padding: 3 }}>
        {!currentQuestion ? (
          <QuestionInput onQuestionSelected={handleQuestionSelected} />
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
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
