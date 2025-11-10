import React, { useState } from 'react';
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
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import { fetchQuestion, getRandomQuestion } from '../api';

const QuestionInput = ({ onQuestionSelected }) => {
  const [platform, setPlatform] = useState('leetcode');
  const [questionId, setQuestionId] = useState('');
  const [language, setLanguage] = useState('python');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom align="center" sx={{ mb: 4, fontWeight: 'bold' }}>
        Start Your Learning Journey
      </Typography>

      <Grid container spacing={3} justifyContent="center">
        <Grid item xs={12} md={8} lg={6}>
          <Card elevation={3}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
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
    </Box>
  );
};

export default QuestionInput;
