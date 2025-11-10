import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SendIcon from '@mui/icons-material/Send';
import { submitIntuition } from '../api';

const IntuitionInput = ({ question, onBack, onSubmit }) => {
  const [intuition, setIntuition] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!intuition.trim()) {
      setError('Please share your thinking process');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const session = await submitIntuition(question, intuition);
      onSubmit(session);
    } catch (err) {
      setError('Failed to analyze your intuition. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card elevation={3}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
          Share Your Intuition
        </Typography>

        <Typography variant="body1" paragraph color="text.secondary">
          Take a moment to think about this problem. How would you approach it? 
          Don't worry about getting it perfect - this is a learning process!
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          multiline
          rows={8}
          label="Your Thought Process"
          placeholder="Describe your approach... What data structures would you use? What's your strategy? What edge cases do you see?"
          value={intuition}
          onChange={(e) => setIntuition(e.target.value)}
          disabled={loading}
          sx={{ mb: 3 }}
        />

        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 3 }}>
          Example: "I think I could use a hash map to store the values I've seen, then iterate through 
          the array once to check if the complement exists..."
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={onBack}
            disabled={loading}
          >
            Back
          </Button>

          <Button
            variant="contained"
            endIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
            onClick={handleSubmit}
            disabled={loading}
            size="large"
          >
            {loading ? 'Analyzing...' : 'Submit Intuition'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default IntuitionInput;
