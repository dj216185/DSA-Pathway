import React from 'react';
import { Box, Card, CardContent, Typography, Grid, Chip, Divider, Button } from '@mui/material';
import CodeIcon from '@mui/icons-material/Code';
import StorageIcon from '@mui/icons-material/Storage';
import TimelineIcon from '@mui/icons-material/Timeline';
import ArchitectureIcon from '@mui/icons-material/Architecture';
import RestoreIcon from '@mui/icons-material/Restore';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const ModeSelection = ({ onModeSelect, darkMode, user, lastVisited }) => {
    // lastVisited = { mode: 'dsa'|'system_design', label: string, subtitle?: string }
    const hasLastVisit = lastVisited && lastVisited.mode;

    return (
        <Box sx={{
            minHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            py: { xs: 3, md: 6 },
            px: { xs: 1.5, md: 4 }
        }}>
            {/* ── Welcome Back Header ── */}
            <Box sx={{ textAlign: 'center', mb: hasLastVisit ? 5 : 8, maxWidth: '800px', width: '100%' }}>
                {user && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 0, mb: 1 }}>
                        <Typography
                            component="span"
                            sx={{
                                fontSize: { xs: '4rem', sm: '6rem', md: '10rem' },
                                fontWeight: 900,
                                lineHeight: 0.85,
                                background: darkMode
                                    ? 'linear-gradient(135deg, #FFC50F 0%, #E6B00E 100%)'
                                    : 'linear-gradient(135deg, #E6B00E 0%, #c9940a 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                backgroundClip: 'text',
                                mr: 0.5
                            }}
                        >
                            W
                        </Typography>
                        <Typography
                            component="span"
                            sx={{
                                fontSize: { xs: '1.4rem', sm: '2rem', md: '2.8rem' },
                                fontWeight: 700,
                                mb: { xs: '0.5rem', md: '1.2rem' },
                                color: 'text.primary',
                                lineHeight: 1
                            }}
                        >
                            elcome back,{' '}
                            <Box component="span" sx={{ color: darkMode ? '#63A361' : '#4D8A4B' }}>
                                {user.username || user.name || 'Champion'}
                            </Box>
                            !
                        </Typography>
                    </Box>
                )}

                <Typography
                    variant="h5"
                    color="text.secondary"
                    sx={{ opacity: 0.9, fontWeight: 400, maxWidth: '600px', margin: '0 auto', lineHeight: 1.6, mt: 1 }}
                >
                    {user ? "Where do we dive today?" : "Choose your learning pathway and dive deep."}
                </Typography>
            </Box>

            {/* ── Last Visited Resume Card ── */}
            {hasLastVisit && (
                <Box sx={{ maxWidth: '1000px', width: '100%', mb: 5 }}>
                    <Card
                        elevation={2}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            p: 2.5,
                            background: darkMode
                                ? 'rgba(255,197,15,0.06)'
                                : 'rgba(255,197,15,0.08)',
                            border: '1px solid',
                            borderColor: darkMode ? 'rgba(255,197,15,0.25)' : 'rgba(255,197,15,0.4)',
                            borderRadius: '16px !important',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            '&:hover': {
                                borderColor: '#FFC50F',
                                boxShadow: '0 4px 20px rgba(255, 197, 15, 0.2)',
                            }
                        }}
                        onClick={() => onModeSelect(lastVisited.mode)}
                    >
                        <Box sx={{
                            p: 1.5,
                            bgcolor: 'rgba(255,197,15,0.15)',
                            borderRadius: '12px',
                            flexShrink: 0
                        }}>
                            <RestoreIcon sx={{ color: '#FFC50F', fontSize: 28 }} />
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="caption" sx={{ color: '#D49F00', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Continue Where You Left Off
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600 }} className="text-black">
                                {lastVisited.label}
                            </Typography>
                            {lastVisited.subtitle && (
                                <Typography variant="caption" color="text.secondary">{lastVisited.subtitle}</Typography>
                            )}
                        </Box>
                        <ArrowForwardIcon sx={{ color: '#D49F00', fontSize: 20, flexShrink: 0 }} />
                    </Card>
                </Box>
            )}

            <Grid container spacing={4} sx={{ maxWidth: '1000px', width: '100%' }}>
                {/* DSA Card */}
                <Grid item xs={12} md={6}>
                    <Card
                        onClick={() => onModeSelect('dsa')}
                        sx={{
                            height: '100%',
                            minHeight: { xs: '220px', md: '320px' },
                            cursor: 'pointer',
                            background: darkMode
                                ? 'linear-gradient(135deg, rgba(40,25,70,0.8) 0%, rgba(20,10,40,0.9) 100%)'
                                : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(240,245,255,0.8) 100%)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid',
                            borderColor: darkMode ? 'rgba(99,163,97,0.3)' : 'rgba(99,163,97,0.4)',
                            borderRadius: '24px !important',
                            transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                            position: 'relative',
                            overflow: 'hidden',
                            '&:hover': {
                                transform: 'translateY(-8px) scale(1.01)',
                                '@media (hover: none)': { transform: 'none' },
                                boxShadow: darkMode
                                    ? '0 20px 40px rgba(99,163,97,0.25), 0 0 20px rgba(99,163,97,0.1) inset'
                                    : '0 20px 40px rgba(99,163,97,0.15), 0 0 20px rgba(99,163,97,0.05) inset',
                                borderColor: '#63A361',
                                '& .icon-bg': { transform: 'scale(1.2) rotate(-5deg)', opacity: 0.15 }
                            }
                        }}
                    >
                        <Box className="icon-bg" sx={{ position: 'absolute', top: '-10%', right: '-5%', opacity: 0.05, transition: 'all 0.6s ease', color: '#63A361' }}>
                            <CodeIcon sx={{ fontSize: '200px' }} />
                        </Box>
                        <CardContent sx={{ p: { xs: 2.5, sm: 4 }, height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{ p: 2, bgcolor: darkMode ? 'rgba(99,163,97,0.2)' : 'rgba(99,163,97,0.1)', borderRadius: '16px', display: 'inline-flex', mb: 3, width: 'fit-content' }}>
                                <TimelineIcon sx={{ fontSize: 40, color: '#63A361' }} />
                            </Box>
                            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }} className="text-black">
                                Data Structures & Algorithms
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 4, flex: 1, fontSize: '1.1rem', lineHeight: 1.6 }}>
                                Sharpen your problem-solving skills. Practice coding challenges, explore algorithms visually, and build unbreakable logic.
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                <Chip label="LeetCode Style" sx={{ bgcolor: 'rgba(99,163,97,0.1)', color: '#63A361', fontWeight: 600 }} />
                                <Chip label="AI Explanations" sx={{ bgcolor: 'rgba(99,163,97,0.1)', color: '#63A361', fontWeight: 600 }} />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* System Design Card */}
                <Grid item xs={12} md={6}>
                    <Card
                        onClick={() => onModeSelect('system_design')}
                        sx={{
                            height: '100%',
                            minHeight: { xs: '220px', md: '320px' },
                            cursor: 'pointer',
                            background: darkMode
                                ? 'linear-gradient(135deg, rgba(30,30,60,0.8) 0%, rgba(15,15,35,0.9) 100%)'
                                : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,248,235,0.8) 100%)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid',
                            borderColor: darkMode ? 'rgba(255,197,15,0.3)' : 'rgba(255,197,15,0.4)',
                            borderRadius: '24px !important',
                            transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                            position: 'relative',
                            overflow: 'hidden',
                            '&:hover': {
                                transform: 'translateY(-8px) scale(1.01)',
                                '@media (hover: none)': { transform: 'none' },
                                boxShadow: darkMode
                                    ? '0 20px 40px rgba(255,197,15,0.2), 0 0 20px rgba(255,197,15,0.1) inset'
                                    : '0 20px 40px rgba(255,197,15,0.15), 0 0 20px rgba(255,197,15,0.05) inset',
                                borderColor: '#FFC50F',
                                '& .icon-bg': { transform: 'scale(1.2) rotate(5deg)', opacity: 0.15 }
                            }
                        }}
                    >
                        <Box className="icon-bg" sx={{ position: 'absolute', top: '-10%', right: '-5%', opacity: 0.05, transition: 'all 0.6s ease', color: '#FFC50F' }}>
                            <ArchitectureIcon sx={{ fontSize: '200px' }} />
                        </Box>
                        <CardContent sx={{ p: { xs: 2.5, sm: 4 }, height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{ p: 2, bgcolor: darkMode ? 'rgba(255,197,15,0.2)' : 'rgba(255,197,15,0.1)', borderRadius: '16px', display: 'inline-flex', mb: 3, width: 'fit-content' }}>
                                <StorageIcon sx={{ fontSize: 40, color: '#FFC50F' }} />
                            </Box>
                            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }} className="text-black">
                                System Design
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 4, flex: 1, fontSize: '1.1rem', lineHeight: 1.6 }}>
                                Architect scalable applications. Learn patterns, design databases, and conquer complex infrastructure challenges.
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                <Chip label="Scalability" sx={{ bgcolor: 'rgba(255,197,15,0.1)', color: '#D49F00', fontWeight: 600 }} />
                                <Chip label="Architecture" sx={{ bgcolor: 'rgba(255,197,15,0.1)', color: '#D49F00', fontWeight: 600 }} />
                                <Chip label="AI Generation" sx={{ bgcolor: 'rgba(255,197,15,0.1)', color: '#D49F00', fontWeight: 600 }} />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default ModeSelection;
