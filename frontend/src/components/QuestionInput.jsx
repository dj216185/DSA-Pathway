import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Box,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
  LinearProgress,
  Chip,
  Divider,
  Skeleton,
  Fade,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import LocalLibraryIcon from '@mui/icons-material/LocalLibrary';
import WhatshotIcon from '@mui/icons-material/Whatshot';
import RestoreIcon from '@mui/icons-material/Restore';
import { fetchQuestion, getRandomQuestion, getLastQuestion, getTopics, getDueReviews } from '../api';

const getDifficultyColor = (difficulty) => {
  const lower = difficulty?.toLowerCase();
  if (lower === 'easy') return '#63A361';
  if (lower === 'medium') return '#FFC50F';
  if (lower === 'hard') return '#E63946';
  return '#888';
};

const getStreakMessage = (streak) => {
  if (!streak || streak === 0) return "Start your streak today! 💪";
  if (streak === 1) return "Day 1 — Consistency starts today! 🌱";
  if (streak <= 3) return `${streak} days strong — Keep it going! 🔥`;
  if (streak <= 7) return `${streak} days — One week of growth! ⭐`;
  if (streak <= 14) return `${streak} days — You're building real momentum! 🚀`;
  if (streak <= 30) return `${streak} days — Serious dedication! 💎`;
  return `${streak} days — You're unstoppable! 🏆`;
};

