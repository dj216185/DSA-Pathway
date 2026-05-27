import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HomeIcon from '@mui/icons-material/Home';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import QuizIcon from '@mui/icons-material/Quiz';
import { exploreConcept, getPracticeQuestions } from '../api';
import CodeBlock from './CodeBlock';

const ConceptExplorer = ({ session, question, onBack, onReset }) => {
  const [selectedConcept, setSelectedConcept] = useState(null);
  const [conceptDetails, setConceptDetails] = useState(null);
  const [practiceQuestions, setPracticeQuestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleExploreConcept = async (concept) => {
    setSelectedConcept(concept);
    setLoading(true);
    setError('');

    try {
      const details = await exploreConcept(concept, {
        question: question.title,
        preferredLanguage: question.preferredLanguage || 'python'
      });
      setConceptDetails(details);
    } catch (err) {
      setError('Failed to load concept details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGetPractice = async (concept, difficulty = 'easy') => {
    setLoading(true);
    setError('');

    try {
      const questions = await getPracticeQuestions(concept, difficulty);
      setPracticeQuestions(questions);
    } catch (err) {
      setError('Failed to load practice questions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Card elevation={3} sx={{ mb: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ mb: 3, color: (theme) => theme.palette.mode === 'dark' ? '#ffd54f' : '#5B532C', fontWeight: 700 }}>
            🎯 Master These Concepts
          </Typography>

          <Typography variant="body1" paragraph sx={{ color: (theme) => theme.palette.mode === 'dark' ? 'text.secondary' : '#6B6340' }}>
            Click on any concept to learn more and get practice problems!
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {session.key_concepts?.map((concept, index) => (
              <Chip
                key={index}
                label={concept}
                onClick={() => handleExploreConcept(concept)}
                color={selectedConcept === concept ? 'primary' : 'default'}
                sx={{
                  fontSize: '1rem',
                  py: 2.5,
                  cursor: 'pointer',
                  '&:hover': { transform: 'scale(1.05)' }
                }}
                icon={<LightbulbIcon />}
              />
            ))}
          </Box>
        </CardContent>
      </Card>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {conceptDetails && !loading && (
        <Card elevation={3} sx={{ mb: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom>
              {conceptDetails.concept}
            </Typography>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Definition
            </Typography>
            <Typography variant="body1" paragraph>
              {conceptDetails.definition}
            </Typography>

            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              When to Use
            </Typography>
            <Typography variant="body1" paragraph>
              {conceptDetails.when_to_use}
            </Typography>

            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Detailed Explanation
            </Typography>
            <Typography variant="body1" paragraph>
              {conceptDetails.explanation}
            </Typography>

            {conceptDetails.visual && (
              <>
                <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                  Visual Representation
                </Typography>
                <Box sx={{
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'grey.100',
                  p: 2,
                  borderRadius: 2,
                  fontFamily: 'monospace',
                  whiteSpace: 'pre',
                  overflowX: 'auto',
                  border: (theme) => theme.palette.mode === 'dark' ? '1px solid rgba(255,255,255,0.1)' : 'none'
                }}>
                  {conceptDetails.visual}
                </Box>
              </>
            )}

            {conceptDetails.code_example && (
              <>
                <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                  Code Example
                </Typography>
                <CodeBlock
                  code={conceptDetails.code_example}
                  language={question.preferredLanguage || 'python'}
                />
              </>
            )}

            {conceptDetails.complexity && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Complexity
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Chip label={`Time: ${conceptDetails.complexity.time}`} color="primary" variant="outlined" />
                  <Chip label={`Space: ${conceptDetails.complexity.space}`} color="primary" variant="outlined" />
                </Box>
              </Box>
            )}

            {conceptDetails.pitfalls && conceptDetails.pitfalls.length > 0 && (
              <>
                <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                  Common Pitfalls
                </Typography>
                {conceptDetails.pitfalls.map((pitfall, index) => (
                  <Alert key={index} severity="warning" sx={{ mb: 1 }}>
                    {pitfall}
                  </Alert>
                ))}
              </>
            )}

            {conceptDetails.tips && conceptDetails.tips.length > 0 && (
              <>
                <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                  Pro Tips
                </Typography>
                {conceptDetails.tips.map((tip, index) => (
                  <Alert key={index} severity="success" sx={{ mb: 1 }}>
                    {tip}
                  </Alert>
                ))}
              </>
            )}

            {conceptDetails.related_concepts && conceptDetails.related_concepts.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Related Concepts to Explore
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {conceptDetails.related_concepts.map((concept, index) => (
                    <Chip
                      key={index}
                      label={concept}
                      onClick={() => handleExploreConcept(concept)}
                      variant="outlined"
                      sx={{ cursor: 'pointer' }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            <Box sx={{ mt: 4 }}>
              <Button
                variant="contained"
                startIcon={<QuizIcon />}
                onClick={() => handleGetPractice(selectedConcept)}
                size="large"
                fullWidth
              >
                Get Practice Problems
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {practiceQuestions && !loading && (
        <Card elevation={3} sx={{ mb: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
              Practice Problems - {practiceQuestions.difficulty}
            </Typography>

            {practiceQuestions.questions?.map((q, index) => (
              <Accordion key={index}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="h6">
                    {index + 1}. {q.title}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography paragraph>
                    {q.description}
                  </Typography>

                  {q.hints && q.hints.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Hints:
                      </Typography>
                      {q.hints.map((hint, idx) => (
                        <Alert key={idx} severity="info" sx={{ mb: 1 }}>
                          {hint}
                        </Alert>
                      ))}
                    </Box>
                  )}

                  {q.learning_objective && (
                    <Alert severity="success" sx={{ mt: 2 }}>
                      <strong>Learning Objective:</strong> {q.learning_objective}
                    </Alert>
                  )}
                </AccordionDetails>
              </Accordion>
            ))}

            {practiceQuestions.next_level && (
              <Box sx={{ mt: 3 }}>
                <Button
                  variant="outlined"
                  onClick={() => handleGetPractice(selectedConcept, practiceQuestions.next_level)}
                >
                  Try {practiceQuestions.next_level} Level
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={onBack}
        >
          Back to Solution
        </Button>

        <Button
          variant="contained"
          startIcon={<HomeIcon />}
          onClick={onReset}
          color="secondary"
        >
          Start New Problem
        </Button>
      </Box>
    </Box>
  );
};

export default ConceptExplorer;
