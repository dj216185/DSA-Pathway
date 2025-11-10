import React, { useState } from 'react';
import { Box, Stepper, Step, StepLabel, Paper } from '@mui/material';
import QuestionDisplay from './QuestionDisplay';
import IntuitionInput from './IntuitionInput';
import SolutionReview from './SolutionReview';
import ConceptExplorer from './ConceptExplorer';

const steps = ['View Problem', 'Share Your Intuition', 'Review Solution', 'Explore Concepts'];

const LearningFlow = ({ question, learningSession, onIntuitionSubmitted, onReset }) => {
  const [activeStep, setActiveStep] = useState(learningSession ? 2 : 0);

  const handleNext = () => {
    setActiveStep((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const handleBack = () => {
    setActiveStep((prev) => Math.max(prev - 1, 0));
  };

  const handleIntuitionSubmit = (session) => {
    onIntuitionSubmitted(session);
    setActiveStep(2);
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      <Box sx={{ mt: 3 }}>
        {activeStep === 0 && (
          <QuestionDisplay question={question} onNext={handleNext} />
        )}
        {activeStep === 1 && (
          <IntuitionInput 
            question={question} 
            onBack={handleBack}
            onSubmit={handleIntuitionSubmit}
          />
        )}
        {activeStep === 2 && learningSession && (
          <SolutionReview 
            question={question}
            session={learningSession}
            onNext={handleNext}
            onBack={handleBack}
          />
        )}
        {activeStep === 3 && learningSession && (
          <ConceptExplorer 
            session={learningSession}
            question={question}
            onBack={handleBack}
            onReset={onReset}
          />
        )}
      </Box>
    </Box>
  );
};

export default LearningFlow;
