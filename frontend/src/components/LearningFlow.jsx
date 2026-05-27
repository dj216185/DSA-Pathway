import React, { useState } from 'react';
import { Box, Stepper, Step, StepLabel, Paper, Fab, Tooltip } from '@mui/material';
import CodeIcon from '@mui/icons-material/Code';
import QuestionDisplay from './QuestionDisplay';
import IntuitionInput from './IntuitionInput';
import SolutionReview from './SolutionReview';
import ConceptExplorer from './ConceptExplorer';
import TimerBar from './TimerBar';
import CodePlayground from './CodePlayground';
import { useToast } from '../contexts/ToastContext';

const steps = ['View Problem', 'Share Your Intuition', 'Review Solution', 'Explore Concepts'];

const LearningFlow = ({ question, learningSession, onIntuitionSubmitted, onReset }) => {
  const [activeStep, setActiveStep] = useState(learningSession ? 2 : 0);
  const [showTimer, setShowTimer] = useState(false);
  const [timerActive, setTimerActive] = useState(false);
  const [timerDuration, setTimerDuration] = useState(20); // Default 20 mins
  const [showCodePlayground, setShowCodePlayground] = useState(false);
  const toast = useToast();

  const handleStartTimer = (duration) => {
    if (showTimer && !duration) {
      // If no duration passed but timer is shown, just ensure it's active or toggle
      // The toggle logic is mainly handled by TimerBar controls now
      return;
    }

    // Set duration based on input or difficulty default
    let d = duration;
    if (!d) {
      const diff = question.difficulty?.toLowerCase();
      d = 20; // Default
      if (diff === 'medium') d = 30;
      if (diff === 'hard') d = 45;
    }

    setTimerDuration(d);
    setShowTimer(true);
    setTimerActive(true);
    toast.info(`Timer started for ${d} minutes`);
  };

  const handleStopTimer = () => {
    setTimerActive(false);
    setShowTimer(false);
    toast.info("Timer stopped");
  };

  const handleTimeUp = () => {
    setTimerActive(false);
    toast.warning("Time's up! Wrap up your thoughts.");
  };

  const handleTimerToggle = () => {
    setTimerActive(!timerActive);
  };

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
      {showTimer && (
        <TimerBar
          duration={timerDuration}
          active={timerActive}
          onTimeUp={handleTimeUp}
          onToggle={handleTimerToggle}
          onStop={handleStopTimer}
        />
      )}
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
          <QuestionDisplay
            question={question}
            onNext={handleNext}
            onStartTimer={handleStartTimer}
            isTimerActive={showTimer && timerActive}
          />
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

      {/* Code Playground Toggle & Component */}
      <Tooltip title="Open Scratchpad" placement="left">
        <Fab
          color="primary"
          aria-label="code"
          onClick={() => setShowCodePlayground(!showCodePlayground)}
          sx={{
            position: 'fixed',
            bottom: 30,
            right: 30,
            backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            zIndex: 1200, // Below playground (1300)
          }}
        >
          <CodeIcon />
        </Fab>
      </Tooltip>

      <CodePlayground
        isOpen={showCodePlayground}
        onClose={() => setShowCodePlayground(false)}
        questionId={question.id || question.question_id}
      />
    </Box>
  );
};

export default LearningFlow;
