import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Box, Typography, Button, Paper, Chip, LinearProgress, IconButton, Tooltip, Collapse, Stepper, Step, StepLabel, StepContent, Divider
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import SkipNextIcon from '@mui/icons-material/SkipNext';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import TimerIcon from '@mui/icons-material/Timer';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { getInterviewStages } from '../data/systemDesignHelpers';
import { EXTENDED_INTERVIEW_STAGES } from '../data/systemDesignHelpersExtended';
import { SCORING_CATEGORIES } from '../data/systemDesignHelpers';

const InterviewSimulator = ({ design, darkMode, onComplete }) => {
    const designStages = design.interview_stages || (getInterviewStages(design.id).length > 0
        ? getInterviewStages(design.id)
        : (EXTENDED_INTERVIEW_STAGES[design.id] || [
            { stage: 'Requirements', time: 120, question: `What are the core requirements for ${design.title}?`, hints: ['Functional requirements', 'Non-functional requirements', 'Scale expectations'] },
            { stage: 'High-Level Design', time: 180, question: 'Draw the high-level system architecture.', hints: ['Client → LB → Services', 'Database choice', 'Caching strategy'] },
            { stage: 'Deep Dive', time: 150, question: 'Pick a component and go deep.', hints: ['Data model', 'API design', 'Algorithm choice'] },
            { stage: 'Bottlenecks', time: 120, question: 'What are the main bottlenecks?', hints: ['Single points of failure', 'Scaling limits', 'Latency hotspots'] },
        ]));

    const [currentStage, setCurrentStage] = useState(-1); // -1 = not started
    const [timeLeft, setTimeLeft] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [showHints, setShowHints] = useState(false);
    const [completedStages, setCompletedStages] = useState([]);
    const [selfScores, setSelfScores] = useState({});
    const [showAnswer, setShowAnswer] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const intervalRef = useRef(null);

    // Timer logic
    useEffect(() => {
        if (isRunning && timeLeft > 0) {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        clearInterval(intervalRef.current);
                        setIsRunning(false);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(intervalRef.current);
    }, [isRunning, timeLeft]);

    const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

    const startSimulation = () => {
        setCurrentStage(0);
        setTimeLeft(designStages[0].time);
        setIsRunning(true);
        setShowHints(false);
        setCompletedStages([]);
        setSelfScores({});
        setShowAnswer(false);
        setIsFinished(false);
    };

    const nextStage = () => {
        setCompletedStages(prev => [...prev, currentStage]);
        setShowHints(false);
        if (currentStage < designStages.length - 1) {
            const next = currentStage + 1;
            setCurrentStage(next);
            setTimeLeft(designStages[next].time);
            setIsRunning(true);
        } else {
            setIsRunning(false);
            setIsFinished(true);
        }
    };

    const restart = () => {
        setCurrentStage(-1);
        setTimeLeft(0);
        setIsRunning(false);
        setShowHints(false);
        setCompletedStages([]);
        setSelfScores({});
        setShowAnswer(false);
        setIsFinished(false);
    };

    const handleSelfScore = (categoryId, score) => {
        setSelfScores(prev => ({ ...prev, [categoryId]: score }));
    };

    const totalScore = Object.entries(selfScores).reduce((sum, [catId, score]) => {
        const cat = SCORING_CATEGORIES.find(c => c.id === catId);
        return sum + (score / 10) * (cat?.weight || 0);
    }, 0);

    const stageProgress = designStages.length > 0 ? ((completedStages.length) / designStages.length) * 100 : 0;
    const stage = currentStage >= 0 && currentStage < designStages.length ? designStages[currentStage] : null;
    const timeProgress = stage ? (timeLeft / stage.time) * 100 : 0;
    const isUrgent = timeLeft > 0 && timeLeft < 30;

    // ── Not Started ──
    if (currentStage === -1) {
        return (
            <Box sx={{ textAlign: 'center', py: 6 }}>
                <Typography sx={{ fontSize: '4rem', mb: 2 }}>🎯</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 2 }} className="text-black">
                    Interview Simulation
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                    Design: <strong style={{ color: '#D49F00' }}>{design.title}</strong>
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 500, mx: 'auto', lineHeight: 1.7 }}>
                    You'll be asked staged questions — just like a real system design interview. The diagram is hidden until the end. Think through requirements, scale, architecture, and bottlenecks.
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mb: 4, flexWrap: 'wrap' }}>
                    {designStages.map((s, i) => (
                        <Chip key={i} label={s.stage} size="small" sx={{ bgcolor: 'rgba(255,197,15,0.12)', color: '#D49F00', fontWeight: 600 }} />
                    ))}
                </Box>
                <Box sx={{ mb: 3 }}>
                    <Chip
                        icon={<TimerIcon />}
                        label={`Total time: ~${Math.floor(designStages.reduce((s, st) => s + st.time, 0) / 60)} minutes`}
                        sx={{ bgcolor: 'rgba(99,163,97,0.12)', color: '#63A361', fontWeight: 600 }}
                    />
                </Box>
                <Button
                    variant="contained"
                    size="large"
                    startIcon={<PlayArrowIcon />}
                    onClick={startSimulation}
                    sx={{
                        bgcolor: '#FFC50F', color: '#1a1025', fontWeight: 700, borderRadius: '14px',
                        px: 5, py: 1.5, fontSize: '1.1rem',
                        boxShadow: '0 6px 24px rgba(255,197,15,0.4)',
                        '&:hover': { bgcolor: '#E6B00E', boxShadow: '0 8px 32px rgba(255,197,15,0.5)' }
                    }}
                >
                    Start Interview
                </Button>
            </Box>
        );
    }

    // ── Finished: Scoring ──
    if (isFinished) {
        const getGrade = (score) => {
            if (score >= 90) return { label: 'Outstanding', emoji: '🏆', color: '#FFD700' };
            if (score >= 75) return { label: 'Strong Hire', emoji: '✅', color: '#63A361' };
            if (score >= 60) return { label: 'Lean Hire', emoji: '👍', color: '#FFC50F' };
            if (score >= 40) return { label: 'Needs Improvement', emoji: '📝', color: '#FF9800' };
            return { label: 'Practice More', emoji: '💪', color: '#E63946' };
        };
        const grade = getGrade(totalScore);

        return (
            <Box sx={{ py: 4 }}>
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                    <Typography sx={{ fontSize: '3.5rem', mb: 1 }}>{grade.emoji}</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }} className="text-black">
                        Interview Complete!
                    </Typography>
                    <Typography variant="h6" sx={{ color: grade.color, fontWeight: 700, mb: 3 }}>
                        {grade.label} — {Math.round(totalScore)}/100
                    </Typography>
                </Box>

                <Paper elevation={1} sx={{ p: 3, mb: 3, borderRadius: 3, bgcolor: darkMode ? 'rgba(30,20,50,0.6)' : 'rgba(255,255,255,0.8)' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }} className="text-black">
                        Rate yourself honestly on each dimension:
                    </Typography>
                    {SCORING_CATEGORIES.map(cat => (
                        <Box key={cat.id} sx={{ mb: 2.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                <Typography variant="body2" sx={{ fontWeight: 600 }} className="text-black">
                                    {cat.label} <Typography component="span" variant="caption" color="text.secondary">({cat.weight}% weight)</Typography>
                                </Typography>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: '#D49F00' }}>
                                    {selfScores[cat.id] || 0}/10
                                </Typography>
                            </Box>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>{cat.description}</Typography>
                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                                    <Box
                                        key={n}
                                        onClick={() => handleSelfScore(cat.id, n)}
                                        sx={{
                                            width: 28, height: 28, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
                                            bgcolor: (selfScores[cat.id] || 0) >= n
                                                ? (n <= 3 ? 'rgba(230,57,70,0.2)' : n <= 6 ? 'rgba(255,197,15,0.25)' : 'rgba(99,163,97,0.25)')
                                                : (darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'),
                                            color: (selfScores[cat.id] || 0) >= n
                                                ? (n <= 3 ? '#E63946' : n <= 6 ? '#D49F00' : '#63A361')
                                                : 'text.secondary',
                                            border: '1px solid',
                                            borderColor: (selfScores[cat.id] || 0) >= n
                                                ? (n <= 3 ? '#E63946' : n <= 6 ? '#FFC50F' : '#63A361')
                                                : 'transparent',
                                            '&:hover': { transform: 'scale(1.15)' }
                                        }}
                                    >
                                        {n}
                                    </Box>
                                ))}
                            </Box>
                        </Box>
                    ))}
                </Paper>

                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                    <Button variant="outlined" startIcon={<RestartAltIcon />} onClick={restart} sx={{ borderRadius: '12px' }}>
                        Retry
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<VisibilityIcon />}
                        onClick={() => { setShowAnswer(true); if (onComplete) onComplete(totalScore); }}
                        sx={{ bgcolor: '#FFC50F', color: '#1a1025', fontWeight: 700, borderRadius: '12px', '&:hover': { bgcolor: '#E6B00E' } }}
                    >
                        Reveal Answer & Diagram
                    </Button>
                </Box>
            </Box>
        );
    }

    // ── Active Stage ──
    return (
        <Box sx={{ py: 2 }}>
            {/* Progress */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <LinearProgress
                    variant="determinate"
                    value={stageProgress}
                    sx={{ flex: 1, height: 6, borderRadius: 3, bgcolor: darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', '& .MuiLinearProgress-bar': { bgcolor: '#63A361' } }}
                />
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#63A361', whiteSpace: 'nowrap' }}>
                    {completedStages.length}/{designStages.length}
                </Typography>
            </Box>

            {/* Timer */}
            <Paper elevation={1} sx={{
                display: 'flex', alignItems: 'center', gap: 2, p: 2, mb: 3, borderRadius: 3,
                bgcolor: isUrgent ? 'rgba(230,57,70,0.08)' : (darkMode ? 'rgba(255,197,15,0.05)' : 'rgba(255,197,15,0.08)'),
                border: '1px solid', borderColor: isUrgent ? 'rgba(230,57,70,0.3)' : 'rgba(255,197,15,0.2)',
            }}>
                <TimerIcon sx={{ color: isUrgent ? '#E63946' : '#FFC50F' }} />
                <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: isUrgent ? '#E63946' : 'text.primary' }}>
                            Stage {currentStage + 1}: {stage.stage}
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: isUrgent ? '#E63946' : '#D49F00', fontFamily: 'monospace' }}>
                            {formatTime(timeLeft)}
                        </Typography>
                    </Box>
                    <LinearProgress
                        variant="determinate"
                        value={timeProgress}
                        sx={{ height: 4, borderRadius: 2, '& .MuiLinearProgress-bar': { bgcolor: isUrgent ? '#E63946' : '#FFC50F' } }}
                    />
                </Box>
                <IconButton size="small" onClick={() => setIsRunning(!isRunning)}>
                    {isRunning ? <PauseIcon /> : <PlayArrowIcon />}
                </IconButton>
            </Paper>

            {/* Question */}
            <Paper elevation={2} sx={{
                p: 4, mb: 3, borderRadius: 4,
                bgcolor: darkMode ? 'rgba(30,20,50,0.7)' : 'rgba(255,255,255,0.9)',
                border: '2px solid', borderColor: '#FFC50F',
            }}>
                <Typography variant="overline" sx={{ color: '#D49F00', fontWeight: 700, letterSpacing: 1 }}>
                    Interviewer asks:
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, mt: 1, mb: 3, lineHeight: 1.5 }} className="text-black">
                    "{stage.question}"
                </Typography>

                {/* Hints toggle */}
                <Button
                    variant="outlined"
                    size="small"
                    startIcon={showHints ? <VisibilityOffIcon /> : <LightbulbIcon />}
                    onClick={() => setShowHints(!showHints)}
                    sx={{ borderRadius: '10px', borderColor: '#FFC50F', color: '#D49F00', mb: showHints ? 2 : 0 }}
                >
                    {showHints ? 'Hide Hints' : 'Show Hints (−2 pts)'}
                </Button>

                <Collapse in={showHints}>
                    <Box sx={{ mt: 1 }}>
                        {stage.hints.map((h, i) => (
                            <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', mb: 1 }}>
                                <CheckCircleIcon sx={{ fontSize: 16, color: '#63A361', mt: 0.3 }} />
                                <Typography variant="body2" color="text.secondary">{h}</Typography>
                            </Box>
                        ))}
                    </Box>
                </Collapse>
            </Paper>

            {/* Actions */}
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button variant="outlined" size="small" startIcon={<RestartAltIcon />} onClick={restart} sx={{ borderRadius: '10px', color: 'text.secondary' }}>
                    Restart
                </Button>
                <Button
                    variant="contained"
                    endIcon={<SkipNextIcon />}
                    onClick={nextStage}
                    sx={{
                        bgcolor: '#63A361', color: '#fff', fontWeight: 700, borderRadius: '12px', px: 3,
                        '&:hover': { bgcolor: '#4e854d' }
                    }}
                >
                    {currentStage === designStages.length - 1 ? 'Finish & Score' : 'Next Stage'}
                </Button>
            </Box>

            {/* Stage overview */}
            <Box sx={{ mt: 4 }}>
                <Stepper activeStep={currentStage} orientation="vertical" sx={{ '& .MuiStepIcon-root.Mui-active': { color: '#FFC50F' }, '& .MuiStepIcon-root.Mui-completed': { color: '#63A361' } }}>
                    {designStages.map((s, i) => (
                        <Step key={i} completed={completedStages.includes(i)}>
                            <StepLabel>
                                <Typography variant="body2" sx={{ fontWeight: currentStage === i ? 700 : 400 }}>
                                    {s.stage} <Typography component="span" variant="caption" color="text.secondary">({Math.floor(s.time / 60)}:{(s.time % 60).toString().padStart(2, '0')})</Typography>
                                </Typography>
                            </StepLabel>
                        </Step>
                    ))}
                </Stepper>
            </Box>
        </Box>
    );
};

export default InterviewSimulator;
