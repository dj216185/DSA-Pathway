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

const SolutionReview = ({ question, session, onNext, onBack }) => {
  const [expandedSection, setExpandedSection] = useState(false);

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpandedSection(isExpanded ? panel : false);
  };

  return (
    <Box>
      <Card elevation={3} sx={{ mb: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
            Feedback on Your Intuition
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <Typography variant="body1">Your Score:</Typography>
            <Rating value={session.rating / 2} readOnly precision={0.5} />
            <Chip label={`${session.rating}/10`} color="primary" />
          </Box>

          <Alert severity="info" sx={{ mb: 3 }}>
            {session.review}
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
                  sx={{ mr: 1, mb: 1 }}
                  variant="outlined"
                  color="secondary"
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
                          sx={{ mr: 1, mb: 1 }}
                          color="secondary"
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
            <Typography variant="h6" gutterBottom sx={{ color: '#5B532C', fontWeight: 600 }}>
              Key Concepts to Master
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {session.key_concepts.map((concept, index) => (
                <Chip 
                  key={index} 
                  label={concept} 
                  color="primary"
                  sx={{ fontSize: '1rem', py: 2 }}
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