const QuestionInput = ({ onQuestionSelected, onTopicClick }) => {
  const [platform, setPlatform] = useState('leetcode');
  const [questionId, setQuestionId] = useState('');
  const [language, setLanguage] = useState('python');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastQuestion, setLastQuestion] = useState(null);
  const [topics, setTopics] = useState([]);
  const [streakData, setStreakData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dueReviews, setDueReviews] = useState([]);

  useEffect(() => {
    // Fetch resume data and topics on mount
    const fetchDashboardData = async () => {
      try {
        const [lastResult, topicsResult, reviewsResult] = await Promise.allSettled([
          getLastQuestion(),
          getTopics(6),
          getDueReviews(),
        ]);

        if (lastResult.status === 'fulfilled' && lastResult.value.success) {
          setLastQuestion(lastResult.value.question);
        }
        if (topicsResult.status === 'fulfilled' && topicsResult.value.success) {
          setTopics(topicsResult.value.topics || []);
        }
        if (reviewsResult.status === 'fulfilled' && reviewsResult.value.success) {
          setDueReviews(reviewsResult.value.questions || []);
        }
      } catch (err) {
        console.log('Dashboard data not available:', err);
      } finally {
        setDashboardLoading(false);
      }
    };

    // Also try to get streak from localStorage user data
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const user = JSON.parse(savedUser);
        setStreakData({
          login_streak: user.login_streak || 0,
          total_logins: user.total_logins || 0,
        });
      }
    } catch (e) {
      // ignore
    }

    fetchDashboardData();
  }, []);

  const handleFetchQuestion = async () => {
    if (!questionId.trim()) {
      setError('Please enter a question ID');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const question = await fetchQuestion(platform, questionId);
      question.preferredLanguage = language;
      onQuestionSelected(question);
    } catch (err) {
      setError('Failed to fetch question. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRandomQuestion = async () => {
    setLoading(true);
    setError('');

    try {
      const question = await getRandomQuestion();
      question.preferredLanguage = language;
      onQuestionSelected(question);
    } catch (err) {
      setError('Failed to fetch random question. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResumeQuestion = () => {
    if (lastQuestion) {
      // Reconstruct the full question from saved data
      const resumeQ = {
        question_id: lastQuestion.question_id,
        id: lastQuestion.question_id,
        title: lastQuestion.title,
        platform: lastQuestion.platform || 'leetcode',
        difficulty: lastQuestion.difficulty,
        description: lastQuestion.description || '',
        examples: lastQuestion.examples || [],
        tags: lastQuestion.tags || [],
        tips: lastQuestion.tips || [],
        preferredLanguage: lastQuestion.language || language,
      };
      onQuestionSelected(resumeQ);
    }
  };


  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom align="center" sx={{ mb: 2, fontWeight: 'bold' }} className="text-black">
        Start Your Learning Journey
      </Typography>

      {/* Streak & Motivation */}
      {streakData && (
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mb: 1 }}>
            <Chip
              icon={<WhatshotIcon />}
              label={`${streakData.login_streak} day streak`}
              sx={{ bgcolor: 'rgba(230,57,70,0.1)', color: '#B71C1C', fontWeight: 600 }}
            />
            <Chip
              label={`${streakData.total_logins} total sessions`}
              sx={{ bgcolor: 'rgba(99,163,97,0.12)', color: 'text.primary', fontWeight: 500 }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
            {getStreakMessage(streakData.login_streak)}
          </Typography>
        </Box>
      )}

      {/* Review Queue - Spaced Repetition */}
      {!dashboardLoading && dueReviews.length > 0 && (
        <Grid container spacing={3} justifyContent="center" sx={{ mb: 3 }}>
          <Grid item xs={12} md={8} lg={6}>
            <Card
              elevation={3}
              sx={{
                bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 193, 7, 0.15)' : '#FFF8E1',
                border: (theme) => `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 193, 7, 0.3)' : '#FFC107'}`,
                position: 'relative',
                overflow: 'visible'
              }}
            >
              <Chip
                label={`${dueReviews.length} Due for Review`}
                color="warning"
                size="small"
                icon={<RestoreIcon />}
                sx={{
                  position: 'absolute',
                  top: -12,
                  left: 20,
                  fontWeight: 'bold',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}
              />
              <CardContent sx={{ pt: 3 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: (theme) => theme.palette.mode === 'dark' ? '#ffd54f' : '#B08800' }}>
                  Refresh your memory with spaced repetition:
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {dueReviews.slice(0, 3).map((q) => (
                    <Box
                      key={q.question_id}
                      onClick={() => onQuestionSelected(q)}
                      sx={{
                        p: 1.5,
                        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.6)',
                        borderRadius: 2,
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        transition: 'all 0.2s',
                        '&:hover': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#fff', transform: 'translateX(4px)', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }
                      }}
                    >
                      <Box>
                        <Typography variant="body2" fontWeight={600} color="text.primary">
                          {q.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {q.platform} • {q.difficulty}
                        </Typography>
                      </Box>
                      <PlayArrowIcon color="warning" />
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Row 1: Select a DSA Problem — centered */}
      <Grid container spacing={3} justifyContent="center">
        <Grid item xs={12} md={8} lg={6}>
          <Card elevation={3}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" gutterBottom sx={{ mb: 3 }} className="text-black">
                Select a DSA Problem
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Platform</InputLabel>
                <Select
                  value={platform}
                  label="Platform"
                  onChange={(e) => setPlatform(e.target.value)}
                  disabled={loading}
                >
                  <MenuItem value="leetcode">LeetCode</MenuItem>
                  <MenuItem value="hackerrank">HackerRank</MenuItem>
                  <MenuItem value="codeforces">Codeforces</MenuItem>
                  <MenuItem value="geeksforgeeks">GeeksforGeeks</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Programming Language</InputLabel>
                <Select
                  value={language}
                  label="Programming Language"
                  onChange={(e) => setLanguage(e.target.value)}
                  disabled={loading}
                >
                  <MenuItem value="python">Python</MenuItem>
                  <MenuItem value="cpp">C++</MenuItem>
                  <MenuItem value="c">C</MenuItem>
                  <MenuItem value="java">Java</MenuItem>
                  <MenuItem value="javascript">JavaScript</MenuItem>
                  <MenuItem value="typescript">TypeScript</MenuItem>
                  <MenuItem value="go">Go</MenuItem>
                  <MenuItem value="rust">Rust</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Question ID or Number"
                placeholder="e.g., 1, 2, 15"
                value={questionId}
                onChange={(e) => setQuestionId(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleFetchQuestion()}
                disabled={loading}
                sx={{ mb: 3 }}
              />

              <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={loading ? <CircularProgress size={20} /> : <SearchIcon />}
                  onClick={handleFetchQuestion}
                  disabled={loading}
                  size="large"
                >
                  {loading ? 'Fetching...' : 'Fetch Question'}
                </Button>

                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={loading ? <CircularProgress size={20} /> : <ShuffleIcon />}
                  onClick={handleRandomQuestion}
                  disabled={loading}
                  size="large"
                >
                  Random Question
                </Button>
              </Box>

              {loading && (
                <Box sx={{ mt: 2 }}>
                  <LinearProgress
                    sx={{
                      borderRadius: '10px',
                      height: '6px',
                      backgroundColor: 'rgba(99, 163, 97, 0.2)',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: '#63A361',
                        borderRadius: '10px',
                      }
                    }}
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 1, display: 'block', textAlign: 'center' }}
                  >
                    Fetching question...
                  </Typography>
                </Box>
              )}

              <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
                Enter a question ID from your preferred platform, or get a random question to practice
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Row 2: Resume + Topics (with skeleton while loading) */}
      {dashboardLoading ? (
        <Grid container spacing={3} sx={{ mt: 0 }}>
          <Grid item xs={12} md={6}>
            <Card elevation={3}>
              <CardContent sx={{ p: 3 }}>
                <Skeleton variant="text" width={180} height={20} sx={{ mb: 1 }} />
                <Skeleton variant="text" width={250} height={32} />
                <Skeleton variant="rounded" width={70} height={24} sx={{ mt: 1, borderRadius: '12px' }} />
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card elevation={2}>
              <CardContent sx={{ p: 3 }}>
                <Skeleton variant="text" width={150} height={24} sx={{ mb: 2 }} />
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {[1, 2, 3, 4, 5, 6].map(i => (
                    <Skeleton key={i} variant="rounded" width={90} height={32} sx={{ borderRadius: '16px' }} />
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      ) : (lastQuestion || topics.length > 0) && (
        <Grid container spacing={3} sx={{ mt: 0 }}>
          {/* Resume Card */}
          {lastQuestion && (
            <Grid item xs={12} md={6}>
              <Card
                elevation={3}
                sx={{
                  border: '2px solid rgba(99,163,97,0.3)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  height: '100%',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 24px rgba(99,163,97,0.2)',
                  },
                }}
                onClick={handleResumeQuestion}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="caption" sx={{ color: '#63A361', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                        Resume Where You Left Off
                      </Typography>
                      <Typography variant="h6" className="text-black" sx={{ fontWeight: 600, mt: 0.5 }}>
                        {lastQuestion.title}
                      </Typography>
                      <Chip
                        label={lastQuestion.difficulty}
                        size="small"
                        sx={{
                          mt: 1,
                          bgcolor: `${getDifficultyColor(lastQuestion.difficulty)}20`,
                          color: getDifficultyColor(lastQuestion.difficulty),
                          fontWeight: 600,
                        }}
                      />
                    </Box>
                    <PlayArrowIcon sx={{ fontSize: 40, color: '#63A361', opacity: 0.7 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Topics Explored — global community topics */}
          {topics.length > 0 && (
            <Grid item xs={12} md={6}>
              <Card elevation={2} sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <LocalLibraryIcon sx={{ color: '#63A361' }} />
                    <Typography variant="subtitle1" className="text-black" sx={{ fontWeight: 600 }}>
                      Topics Explored
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {topics.map((t, i) => (
                      <Chip
                        key={t.concept || i}
                        label={t.concept}
                        variant="outlined"
                        onClick={() => onTopicClick && onTopicClick(t.concept)}
                        sx={{
                          fontWeight: 500,
                          borderColor: 'rgba(99,163,97,0.4)',
                          color: '#2e7d32',
                          bgcolor: 'rgba(99,163,97,0.06)',
                          transition: 'all 0.15s ease',
                          '&:hover': {
                            bgcolor: 'rgba(99,163,97,0.18)',
                            borderColor: '#63A361',
                          },
                        }}
                      />
                    ))}
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                    Topics explored by the community — click one while solving a problem to deep-dive!
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  );
};

export default QuestionInput;
