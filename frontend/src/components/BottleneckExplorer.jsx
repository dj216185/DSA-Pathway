import React, { useState } from 'react';
import {
    Box, Typography, Paper, Grid, Chip, Button, Collapse, Divider
} from '@mui/material';
import BoltIcon from '@mui/icons-material/Bolt';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import BuildIcon from '@mui/icons-material/Build';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { getBottleneckScenarios } from '../data/systemDesignHelpers';
import { EXTENDED_BOTTLENECK_SCENARIOS } from '../data/systemDesignHelpersExtended';

const BottleneckExplorer = ({ design, darkMode }) => {
    const [activeScenario, setActiveScenario] = useState(null);
    const [revealedSections, setRevealedSections] = useState({});

    const scenarios = design.bottlenecks || (getBottleneckScenarios(design.id).length > 0
        ? getBottleneckScenarios(design.id)
        : (EXTENDED_BOTTLENECK_SCENARIOS[design.id] || []));

    if (scenarios.length === 0) {
        return (
            <Box sx={{ textAlign: 'center', py: 6, opacity: 0.5 }}>
                <Typography sx={{ fontSize: '2.5rem', mb: 1 }}>🔧</Typography>
                <Typography variant="body1" color="text.secondary">
                    Bottleneck scenarios for this design will be available soon.
                </Typography>
            </Box>
        );
    }

    const toggleReveal = (scenarioId, section) => {
        setRevealedSections(prev => ({
            ...prev,
            [`${scenarioId}-${section}`]: !prev[`${scenarioId}-${section}`]
        }));
    };

    const isRevealed = (scenarioId, section) => revealedSections[`${scenarioId}-${section}`] || false;

    return (
        <Box sx={{ py: 2 }}>
            {/* Header */}
            <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Typography sx={{ fontSize: '2.5rem', mb: 1 }}>💥</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }} className="text-black">
                    Break This System
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mx: 'auto', lineHeight: 1.7 }}>
                    Choose a failure scenario and think through what breaks, why, and how to mitigate it. <strong>Click to reveal each section.</strong>
                </Typography>
            </Box>

            {/* Scenario Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                {scenarios.map((sc) => (
                    <Grid item xs={12} sm={6} md={4} key={sc.id}>
                        <Paper
                            elevation={activeScenario === sc.id ? 4 : 1}
                            onClick={() => setActiveScenario(activeScenario === sc.id ? null : sc.id)}
                            sx={{
                                p: 2.5, cursor: 'pointer', borderRadius: 3,
                                bgcolor: activeScenario === sc.id
                                    ? (darkMode ? 'rgba(230,57,70,0.1)' : 'rgba(230,57,70,0.06)')
                                    : (darkMode ? 'rgba(30,20,50,0.6)' : 'rgba(255,255,255,0.8)'),
                                border: '2px solid',
                                borderColor: activeScenario === sc.id ? '#E63946' : 'transparent',
                                transition: 'all 0.25s ease',
                                '&:hover': {
                                    borderColor: activeScenario === sc.id ? '#E63946' : (darkMode ? 'rgba(230,57,70,0.3)' : 'rgba(230,57,70,0.2)'),
                                    transform: 'translateY(-2px)'
                                }
                            }}
                        >
                            <Typography sx={{ fontSize: '1.5rem', mb: 1 }}>{sc.icon}</Typography>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }} className="text-black">
                                {sc.label}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                                {sc.description}
                            </Typography>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* Active Scenario Detail */}
            {activeScenario && (() => {
                const sc = scenarios.find(s => s.id === activeScenario);
                if (!sc) return null;
                return (
                    <Paper
                        elevation={2}
                        sx={{
                            p: 0, borderRadius: 4, overflow: 'hidden',
                            border: '1px solid',
                            borderColor: darkMode ? 'rgba(230,57,70,0.3)' : 'rgba(230,57,70,0.2)',
                            bgcolor: darkMode ? 'rgba(20,12,38,0.8)' : 'rgba(255,255,255,0.95)',
                        }}
                    >
                        {/* Scenario header */}
                        <Box sx={{ p: 3, bgcolor: darkMode ? 'rgba(230,57,70,0.08)' : 'rgba(230,57,70,0.04)' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Typography sx={{ fontSize: '1.8rem' }}>{sc.icon}</Typography>
                                <Box>
                                    <Typography variant="h6" sx={{ fontWeight: 700 }} className="text-black">{sc.label}</Typography>
                                    <Typography variant="body2" color="text.secondary">{sc.description}</Typography>
                                </Box>
                            </Box>
                        </Box>

                        <Divider />

                        {/* What Fails */}
                        <Box sx={{ p: 3 }}>
                            <Button
                                fullWidth
                                onClick={() => toggleReveal(sc.id, 'fails')}
                                sx={{
                                    justifyContent: 'space-between', textTransform: 'none', py: 1.5, px: 2,
                                    borderRadius: 2, mb: 1,
                                    bgcolor: darkMode ? 'rgba(230,57,70,0.08)' : 'rgba(230,57,70,0.04)',
                                    '&:hover': { bgcolor: darkMode ? 'rgba(230,57,70,0.12)' : 'rgba(230,57,70,0.08)' }
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <WarningAmberIcon sx={{ color: '#E63946', fontSize: 20 }} />
                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#E63946' }}>
                                        💥 What Fails?
                                    </Typography>
                                </Box>
                                {isRevealed(sc.id, 'fails') ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                            </Button>
                            <Collapse in={isRevealed(sc.id, 'fails')}>
                                <Paper elevation={0} sx={{ p: 2.5, bgcolor: darkMode ? 'rgba(230,57,70,0.06)' : 'rgba(230,57,70,0.03)', borderRadius: 2, border: '1px solid', borderColor: 'rgba(230,57,70,0.15)' }}>
                                    <Typography variant="body2" sx={{ lineHeight: 1.8, color: darkMode ? '#f0d0d0' : '#8B2033' }}>
                                        {sc.whatFails}
                                    </Typography>
                                </Paper>
                            </Collapse>
                        </Box>

                        {/* Why */}
                        <Box sx={{ px: 3, pb: 1 }}>
                            <Button
                                fullWidth
                                onClick={() => toggleReveal(sc.id, 'why')}
                                sx={{
                                    justifyContent: 'space-between', textTransform: 'none', py: 1.5, px: 2,
                                    borderRadius: 2, mb: 1,
                                    bgcolor: darkMode ? 'rgba(255,197,15,0.06)' : 'rgba(255,197,15,0.05)',
                                    '&:hover': { bgcolor: darkMode ? 'rgba(255,197,15,0.1)' : 'rgba(255,197,15,0.08)' }
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <BoltIcon sx={{ color: '#FFC50F', fontSize: 20 }} />
                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#D49F00' }}>
                                        🔍 Why Does This Happen?
                                    </Typography>
                                </Box>
                                {isRevealed(sc.id, 'why') ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                            </Button>
                            <Collapse in={isRevealed(sc.id, 'why')}>
                                <Paper elevation={0} sx={{ p: 2.5, bgcolor: darkMode ? 'rgba(255,197,15,0.05)' : 'rgba(255,197,15,0.04)', borderRadius: 2, border: '1px solid', borderColor: 'rgba(255,197,15,0.15)' }}>
                                    <Typography variant="body2" sx={{ lineHeight: 1.8, color: darkMode ? '#f0e8c0' : '#5B532C' }}>
                                        {sc.why}
                                    </Typography>
                                </Paper>
                            </Collapse>
                        </Box>

                        {/* Mitigation */}
                        <Box sx={{ px: 3, pb: 3 }}>
                            <Button
                                fullWidth
                                onClick={() => toggleReveal(sc.id, 'fix')}
                                sx={{
                                    justifyContent: 'space-between', textTransform: 'none', py: 1.5, px: 2,
                                    borderRadius: 2, mb: 1,
                                    bgcolor: darkMode ? 'rgba(99,163,97,0.06)' : 'rgba(99,163,97,0.05)',
                                    '&:hover': { bgcolor: darkMode ? 'rgba(99,163,97,0.1)' : 'rgba(99,163,97,0.08)' }
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <BuildIcon sx={{ color: '#63A361', fontSize: 20 }} />
                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#63A361' }}>
                                        🛡️ Mitigation Strategy
                                    </Typography>
                                </Box>
                                {isRevealed(sc.id, 'fix') ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                            </Button>
                            <Collapse in={isRevealed(sc.id, 'fix')}>
                                <Paper elevation={0} sx={{ p: 2.5, bgcolor: darkMode ? 'rgba(99,163,97,0.06)' : 'rgba(99,163,97,0.04)', borderRadius: 2, border: '1px solid', borderColor: 'rgba(99,163,97,0.15)' }}>
                                    <Typography variant="body2" sx={{ lineHeight: 1.8, color: darkMode ? '#c0e8c0' : '#2D5A2B' }}>
                                        {sc.mitigation}
                                    </Typography>
                                </Paper>
                            </Collapse>
                        </Box>
                    </Paper>
                );
            })()}
        </Box>
    );
};

export default BottleneckExplorer;
