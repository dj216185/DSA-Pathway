import React, { useState, useEffect } from 'react';
import { Box, Typography, LinearProgress, IconButton } from '@mui/material';
import TimerIcon from '@mui/icons-material/Timer';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import StopIcon from '@mui/icons-material/Stop';

const TimerBar = ({ duration, onTimeUp, active, onToggle, onStop }) => {
    const [timeLeft, setTimeLeft] = useState(duration * 60);
    const [initialDuration] = useState(duration * 60);

    useEffect(() => {
        let interval = null;
        if (active && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        onTimeUp();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [active, timeLeft, onTimeUp]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const progress = (timeLeft / initialDuration) * 100;
    const isUrgent = timeLeft < 300; // Less than 5 mins

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 2,
                borderRadius: 3,
                bgcolor: isUrgent ? 'rgba(229, 57, 53, 0.1)' : 'rgba(99, 163, 97, 0.1)',
                border: `1px solid ${isUrgent ? 'rgba(229, 57, 53, 0.3)' : 'rgba(99, 163, 97, 0.3)'}`,
                mb: 3,
                transition: 'all 0.3s ease',
            }}
        >
            <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                {isUrgent ? <AccessAlarmIcon color="error" /> : <TimerIcon color="primary" />}
            </Box>

            <Box sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 'bold', color: isUrgent ? 'error.main' : 'text.primary' }}
                    >
                        {active ? 'Time Remaining' : 'Timer Paused'}
                    </Typography>
                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 'bold',
                            color: isUrgent ? 'error.main' : 'primary.main',
                            fontFamily: 'monospace',
                            lineHeight: 1,
                        }}
                    >
                        {formatTime(timeLeft)}
                    </Typography>
                </Box>
                <LinearProgress
                    variant="determinate"
                    value={progress}
                    color={isUrgent ? 'error' : 'primary'}
                    sx={{ height: 6, borderRadius: 3 }}
                />
            </Box>

            <IconButton onClick={onToggle} size="small" sx={{ bgcolor: 'background.paper', mr: 1 }}>
                {active ? <PauseIcon /> : <PlayArrowIcon />}
            </IconButton>
            <IconButton onClick={onStop} size="small" sx={{ bgcolor: 'background.paper', color: 'error.main' }}>
                <StopIcon />
            </IconButton>
        </Box>
    );
};

export default TimerBar;
