import React, { useState, useEffect, useRef } from 'react';
import {
    Box, Typography, Paper, Button, Chip, IconButton, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, Grid, Slide
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import CloseIcon from '@mui/icons-material/Close';
import BoltIcon from '@mui/icons-material/Bolt';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import RefreshIcon from '@mui/icons-material/Refresh';
import HeartBrokenIcon from '@mui/icons-material/HeartBroken';
import { getPlaygroundLevels } from '../data/systemDesignHelpers';

const styleMarkup = `
@keyframes fall {
    0% {
        transform: translateY(-20px) rotate(0deg);
        opacity: 1;
    }
    100% {
        transform: translateY(105vh) rotate(720deg);
        opacity: 0;
    }
}
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
}
@keyframes flashRed {
    0%, 100% { background-color: transparent; }
    50% { background-color: rgba(230, 57, 70, 0.15); }
}
.game-shake {
    animation: shake 0.4s ease-in-out;
}
.game-flash-red {
    animation: flashRed 0.4s ease-in-out;
}
`;

const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
});

const ScalingEvolution = ({ design, darkMode }) => {
    // 1. Get levels (check dynamic model first, then static helper, then default generic levels)
    const rawLevels = design.playground_levels || getPlaygroundLevels(design.id);
    const levels = (rawLevels && rawLevels.length > 0) ? rawLevels : [
        {
            level: 1,
            title: "Level 1: Basic Client-Server Connection",
            description: "Establish a baseline setup. Connect the Client to the API Server, and the API Server to the Primary Database.",
            components: ["Client", "API Server", "Primary Database"],
            required_connections: [
                { from: "Client", to: "API Server" },
                { from: "API Server", to: "Primary Database" }
            ]
        },
        {
            level: 2,
            title: "Level 2: Speeding Reads with Cache",
            description: "Improve performance by routing repeat read traffic to a Cache. Connect Client to API Server, and API Server to both Cache and Primary Database.",
            components: ["Client", "API Server", "Cache", "Primary Database"],
            required_connections: [
                { from: "Client", to: "API Server" },
                { from: "API Server", to: "Cache" },
                { from: "API Server", to: "Primary Database" }
            ]
        },
        {
            level: 3,
            title: "Level 3: Scaling Horizontally with Load Balancer",
            description: "Scale servers horizontally. Direct the Client to the Load Balancer. Connect the Load Balancer to API Server 1 and API Server 2. Link both servers to Cache and Primary Database.",
            components: ["Client", "Load Balancer", "API Server 1", "API Server 2", "Cache", "Primary Database"],
            required_connections: [
                { from: "Client", to: "Load Balancer" },
                { from: "Load Balancer", to: "API Server 1" },
                { from: "Load Balancer", to: "API Server 2" },
                { from: "API Server 1", to: "Cache" },
                { from: "API Server 2", to: "Cache" },
                { from: "API Server 1", to: "Primary Database" },
                { from: "API Server 2", to: "Primary Database" }
            ]
        },
        {
            level: 4,
            title: "Level 4: High Availability with DB Replicas & Event Bus",
            description: "Handle massive write spikes and prevent single points of failure. Route API Servers' write events to a Message Broker which feeds a DB Writer. Connect API Servers to a Read Replica database for queries, and connect the DB Writer to the Primary Database. The Primary Database must replicate to the Read Replica.",
            components: ["Client", "Load Balancer", "API Server 1", "API Server 2", "Read Replica DB", "Message Broker", "DB Writer", "Primary DB"],
            required_connections: [
                { from: "Client", to: "Load Balancer" },
                { from: "Load Balancer", to: "API Server 1" },
                { from: "Load Balancer", to: "API Server 2" },
                { from: "API Server 1", to: "Message Broker" },
                { from: "API Server 2", to: "Message Broker" },
                { from: "API Server 1", to: "Read Replica DB" },
                { from: "API Server 2", to: "Read Replica DB" },
                { from: "Message Broker", to: "DB Writer" },
                { from: "DB Writer", to: "Primary DB" },
                { from: "Primary DB", to: "Read Replica DB" }
            ]
        },
        {
            level: 5,
            title: "Level 5: Multi-Region Setup with Global CDN & Cross-Region Sync",
            description: "Scale globally with minimum latency and disaster recovery. Connect the Client to the DNS Router. Connect DNS Router to both a CDN Edge (for assets) and a Global Load Balancer. Connect the Global Load Balancer to API Region A and API Region B. Connect Region A server to DB Region A, and Region B server to DB Region B. Establish a bidirectional Sync Connection between DB Region A and DB Region B.",
            components: ["Client", "DNS Router", "CDN Edge", "Global Load Balancer", "API Region A", "API Region B", "DB Region A", "DB Region B"],
            required_connections: [
                { from: "Client", to: "DNS Router" },
                { from: "DNS Router", to: "CDN Edge" },
                { from: "DNS Router", to: "Global Load Balancer" },
                { from: "Global Load Balancer", to: "API Region A" },
                { from: "Global Load Balancer", to: "API Region B" },
                { from: "API Region A", to: "DB Region A" },
                { from: "API Region B", to: "DB Region B" },
                { from: "DB Region A", to: "DB Region B" },
                { from: "DB Region B", to: "DB Region A" }
            ]
        }
    ];

    // 2. State definitions
    const [isPlaying, setIsPlaying] = useState(false);
    const [gameMode, setGameMode] = useState('roguelike'); // 'roguelike' (1 life, fail = restart from lvl 1) | 'practice' (unlimited)
    const [activeLevelIdx, setActiveLevelIdx] = useState(0);
    const [placedNodes, setPlacedNodes] = useState([]);
    const [connections, setConnections] = useState([]);
    const [connectingFromId, setConnectingFromId] = useState(null);
    const [lives, setLives] = useState(1);
    const [score, setScore] = useState(0);
    const [feedback, setFeedback] = useState(null); // { text, type: 'success' | 'error' }
    const [isGameOver, setIsGameOver] = useState(false);
    const [isChallengeMastered, setIsChallengeMastered] = useState(false);
    const [confetti, setConfetti] = useState([]);
    
    // UI Helpers
    const [isShaking, setIsShaking] = useState(false);
    const [isFlashingRed, setIsFlashingRed] = useState(false);
    const canvasRef = useRef(null);
    const [draggingNodeId, setDraggingNodeId] = useState(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

    const activeLevel = levels[activeLevelIdx];

    // Trigger fireworks/confetti when successfully solving a level
    const triggerConfetti = () => {
        const particles = [];
        const colors = ['#FFC50F', '#63A361', '#a78bfa', '#E63946', '#60a5fa'];
        for (let i = 0; i < 40; i++) {
            particles.push({
                id: i,
                x: Math.random() * 100, // percent
                y: -10 - Math.random() * 15,
                size: 6 + Math.random() * 8,
                color: colors[Math.floor(Math.random() * colors.length)],
                delay: Math.random() * 1.5,
                duration: 2.5 + Math.random() * 2,
                tilt: Math.random() * 360
            });
        }
        setConfetti(particles);
        setTimeout(() => setConfetti([]), 4500);
    };

    // Prepopulate nodes inside canvas at default places to avoid empty canvas cold-starts
    const resetLevelWorkspace = (levelIdx) => {
        const lvl = levels[levelIdx];
        if (!lvl) return;
        
        const initialNodes = lvl.components.map((compName, idx) => {
            const count = lvl.components.length;
            // Layout nodes in a clean, draggable default pattern
            const x = 50 + (idx % 3) * 200 + (idx % 2) * 30;
            const y = 80 + Math.floor(idx / 3) * 110;
            return {
                id: `node-${idx}-${Date.now()}`,
                name: compName,
                x,
                y
            };
        });
        setPlacedNodes(initialNodes);
        setConnections([]);
        setConnectingFromId(null);
        setFeedback(null);
    };

    // Handle game start
    const startGame = (mode) => {
        setGameMode(mode);
        setActiveLevelIdx(0);
        setLives(mode === 'roguelike' ? 1 : 99);
        setScore(0);
        setIsGameOver(false);
        setIsChallengeMastered(false);
        setIsPlaying(true);
        resetLevelWorkspace(0);
    };

    // Spawn a node from the toolbox if they removed it
    const spawnNode = (componentName) => {
        if (placedNodes.some(n => n.name === componentName)) {
            setFeedback({ text: `"${componentName}" is already placed on the canvas.`, type: 'error' });
            return;
        }
        const offsetIdx = placedNodes.length;
        const newNode = {
            id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            name: componentName,
            x: 150 + (offsetIdx % 3) * 120,
            y: 120 + Math.floor(offsetIdx / 3) * 80
        };
        setPlacedNodes(prev => [...prev, newNode]);
        setFeedback(null);
    };

    // Delete a node and clean up its connections
    const deleteNode = (nodeId, nodeName) => {
        setPlacedNodes(prev => prev.filter(n => n.id !== nodeId));
        setConnections(prev => prev.filter(c => c.from !== nodeName && c.to !== nodeName));
        if (connectingFromId === nodeId) {
            setConnectingFromId(null);
        }
    };

    // Drag-and-Drop Handlers
    const handleNodeMouseDown = (e, nodeId) => {
        e.stopPropagation();
        setDraggingNodeId(nodeId);
        const node = placedNodes.find(n => n.id === nodeId);
        if (!node) return;

        const rect = e.currentTarget.getBoundingClientRect();
        setDragOffset({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
    };

    const handleCanvasMouseMove = (e) => {
        if (!draggingNodeId || !canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        
        let x = e.clientX - rect.left - dragOffset.x;
        let y = e.clientY - rect.top - dragOffset.y;

        // Keep inside canvas bounds
        x = Math.max(10, Math.min(x, rect.width - 150));
        y = Math.max(10, Math.min(y, rect.height - 65));

        setPlacedNodes(prev => prev.map(n => n.id === draggingNodeId ? { ...n, x, y } : n));
    };

    const handleCanvasMouseUp = () => {
        setDraggingNodeId(null);
    };

    // Connection Building click logic
    const handleNodeClick = (nodeId) => {
        if (draggingNodeId) return; // ignore clicks if dragging
        const clickedNode = placedNodes.find(n => n.id === nodeId);
        if (!clickedNode) return;

        if (connectingFromId === null) {
            setConnectingFromId(nodeId);
            setFeedback({ text: `Selected ${clickedNode.name}. Click target component to connect.`, type: 'info' });
        } else {
            const sourceNode = placedNodes.find(n => n.id === connectingFromId);
            if (sourceNode && sourceNode.id !== nodeId) {
                // Prevent duplicate connections in same direction
                const connectionExists = connections.some(c => c.from === sourceNode.name && c.to === clickedNode.name);
                if (connectionExists) {
                    setFeedback({ text: `A connection already exists from ${sourceNode.name} to ${clickedNode.name}.`, type: 'error' });
                } else {
                    setConnections(prev => [...prev, { from: sourceNode.name, to: clickedNode.name }]);
                    setFeedback({ text: `Connected ${sourceNode.name} ➔ ${clickedNode.name}`, type: 'success' });
                }
            }
            setConnectingFromId(null);
        }
    };

    // Remove a single connection
    const removeConnection = (index) => {
        setConnections(prev => prev.filter((_, idx) => idx !== index));
        setFeedback({ text: "Connection removed.", type: 'info' });
    };

    // Verification engine
    const verifyTopology = () => {
        const required = activeLevel.required_connections;
        
        // Match user connections against requirements
        const userKeys = connections.map(c => `${c.from}->${c.to}`);
        const reqKeys = required.map(c => `${c.from}->${c.to}`);

        const hasAllRequired = reqKeys.every(k => userKeys.includes(k));
        const hasNoExtras = userKeys.every(k => reqKeys.includes(k));

        if (hasAllRequired && hasNoExtras) {
            // Level solved!
            triggerConfetti();
            setFeedback({ text: "Perfect! The topology is correct. System scaling successful!", type: 'success' });
            
            const nextIdx = activeLevelIdx + 1;
            setScore(prev => prev + 100 * (activeLevelIdx + 1));
            
            if (nextIdx < levels.length) {
                setTimeout(() => {
                    setActiveLevelIdx(nextIdx);
                    resetLevelWorkspace(nextIdx);
                    setFeedback({ text: `Unlocked Level ${nextIdx + 1}: ${levels[nextIdx].title}`, type: 'success' });
                }, 2000);
            } else {
                // Completed all levels!
                setTimeout(() => {
                    setIsChallengeMastered(true);
                }, 2000);
            }
        } else {
            // Mistake made
            setIsShaking(true);
            setIsFlashingRed(true);
            setTimeout(() => { setIsShaking(false); setIsFlashingRed(false); }, 400);

            if (gameMode === 'roguelike') {
                setLives(0);
                setIsGameOver(true);
                setFeedback({ text: "Incorrect architecture connection! System crashed. Roguelike mode: Restarting from scratch!", type: 'error' });
            } else {
                // Practice mode: lose a life but can retry
                setLives(prev => Math.max(0, prev - 1));
                setFeedback({
                    text: `Topology mismatch! Verify the requested layout flow. (Check connections: ${
                        !hasAllRequired ? "Missing required paths" : "Extra/unused connections present"
                    })`, 
                    type: 'error'
                });
            }
        }
    };

    // Exit Game
    const exitGame = () => {
        setIsPlaying(false);
        setIsGameOver(false);
        setIsChallengeMastered(false);
        setPlacedNodes([]);
        setConnections([]);
    };

    return (
        <Box sx={{ py: 2 }}>
            <style>{styleMarkup}</style>

            {/* Confetti Container */}
            {confetti.map((p) => (
                <Box
                    key={p.id}
                    sx={{
                        position: 'fixed',
                        left: `${p.x}%`,
                        top: `${p.y}px`,
                        width: `${p.size}px`,
                        height: `${p.size}px`,
                        bgcolor: p.color,
                        zIndex: 9999,
                        borderRadius: '2px',
                        transform: `rotate(${p.tilt}deg)`,
                        animation: `fall ${p.duration}s linear forwards`,
                        animationDelay: `${p.delay}s`,
                        pointerEvents: 'none'
                    }}
                />
            ))}

            {/* --- INITIAL MENU --- */}
            {!isPlaying && (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                    <SportsEsportsIcon sx={{ fontSize: 60, color: '#FFC50F', mb: 2, display: 'inline-block' }} />
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }} className="text-black">
                        System Scaling Sandbox Challenge
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto', mb: 4, lineHeight: 1.8 }}>
                        Test your architectural logic. Construct layouts by dragging server nodes, caches, load balancers, and linking connections to scale step-by-step.
                    </Typography>

                    <Grid container spacing={3} sx={{ maxWidth: 700, mx: 'auto', mb: 5 }}>
                        <Grid item xs={12} sm={6}>
                            <Paper
                                elevation={2}
                                sx={{
                                    p: 3.5, borderRadius: 4, textAlign: 'center', cursor: 'pointer',
                                    bgcolor: darkMode ? 'rgba(230,57,70,0.06)' : 'rgba(230,57,70,0.03)',
                                    border: '2px solid', borderColor: darkMode ? 'rgba(230,57,70,0.2)' : 'rgba(230,57,70,0.15)',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': { transform: 'scale(1.03)', boxShadow: '0 8px 24px rgba(230,57,70,0.15)' }
                                }}
                                onClick={() => startGame('roguelike')}
                            >
                                <Typography sx={{ fontSize: '2.5rem', mb: 1 }}>💀</Typography>
                                <Typography variant="h6" sx={{ fontWeight: 700, color: '#E63946', mb: 1 }}>Roguelike Challenge</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                    <strong>Sudden Death!</strong> Make a single connection mistake and your architecture crashes. You must start over from Level 1.
                                </Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Paper
                                elevation={2}
                                sx={{
                                    p: 3.5, borderRadius: 4, textAlign: 'center', cursor: 'pointer',
                                    bgcolor: darkMode ? 'rgba(99,163,97,0.06)' : 'rgba(99,163,97,0.03)',
                                    border: '2px solid', borderColor: darkMode ? 'rgba(99,163,97,0.2)' : 'rgba(99,163,97,0.15)',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': { transform: 'scale(1.03)', boxShadow: '0 8px 24px rgba(99,163,97,0.15)' }
                                }}
                                onClick={() => startGame('practice')}
                            >
                                <Typography sx={{ fontSize: '2.5rem', mb: 1 }}>🌱</Typography>
                                <Typography variant="h6" sx={{ fontWeight: 700, color: '#63A361', mb: 1 }}>Practice Mode</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                    Unlimited retries and safety guides. Learn components, connections, and scaling topologies at your own pace.
                                </Typography>
                            </Paper>
                        </Grid>
                    </Grid>
                </Box>
            )}

            {/* --- PLAYING SCREEN (Dialog Fullscreen Portal for reliable full screen viewport overlay) --- */}
            <Dialog
                fullScreen
                open={isPlaying}
                onClose={exitGame}
                TransitionComponent={Transition}
                PaperProps={{
                    className: `${isShaking ? 'game-shake' : ''} ${isFlashingRed ? 'game-flash-red' : ''}`,
                    sx: {
                        bgcolor: darkMode ? '#0e0819' : '#f9f9fc',
                        color: darkMode ? '#ffffff' : '#1e1c24',
                        display: 'flex',
                        flexDirection: 'column',
                        fontFamily: 'Inter, sans-serif',
                        backgroundImage: 'none'
                    }
                }}
            >
                    {/* Immersive Top Bar */}
                    <Box sx={{
                        p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        borderBottom: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                        bgcolor: darkMode ? '#140c26' : '#ffffff'
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <SportsEsportsIcon sx={{ color: '#FFC50F', fontSize: 24 }} />
                            <Box>
                                <Typography variant="subtitle2" sx={{ color: '#FFC50F', fontWeight: 800 }}>
                                    {design.title}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                    Level {activeLevelIdx + 1} of {levels.length}: {activeLevel.title}
                                </Typography>
                            </Box>
                        </Box>
                        
                        {/* Stats Panel */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            <Chip
                                label={`Mode: ${gameMode === 'roguelike' ? 'Roguelike 💀' : 'Practice 🌱'}`}
                                size="small"
                                sx={{ bgcolor: gameMode === 'roguelike' ? 'rgba(230,57,70,0.15)' : 'rgba(99,163,97,0.15)', color: gameMode === 'roguelike' ? '#E63946' : '#63A361', fontWeight: 700 }}
                            />
                            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                                Score: <span style={{ color: '#FFC50F' }}>{score}</span>
                            </Typography>
                            {gameMode === 'roguelike' ? (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#E63946' }}>Life:</Typography>
                                    <Box sx={{ color: lives > 0 ? '#E63946' : '#666', fontSize: '1.2rem', display: 'flex' }}>
                                        {lives > 0 ? '❤️' : '🖤'}
                                    </Box>
                                </Box>
                            ) : (
                                <Typography variant="body2" color="text.secondary">Practice: ∞ Lives</Typography>
                            )}
                            <IconButton onClick={exitGame} sx={{ color: 'text.secondary' }}>
                                <CloseIcon />
                            </IconButton>
                        </Box>
                    </Box>

                    {/* Main Workspace Frame */}
                    <Box sx={{ flex: 1, display: 'flex', minHeight: 0 }}>
                        {/* Left Side: Challenge Instructions */}
                        <Box sx={{
                            width: 320, p: 3, overflowY: 'auto',
                            borderRight: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                            bgcolor: darkMode ? '#120b22' : '#fcfcfd',
                            display: 'flex', flexDirection: 'column', gap: 3
                        }}>
                            <Box>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: '#FFC50F', textTransform: 'uppercase', letterSpacing: 1 }}>
                                    Objective
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 800, mt: 0.5, mb: 1.5, fontSize: '1.1rem' }}>
                                    {activeLevel.title}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                                    {activeLevel.description}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: '#63A361', textTransform: 'uppercase', letterSpacing: 1, display: 'block', mb: 1 }}>
                                    Required Connections
                                </Typography>
                                {activeLevel.required_connections.map((c, i) => {
                                    // Check if user has established this connection
                                    const isOk = connections.some(uc => uc.from === c.from && uc.to === c.to);
                                    return (
                                        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                            {isOk ? <CheckCircleIcon sx={{ color: '#63A361', fontSize: 16 }} /> : <Box sx={{ width: 16, height: 16, borderRadius: '50%', border: '1px solid', borderColor: 'text.secondary' }} />}
                                            <Typography variant="body2" color={isOk ? 'text.primary' : 'text.secondary'} sx={{ fontWeight: isOk ? 600 : 400, fontSize: '0.8rem' }}>
                                                {c.from} ➔ {c.to}
                                            </Typography>
                                        </Box>
                                    );
                                })}
                            </Box>

                            {/* Active Connections List */}
                            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 180 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1, display: 'block', mb: 1 }}>
                                    User Connection Links ({connections.length})
                                </Typography>
                                {connections.length === 0 ? (
                                    <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 2, textAlign: 'center', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Typography variant="caption" color="text.secondary">No links created yet. Click a source node then a target node.</Typography>
                                    </Box>
                                ) : (
                                    <Box sx={{ overflowY: 'auto', maxHeight: 220, border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 1, bgcolor: darkMode ? 'rgba(0,0,0,0.1)' : 'rgba(0,0,0,0.01)' }}>
                                        {connections.map((c, i) => (
                                            <Box key={i} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 0.5, px: 1, mb: 0.5, bgcolor: darkMode ? 'rgba(255,255,255,0.03)' : '#fff', borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}>
                                                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                                    {c.from} ➔ {c.to}
                                                </Typography>
                                                <IconButton size="small" onClick={() => removeConnection(i)} sx={{ p: 0.2, color: '#E63946' }}>
                                                    <CloseIcon sx={{ fontSize: 14 }} />
                                                </IconButton>
                                            </Box>
                                        ))}
                                    </Box>
                                )}
                            </Box>
                        </Box>

                        {/* Center: Canvas Workspace */}
                        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                            {/* Instruction Header Banner / Interactive Feedback */}
                            {feedback && (
                                <Box sx={{
                                    p: 1.5, px: 3, display: 'flex', alignItems: 'center', gap: 1.5,
                                    bgcolor: feedback.type === 'success' ? 'rgba(99,163,97,0.12)' : feedback.type === 'error' ? 'rgba(230,57,70,0.12)' : 'rgba(255,197,15,0.12)',
                                    borderBottom: '1px solid', borderColor: feedback.type === 'success' ? '#63A361' : feedback.type === 'error' ? '#E63946' : '#FFC50F',
                                    color: feedback.type === 'success' ? '#63A361' : feedback.type === 'error' ? '#E63946' : '#FFC50F',
                                    fontWeight: 600, fontSize: '0.875rem'
                                }}>
                                    {feedback.type === 'success' && <CheckCircleIcon sx={{ fontSize: 18 }} />}
                                    {feedback.type === 'error' && <CancelIcon sx={{ fontSize: 18 }} />}
                                    {feedback.type === 'info' && <HelpOutlineIcon sx={{ fontSize: 18 }} />}
                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{feedback.text}</Typography>
                                </Box>
                            )}

                            {/* Canvas Sandbox */}
                            <Box
                                ref={canvasRef}
                                onMouseMove={handleCanvasMouseMove}
                                onMouseUp={handleCanvasMouseUp}
                                onClick={() => setConnectingFromId(null)}
                                sx={{
                                    flex: 1, position: 'relative', overflow: 'hidden',
                                    backgroundImage: darkMode
                                        ? 'radial-gradient(rgba(255, 197, 15, 0.08) 1.5px, transparent 1.5px)'
                                        : 'radial-gradient(rgba(0, 0, 0, 0.05) 1.5px, transparent 1.5px)',
                                    backgroundSize: '24px 24px',
                                    bgcolor: darkMode ? '#0c0717' : '#f6f6f9',
                                    cursor: draggingNodeId ? 'grabbing' : 'default'
                                }}
                            >
                                {/* Connection Link SVG Overlay */}
                                <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}>
                                    <defs>
                                        <marker id="arrowhead" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#FFC50F" />
                                        </marker>
                                    </defs>
                                    
                                    {connections.map((c, i) => {
                                        const fromNode = placedNodes.find(n => n.name === c.from);
                                        const toNode = placedNodes.find(n => n.name === c.to);
                                        if (!fromNode || !toNode) return null;

                                        // Compute centers of the node cards (Assuming card is width 150px, height 65px)
                                        const x1 = fromNode.x + 75;
                                        const y1 = fromNode.y + 32.5;
                                        const x2 = toNode.x + 75;
                                        const y2 = toNode.y + 32.5;

                                        return (
                                            <g key={i}>
                                                {/* Connection link line */}
                                                <line
                                                    x1={x1} y1={y1}
                                                    x2={x2} y2={y2}
                                                    stroke="#FFC50F"
                                                    strokeWidth="2.5"
                                                    strokeDasharray="1"
                                                    markerEnd="url(#arrowhead)"
                                                />
                                            </g>
                                        );
                                    })}

                                    {/* Link drawing visual support */}
                                    {connectingFromId !== null && (() => {
                                        const fromNode = placedNodes.find(n => n.id === connectingFromId);
                                        if (!fromNode) return null;
                                        return (
                                            <circle
                                                cx={fromNode.x + 75}
                                                cy={fromNode.y + 32.5}
                                                r="40"
                                                fill="transparent"
                                                stroke="#FFC50F"
                                                strokeWidth="1.5"
                                                strokeDasharray="4 4"
                                                style={{ animation: 'spin 10s linear infinite' }}
                                            />
                                        );
                                    })()}
                                </svg>

                                {/* Spawned Component Nodes */}
                                {placedNodes.map((node) => {
                                    const isSelectedForConnection = connectingFromId === node.id;
                                    return (
                                        <Paper
                                            key={node.id}
                                            onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                                            onClick={(e) => { e.stopPropagation(); handleNodeClick(node.id); }}
                                            sx={{
                                                position: 'absolute',
                                                left: node.x,
                                                top: node.y,
                                                width: 150,
                                                height: 65,
                                                borderRadius: 3,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                p: 1.5,
                                                cursor: draggingNodeId === node.id ? 'grabbing' : 'grab',
                                                zIndex: 10,
                                                bgcolor: isSelectedForConnection
                                                    ? 'rgba(255,197,15,0.18)'
                                                    : (darkMode ? '#1d132e' : '#ffffff'),
                                                border: '2px solid',
                                                borderColor: isSelectedForConnection
                                                    ? '#FFC50F'
                                                    : (darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'),
                                                transition: 'border-color 0.25s, background-color 0.25s',
                                                boxShadow: isSelectedForConnection ? '0 0 14px rgba(255,197,15,0.45)' : '0 4px 10px rgba(0,0,0,0.15)',
                                                '&:hover': {
                                                    borderColor: '#FFC50F'
                                                }
                                            }}
                                        >
                                            {/* Delete Button */}
                                            <IconButton
                                                size="small"
                                                onClick={(e) => { e.stopPropagation(); deleteNode(node.id, node.name); }}
                                                sx={{
                                                    position: 'absolute', top: -10, right: -10,
                                                    bgcolor: darkMode ? '#1d132e' : '#fff',
                                                    border: '1px solid', borderColor: 'divider',
                                                    p: 0.2, color: '#E63946',
                                                    '&:hover': { bgcolor: '#E63946', color: '#fff' }
                                                }}
                                            >
                                                <DeleteIcon sx={{ fontSize: 12 }} />
                                            </IconButton>

                                            <Typography variant="body2" sx={{ fontWeight: 700, textAlign: 'center', fontSize: '0.8rem', lineHeight: 1.2 }}>
                                                {node.name}
                                            </Typography>
                                        </Paper>
                                    );
                                })}
                            </Box>

                            {/* Control Actions / Validation Trigger */}
                            <Box sx={{
                                p: 2.5, display: 'flex', gap: 2, justifyContent: 'flex-end',
                                borderTop: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                                bgcolor: darkMode ? '#140c26' : '#ffffff'
                            }}>
                                <Button
                                    variant="outlined"
                                    color="error"
                                    startIcon={<RefreshIcon />}
                                    onClick={() => resetLevelWorkspace(activeLevelIdx)}
                                    sx={{ borderRadius: '10px', textTransform: 'none' }}
                                >
                                    Reset Workspace
                                </Button>
                                <Button
                                    variant="contained"
                                    onClick={verifyTopology}
                                    disabled={connections.length === 0}
                                    sx={{
                                        bgcolor: '#FFC50F',
                                        color: '#1a1025',
                                        fontWeight: 800,
                                        borderRadius: '10px',
                                        px: 4,
                                        textTransform: 'none',
                                        '&:hover': { bgcolor: '#E6B00E' }
                                    }}
                                >
                                    Verify Topology 🚀
                                </Button>
                            </Box>
                        </Box>

                        {/* Right Side: Component Toolbox (Names are configurable!) */}
                        <Box sx={{
                            width: 250, p: 3,
                            borderLeft: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                            bgcolor: darkMode ? '#120b22' : '#fcfcfd',
                            display: 'flex', flexDirection: 'column'
                        }}>
                            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1, display: 'block', mb: 2 }}>
                                Toolbox Component Palette
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2, lineHeight: 1.4 }}>
                                Click a component below to place it onto the blueprint canvas.
                            </Typography>

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1, overflowY: 'auto' }}>
                                {activeLevel.components.map((compName) => {
                                    const isPlaced = placedNodes.some(n => n.name === compName);
                                    return (
                                        <Button
                                            key={compName}
                                            variant="outlined"
                                            fullWidth
                                            disabled={isPlaced}
                                            startIcon={<AddIcon />}
                                            onClick={() => spawnNode(compName)}
                                            sx={{
                                                justifyContent: 'flex-start',
                                                textTransform: 'none',
                                                borderRadius: '10px',
                                                borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.12)',
                                                color: isPlaced ? 'text.disabled' : 'text.primary',
                                                py: 1,
                                                '&:hover': {
                                                    borderColor: '#FFC50F',
                                                    bgcolor: 'rgba(255,197,15,0.04)'
                                                }
                                            }}
                                        >
                                            <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.78rem' }}>
                                                {compName}
                                            </Typography>
                                        </Button>
                                    );
                                })}
                            </Box>
                        </Box>
                    </Box>
                </Dialog>

            {/* --- GAME OVER DIALOG --- */}
            <Dialog
                open={isGameOver}
                PaperProps={{
                    sx: {
                        bgcolor: darkMode ? '#180f29' : '#ffffff',
                        borderRadius: '20px',
                        border: '1px solid',
                        borderColor: '#E63946',
                        p: 2,
                        textAlign: 'center'
                    }
                }}
            >
                <DialogContent>
                    <HeartBrokenIcon sx={{ fontSize: 60, color: '#E63946', mb: 2 }} />
                    <DialogTitle sx={{ fontWeight: 800, color: '#E63946', px: 0 }}>System Crashed! (Game Over)</DialogTitle>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 2, px: 2, lineHeight: 1.7 }}>
                        Incorrect architecture connections caused a cascading server failure. In Roguelike mode, any mistake requires starting from scratch.
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#E63946', fontWeight: 700 }}>
                        Score Reset to 0. Level Reset to Level 1.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
                    <Button
                        variant="contained"
                        onClick={() => startGame(gameMode)}
                        sx={{ bgcolor: '#E63946', color: '#fff', '&:hover': { bgcolor: '#C52B3A' }, fontWeight: 700, borderRadius: '10px', px: 4 }}
                    >
                        Try Again
                    </Button>
                    <Button
                        variant="outlined"
                        onClick={exitGame}
                        sx={{ borderRadius: '10px', px: 3 }}
                    >
                        Exit to Menu
                    </Button>
                </DialogActions>
            </Dialog>

            {/* --- CHALLENGE MASTERED DIALOG --- */}
            <Dialog
                open={isChallengeMastered}
                PaperProps={{
                    sx: {
                        bgcolor: darkMode ? '#180f29' : '#ffffff',
                        borderRadius: '20px',
                        border: '1px solid',
                        borderColor: '#63A361',
                        p: 2,
                        textAlign: 'center'
                    }
                }}
            >
                <DialogContent>
                    <Typography sx={{ fontSize: '4rem', mb: 2 }}>🏆</Typography>
                    <DialogTitle sx={{ fontWeight: 800, color: '#63A361', px: 0 }}>Challenge Mastered!</DialogTitle>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 2, px: 2, lineHeight: 1.7 }}>
                        Amazing! You constructed the entire production architecture successfully step-by-step from scratch.
                    </Typography>
                    <Typography variant="h6" sx={{ color: '#FFC50F', fontWeight: 800 }}>
                        Final Score: {score}
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
                    <Button
                        variant="contained"
                        onClick={exitGame}
                        sx={{ bgcolor: '#63A361', color: '#fff', '&:hover': { bgcolor: '#4e854d' }, fontWeight: 700, borderRadius: '10px', px: 4 }}
                    >
                        Perfect! Exit Challenge
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ScalingEvolution;
