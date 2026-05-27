import React, { useState } from 'react';
import {
    Box, Typography, Paper, Button, Slider, Chip, IconButton, Tooltip
} from '@mui/material';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import Mermaid from './Mermaid';
import { getScalingSteps } from '../data/systemDesignHelpers';

const ScalingEvolution = ({ design, darkMode }) => {
    const steps = getScalingSteps(design.id);
    const [currentStep, setCurrentStep] = useState(0);

    if (steps.length === 0) {
        return (
            <Box sx={{ textAlign: 'center', py: 6, opacity: 0.5 }}>
                <Typography sx={{ fontSize: '2.5rem', mb: 1 }}>📈</Typography>
                <Typography variant="body1" color="text.secondary">
                    Scaling evolution for this design will be available soon.
                </Typography>
            </Box>
        );
    }

    const step = steps[currentStep];
    const progress = ((currentStep + 1) / steps.length) * 100;

    return (
        <Box sx={{ py: 2 }}>
            {/* Header */}
            <Box sx={{ textAlign: 'center', mb: 3 }}>
                <RocketLaunchIcon sx={{ fontSize: 40, color: '#FFC50F', mb: 1 }} />
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }} className="text-black">
                    Scaling Evolution
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 450, mx: 'auto' }}>
                    See how an architecture evolves from a single server to a production-grade distributed system.
                </Typography>
            </Box>

            {/* Step indicator chips */}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 3, flexWrap: 'wrap' }}>
                {steps.map((s, i) => (
                    <Chip
                        key={i}
                        label={`${i + 1}. ${s.title}`}
                        size="small"
                        onClick={() => setCurrentStep(i)}
                        sx={{
                            cursor: 'pointer', fontWeight: currentStep === i ? 700 : 400,
                            bgcolor: i < currentStep
                                ? 'rgba(99,163,97,0.15)'
                                : currentStep === i
                                    ? 'rgba(255,197,15,0.2)'
                                    : 'transparent',
                            color: i < currentStep
                                ? '#63A361'
                                : currentStep === i
                                    ? '#D49F00'
                                    : 'text.secondary',
                            border: '1px solid',
                            borderColor: currentStep === i ? '#FFC50F' : (i < currentStep ? '#63A361' : (darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)')),
                            transition: 'all 0.2s',
                        }}
                    />
                ))}
            </Box>

            {/* Slider */}
            <Box sx={{ px: 4, mb: 2 }}>
                <Slider
                    value={currentStep}
                    min={0}
                    max={steps.length - 1}
                    step={1}
                    onChange={(_, val) => setCurrentStep(val)}
                    marks={steps.map((s, i) => ({ value: i, label: '' }))}
                    sx={{
                        color: '#FFC50F',
                        '& .MuiSlider-thumb': {
                            width: 20, height: 20,
                            bgcolor: '#FFC50F',
                            '&:hover': { boxShadow: '0 0 12px rgba(255,197,15,0.5)' }
                        },
                        '& .MuiSlider-track': { bgcolor: '#63A361', border: 'none' },
                        '& .MuiSlider-rail': { bgcolor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' },
                    }}
                />
            </Box>

            {/* Current Step Content */}
            <Paper
                elevation={2}
                sx={{
                    p: 3, borderRadius: 4, mb: 3,
                    bgcolor: darkMode ? 'rgba(30,20,50,0.7)' : 'rgba(255,255,255,0.9)',
                    border: '1px solid', borderColor: darkMode ? 'rgba(255,197,15,0.15)' : 'rgba(255,197,15,0.3)',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Box>
                        <Chip
                            label={`Step ${step.step} of ${steps.length}`}
                            size="small"
                            sx={{ bgcolor: 'rgba(255,197,15,0.15)', color: '#D49F00', fontWeight: 700, mb: 1 }}
                        />
                        <Typography variant="h6" sx={{ fontWeight: 700 }} className="text-black">
                            {step.title}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="Previous">
                            <span>
                                <IconButton
                                    disabled={currentStep === 0}
                                    onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
                                    sx={{ bgcolor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
                                >
                                    <NavigateBeforeIcon />
                                </IconButton>
                            </span>
                        </Tooltip>
                        <Tooltip title="Next">
                            <span>
                                <IconButton
                                    disabled={currentStep === steps.length - 1}
                                    onClick={() => setCurrentStep(prev => Math.min(steps.length - 1, prev + 1))}
                                    sx={{ bgcolor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
                                >
                                    <NavigateNextIcon />
                                </IconButton>
                            </span>
                        </Tooltip>
                    </Box>
                </Box>

                <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8, mb: 3 }}>
                    {step.description}
                </Typography>

                {/* Mermaid diagram */}
                <Box sx={{
                    bgcolor: darkMode ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.02)',
                    borderRadius: 3, p: 2, border: '1px solid',
                    borderColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                }}>
                    <Mermaid chart={step.mermaid} darkMode={darkMode} />
                </Box>
            </Paper>

            {/* What changed */}
            {currentStep > 0 && (
                <Paper elevation={0} sx={{
                    p: 2.5, borderRadius: 3,
                    bgcolor: darkMode ? 'rgba(99,163,97,0.06)' : 'rgba(99,163,97,0.05)',
                    border: '1px solid', borderColor: darkMode ? 'rgba(99,163,97,0.2)' : 'rgba(99,163,97,0.25)',
                }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#63A361', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        ⬆️ What Changed from Step {currentStep}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.7 }}>
                        {step.description}
                    </Typography>
                </Paper>
            )}
        </Box>
    );
};

export default ScalingEvolution;
