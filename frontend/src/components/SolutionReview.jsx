import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  Divider,
  Alert,
  Rating,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CodeIcon from '@mui/icons-material/Code';
import CodeBlock from './CodeBlock';
import { saveSelfAssessment } from '../api';
import { useToast } from '../contexts/ToastContext';

const SolutionReview = ({ question, session, onNext, onBack }) => {
  const [expandedSection, setExpandedSection] = useState(false);
  const [selfAssessment, setSelfAssessment] = useState(null);
  const toast = useToast();

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpandedSection(isExpanded ? panel : false);
  };

  const handleSelfAssessment = async (assessment) => {
    setSelfAssessment(assessment);
    try {
      const qId = question.question_id || question.id || `${question.platform}_${question.title}`;
      await saveSelfAssessment(qId, assessment);
      toast.success(`Feedback saved: ${assessment}`);
    } catch (err) {
      console.error('Failed to save self-assessment:', err);
      toast.info('Feedback noted locally');
    }
  };

  return (
    <Box>
      <Card elevation={3} sx={{ mb: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
            Feedback on Your Intuition
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <Typography variant="body1" className="text-black">Your Score:</Typography>
            <Rating value={session.rating / 2} readOnly precision={0.5} />
            <Chip label={`${session.rating}/10`} sx={{ bgcolor: 'rgba(99,163,97,0.15)', color: 'text.primary', fontWeight: 600 }} />
          </Box>

          {/* Self-Assessment */}
          <Box sx={{ mb: 3, p: 2, borderRadius: 3, bgcolor: 'rgba(99,163,97,0.06)', border: '1px solid rgba(99,163,97,0.15)' }}>
            <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
              How did you find this problem?
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              {[
                { label: '😊 Easy', value: 'easy', color: '#63A361' },
                { label: '👍 Just Right', value: 'just_right', color: '#FFC50F' },
                { label: '😤 Too Hard', value: 'too_hard', color: '#e53935' },
              ].map(({ label, value, color }) => (
                <Button
                  key={value}
                  variant={selfAssessment === value ? 'contained' : 'outlined'}
                  onClick={() => handleSelfAssessment(value)}
                  disabled={!!selfAssessment}
                  sx={{
                    borderRadius: '20px',
                    px: 2.5,
                    py: 1,
                    fontSize: '0.9rem',
                    borderColor: `${color}80`,
                    color: selfAssessment === value ? '#fff' : color,
                    bgcolor: selfAssessment === value ? color : 'transparent',
                    '&:hover': { bgcolor: `${color}20`, borderColor: color },
                    '&.Mui-disabled': {
                      bgcolor: selfAssessment === value ? color : 'transparent',
                      color: selfAssessment === value ? '#fff' : `${color}60`,
                      borderColor: `${color}30`,
                      opacity: selfAssessment === value ? 1 : 0.5,
                    },
                  }}
                >
                  {label}
                </Button>
              ))}
            </Box>
            {selfAssessment && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Thanks! This helps calibrate future recommendations.
              </Typography>
            )}
          </Box>

          <Alert severity="info" sx={{ mb: 3 }}>
            {session.review?.split('\n').filter(line => line.trim()).map((line, i) => (
              <Typography key={i} variant="body2" sx={{ mb: 0.5 }} className="text-black">
                {line}
              </Typography>
            )) || session.review}
          </Alert>

          {session.suggestions && session.suggestions.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Suggestions for Improvement
              </Typography>
              {session.suggestions.map((suggestion, index) => (
                <Chip
                  key={index}
                  label={suggestion}
                  sx={{ mr: 1, mb: 1, bgcolor: 'rgba(255,197,15,0.15)', color: 'text.primary', borderColor: 'rgba(255,197,15,0.4)' }}
                  variant="outlined"
                />
              ))}
            </Box>
          )}
        </CardContent>
      </Card>

      <Card elevation={3} sx={{ mb: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <CodeIcon color="primary" />
            <Typography variant="h5">Optimal Solution</Typography>
          </Box>

          {session.optimal_solution && (
            <>
              <CodeBlock
                code={session.optimal_solution.code}
                language={question.preferredLanguage || 'python'}
              />

              <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                <Chip
                  label={`Time: ${session.optimal_solution.time_complexity}`}
                  color="primary"
                  variant="outlined"
                />
                <Chip
                  label={`Space: ${session.optimal_solution.space_complexity}`}
                  color="primary"
                  variant="outlined"
                />
              </Box>
            </>
          )}
        </CardContent>
      </Card>

      {session.code_sections && session.code_sections.length > 0 && (
        <Card elevation={3} sx={{ mb: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
              Code Breakdown
            </Typography>

            {session.code_sections.map((section, index) => (
              <Accordion
                key={index}
                expanded={expandedSection === `section-${index}`}
                onChange={handleAccordionChange(`section-${index}`)}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography sx={{ fontWeight: 'bold' }}>
                    Lines {section.lines[0]}-{section.lines[1]}: {section.description}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography paragraph>
                    {section.explanation}
                  </Typography>

                  {section.concepts && section.concepts.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Key Concepts:
                      </Typography>
                      {section.concepts.map((concept, idx) => (
                        <Chip
                          key={idx}
                          label={concept}
                          size="small"
                          sx={{ mr: 1, mb: 1, bgcolor: 'rgba(255,197,15,0.15)', color: 'text.primary', borderColor: 'rgba(255,197,15,0.4)' }}
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  )}
                </AccordionDetails>
              </Accordion>
            ))}
          </CardContent>
        </Card>
      )}

      {session.key_concepts && session.key_concepts.length > 0 && (
        <Card elevation={3} sx={{ mb: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h6" gutterBottom sx={{ color: 'text.secondary', fontWeight: 600 }}>
              Key Concepts to Master
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {session.key_concepts.map((concept, index) => (
                <Chip
                  key={index}
                  label={concept}
                  sx={{ fontSize: '1rem', py: 2, bgcolor: 'rgba(99,163,97,0.15)', color: 'text.primary', fontWeight: 500 }}
                />
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={onBack}
        >
          Back
        </Button>

        <Button
          variant="contained"
          endIcon={<ArrowForwardIcon />}
          onClick={onNext}
          size="large"
        >
          Explore Concepts
        </Button>
      </Box>
    </Box>
  );
};

export default SolutionReview;
