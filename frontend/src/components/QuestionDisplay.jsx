import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  Button,
  Divider,
  Link,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

const QuestionDisplay = ({ question, onNext }) => {
  const getDifficultyColor = (difficulty) => {
    const lower = difficulty?.toLowerCase();
    if (lower === 'easy') return { bgcolor: '#63A361', color: '#fff' };
    if (lower === 'medium') return { bgcolor: '#FFC50F', color: '#5B532C' };
    if (lower === 'hard') return { bgcolor: '#E63946', color: '#fff' };
    return { bgcolor: '#888', color: '#fff' };
  };

  const getProblemUrl = (platform, question) => {
    const slug = question.url_slug || question.title?.toLowerCase().replace(/\s+/g, '-') || question.id;
    const urls = {
      leetcode: `https://leetcode.com/problems/${slug}/`,
      hackerrank: `https://www.hackerrank.com/challenges/${slug}/`,
      codeforces: `https://codeforces.com/problemset/problem/${question.id}/`,
      geeksforgeeks: `https://practice.geeksforgeeks.org/problems/${slug}/`,
    };
    return urls[platform?.toLowerCase()] || '#';
  };

  return (
    <Card elevation={3}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            {question.title}
          </Typography>
          <Chip 
            label={question.difficulty} 
            sx={{ 
              fontWeight: 'bold',
              ...getDifficultyColor(question.difficulty)
            }}
          />
        </Box>

        <Box sx={{ mb: 3, display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
          <Chip label={question.platform} variant="outlined" size="small" />
          <Chip label={`#${question.id}`} variant="outlined" size="small" />
          {question.preferredLanguage && (
            <Chip 
              label={question.preferredLanguage.toUpperCase()} 
              color="primary" 
              size="small" 
            />
          )}
          {question.platform && question.platform !== 'random' && (
            <Link
              href={getProblemUrl(question.platform, question)}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ display: 'flex', alignItems: 'center', ml: 'auto' }}
            >
              <Button
                variant="outlined"
                size="small"
                startIcon={<OpenInNewIcon />}
              >
                View on {question.platform}
              </Button>
            </Link>
          )}
        </Box>

        <Divider sx={{ my: 3 }} />

        <Typography variant="h6" gutterBottom sx={{ mt: 3, mb: 2 }}>
          Problem Description
        </Typography>
        <Typography variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
          {question.description}
        </Typography>

        {question.examples && question.examples.length > 0 && (
          <>
            <Typography variant="h6" gutterBottom sx={{ mt: 3, mb: 2 }}>
              Examples
            </Typography>
            {question.examples.map((example, index) => (
              <Box 
                key={index} 
                sx={{ 
                  bgcolor: 'grey.100', 
                  p: 2, 
                  borderRadius: 1, 
                  mb: 2,
                  fontFamily: 'monospace'
                }}
              >
                <Typography variant="body2" gutterBottom>
                  <strong>Input:</strong> {example.input}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Output:</strong> {example.output}
                </Typography>
                {example.explanation && (
                  <Typography variant="body2" color="text.secondary">
                    <strong>Explanation:</strong> {example.explanation}
                  </Typography>
                )}
              </Box>
            ))}
          </>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
          <Button
            variant="contained"
            endIcon={<ArrowForwardIcon />}
            onClick={onNext}
            size="large"
          >
            Share Your Intuition
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default QuestionDisplay;
