import React, { useState, useRef, useMemo } from 'react';
import {
    Box, Typography, Paper, Button, Chip, IconButton, Tooltip, Dialog, DialogTitle,
    DialogContent, DialogActions, Grid, Slide, useMediaQuery, Drawer, Badge
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import RefreshIcon from '@mui/icons-material/Refresh';
import HeartBrokenIcon from '@mui/icons-material/HeartBroken';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import LayersIcon from '@mui/icons-material/Layers';
import TuneIcon from '@mui/icons-material/Tune';
import { getPlaygroundLevels } from '../data/systemDesignHelpers';

const styleMarkup = `
@keyframes fall { 0% { transform: translateY(-20px) rotate(0deg); opacity: 1; } 100% { transform: translateY(105vh) rotate(720deg); opacity: 0; } }
@keyframes shake { 0%,100% { transform: translateX(0); } 10%,30%,50%,70%,90% { transform: translateX(-5px); } 20%,40%,60%,80% { transform: translateX(5px); } }
@keyframes flashRed { 0%,100% { background-color: transparent; } 50% { background-color: rgba(230, 57, 70, 0.15); } }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.game-shake { animation: shake 0.4s ease-in-out; }
.game-flash-red { animation: flashRed 0.4s ease-in-out; }
`;

const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
});

// Pool of plausible-but-often-wrong distractor components mixed into the toolbox
// to force the player to actually reason about the architecture.
const DECOY_POOL = [
    'Blockchain Ledger', 'GraphQL Gateway', 'Kafka Stream', 'Elasticsearch Cluster',
    'Lambda Function', 'gRPC Service', 'WebSocket Hub', 'Service Mesh',
    'Data Warehouse', 'ETL Pipeline', 'Memcached Layer', 'NGINX Proxy',
    'API Throttler', 'CDN PoP', 'Object Store (S3)', 'Cron Scheduler',
    'Analytics Engine', 'Search Indexer', 'Audit Logger', 'Feature Flag Service',
];

const ScalingEvolution = ({ design, darkMode }) => {
    const isMobile = useMediaQuery('(max-width:900px)');

    // System name shown throughout so aliases resonate with what's being designed
    const systemName = (design?.title || 'System').replace(/^Design(ing)?\s+/i, '').trim();

    // 1. Levels (AI playground_levels are already system-specific; else generic fallback)
    const rawLevels = design.playground_levels || getPlaygroundLevels(design.id);
    const levels = useMemo(() => (rawLevels && rawLevels.length > 0) ? rawLevels : [
        {
            level: 1,
            title: "Basic Client-Server Connection",
            description: "Establish a baseline. Wire the entry point to the application tier, then the application tier to its primary datastore.",
            components: ["Client", "API Server", "Primary Database"],
            required_connections: [
                { from: "Client", to: "API Server" },
                { from: "API Server", to: "Primary Database" }
            ]
        },
        {
            level: 2,
            title: "Speeding Reads with Cache",
            description: "Repeat reads are hammering the database. Introduce a caching tier that the application layer can consult before hitting primary storage.",
            components: ["Client", "API Server", "Cache", "Primary Database"],
            required_connections: [
                { from: "Client", to: "API Server" },
                { from: "API Server", to: "Cache" },
                { from: "API Server", to: "Primary Database" }
            ]
        },
        {
            level: 3,
            title: "Scaling Horizontally",
            description: "A single server can't keep up. Put a balancer in front of multiple stateless servers, each sharing the cache and database tiers.",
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
            title: "High Availability with Replicas & Event Bus",
            description: "Absorb write spikes and remove single points of failure. Route writes through a message broker into a writer, replicate primary to a read replica, and read from the replica.",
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
            title: "Multi-Region with Global CDN",
            description: "Go global with low latency and disaster recovery. Route through DNS to a CDN and a global balancer, fan out to regional servers + databases, and sync the regional databases bidirectionally.",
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
    ], [rawLevels]);

    // 2. State
    const [isPlaying, setIsPlaying] = useState(false);
    const [gameMode, setGameMode] = useState('roguelike');
    const [activeLevelIdx, setActiveLevelIdx] = useState(0);
    const [placedNodes, setPlacedNodes] = useState([]);
    const [connections, setConnections] = useState([]);
    const [connectingFromId, setConnectingFromId] = useState(null);
    const [lives, setLives] = useState(1);
    const [score, setScore] = useState(0);
    const [feedback, setFeedback] = useState(null);
    const [isGameOver, setIsGameOver] = useState(false);
    const [isChallengeMastered, setIsChallengeMastered] = useState(false);
    const [confetti, setConfetti] = useState([]);
    const [toolboxComponents, setToolboxComponents] = useState([]); // real + decoys, shuffled
    const [revealedHints, setRevealedHints] = useState(0); // how many required connections revealed
    const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
    const [mobileToolboxOpen, setMobileToolboxOpen] = useState(false);

    const [isShaking, setIsShaking] = useState(false);
    const [isFlashingRed, setIsFlashingRed] = useState(false);
    const canvasRef = useRef(null);
    const [draggingNodeId, setDraggingNodeId] = useState(null);
    const dragOffset = useRef({ x: 0, y: 0 });
    const pointerMoved = useRef(false);

    const activeLevel = levels[activeLevelIdx];

    // Build a shuffled toolbox of the real components plus decoys (not on the solution)
    const buildToolbox = (level) => {
        const real = level.components;
        const realSet = new Set(real.map(c => c.toLowerCase()));
        const decoyCount = Math.min(4, 2 + Math.floor(level.level / 2));
        const decoys = DECOY_POOL
            .filter(d => !realSet.has(d.toLowerCase()))
            .sort(() => Math.random() - 0.5)
            .slice(0, decoyCount);
        const merged = [...real, ...decoys].sort(() => Math.random() - 0.5);
        setToolboxComponents(merged);
    };

    const triggerConfetti = () => {
        const particles = [];
        const colors = ['#FFC50F', '#63A361', '#a78bfa', '#E63946', '#60a5fa'];
        for (let i = 0; i < 40; i++) {
            particles.push({
                id: i, x: Math.random() * 100, y: -10 - Math.random() * 15,
                size: 6 + Math.random() * 8, color: colors[Math.floor(Math.random() * colors.length)],
                delay: Math.random() * 1.5, duration: 2.5 + Math.random() * 2, tilt: Math.random() * 360
            });
        }
        setConfetti(particles);
        setTimeout(() => setConfetti([]), 4500);
    };

    // Reset to an EMPTY canvas — player must drag in the right components themselves
    const resetLevelWorkspace = (levelIdx) => {
        const lvl = levels[levelIdx];
        if (!lvl) return;
        setPlacedNodes([]);
        setConnections([]);
        setConnectingFromId(null);
        setRevealedHints(0);
        setFeedback(null);
        buildToolbox(lvl);
    };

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

    const spawnNode = (componentName) => {
        if (placedNodes.some(n => n.name === componentName)) {
            setFeedback({ text: `"${componentName}" is already on the canvas.`, type: 'error' });
            return;
        }
        const offsetIdx = placedNodes.length;
        const cw = canvasRef.current?.clientWidth || 600;
        const newNode = {
            id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            name: componentName,
            x: 40 + (offsetIdx % 3) * Math.min(170, (cw - 180) / 2),
            y: 60 + Math.floor(offsetIdx / 3) * 95
        };
        setPlacedNodes(prev => [...prev, newNode]);
        setFeedback(null);
        if (isMobile) setMobileToolboxOpen(false);
    };

    const deleteNode = (nodeId, nodeName) => {
        setPlacedNodes(prev => prev.filter(n => n.id !== nodeId));
        setConnections(prev => prev.filter(c => c.from !== nodeName && c.to !== nodeName));
        if (connectingFromId === nodeId) setConnectingFromId(null);
    };

    // ── Unified pointer drag (works for mouse + touch) ──────────────────────
    const handlePointerDown = (e, nodeId) => {
        e.stopPropagation();
        const node = placedNodes.find(n => n.id === nodeId);
        if (!node) return;
        setDraggingNodeId(nodeId);
        pointerMoved.current = false;
        const rect = e.currentTarget.getBoundingClientRect();
        const point = e.touches ? e.touches[0] : e;
        dragOffset.current = { x: point.clientX - rect.left, y: point.clientY - rect.top };
    };

    const handlePointerMove = (e) => {
        if (!draggingNodeId || !canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const point = e.touches ? e.touches[0] : e;
        let x = point.clientX - rect.left - dragOffset.current.x;
        let y = point.clientY - rect.top - dragOffset.current.y;
        x = Math.max(6, Math.min(x, rect.width - 150));
        y = Math.max(6, Math.min(y, rect.height - 65));
        pointerMoved.current = true;
        setPlacedNodes(prev => prev.map(n => n.id === draggingNodeId ? { ...n, x, y } : n));
    };

    const handlePointerUp = () => setDraggingNodeId(null);

    // Connection building (tap source then target)
    const handleNodeClick = (nodeId) => {
        if (pointerMoved.current) return; // it was a drag, not a tap
        const clickedNode = placedNodes.find(n => n.id === nodeId);
        if (!clickedNode) return;

        if (connectingFromId === null) {
            setConnectingFromId(nodeId);
            setFeedback({ text: `Selected ${clickedNode.name}. Tap a target to connect.`, type: 'info' });
        } else {
            const sourceNode = placedNodes.find(n => n.id === connectingFromId);
            if (sourceNode && sourceNode.id !== nodeId) {
                const exists = connections.some(c => c.from === sourceNode.name && c.to === clickedNode.name);
                if (exists) {
                    setFeedback({ text: `${sourceNode.name} ➔ ${clickedNode.name} already exists.`, type: 'error' });
                } else {
                    setConnections(prev => [...prev, { from: sourceNode.name, to: clickedNode.name }]);
                    setFeedback({ text: `Connected ${sourceNode.name} ➔ ${clickedNode.name}`, type: 'success' });
                }
            }
            setConnectingFromId(null);
        }
    };

    const removeConnection = (index) => {
        setConnections(prev => prev.filter((_, idx) => idx !== index));
        setFeedback({ text: "Connection removed.", type: 'info' });
    };

    // Hint: reveal one more required connection, costs points
    const revealHint = () => {
        if (revealedHints >= activeLevel.required_connections.length) return;
        setRevealedHints(prev => prev + 1);
        setScore(prev => Math.max(0, prev - 50));
        setFeedback({ text: "Hint revealed (−50 pts). Check the objective panel.", type: 'info' });
    };

    const verifyTopology = () => {
        const required = activeLevel.required_connections;
        const userKeys = connections.map(c => `${c.from}->${c.to}`);
        const reqKeys = required.map(c => `${c.from}->${c.to}`);
        const hasAllRequired = reqKeys.every(k => userKeys.includes(k));
        const hasNoExtras = userKeys.every(k => reqKeys.includes(k));

        if (hasAllRequired && hasNoExtras) {
            triggerConfetti();
            setFeedback({ text: "Perfect topology! System scaled successfully.", type: 'success' });
            const nextIdx = activeLevelIdx + 1;
            setScore(prev => prev + 100 * (activeLevelIdx + 1));
            if (nextIdx < levels.length) {
                setTimeout(() => {
                    setActiveLevelIdx(nextIdx);
                    resetLevelWorkspace(nextIdx);
                    setFeedback({ text: `Unlocked Level ${nextIdx + 1}: ${levels[nextIdx].title}`, type: 'success' });
                }, 1800);
            } else {
                setTimeout(() => setIsChallengeMastered(true), 1800);
            }
        } else {
            setIsShaking(true); setIsFlashingRed(true);
            setTimeout(() => { setIsShaking(false); setIsFlashingRed(false); }, 400);
            if (gameMode === 'roguelike') {
                setLives(0); setIsGameOver(true);
                setFeedback({ text: "Wrong topology! System crashed. Roguelike: restart from scratch.", type: 'error' });
            } else {
                setLives(prev => Math.max(0, prev - 1));
                const correctCount = reqKeys.filter(k => userKeys.includes(k)).length;
                setFeedback({
                    text: `Not quite. ${correctCount}/${reqKeys.length} required links correct.${!hasNoExtras ? ' You also have extra/incorrect links.' : ''}`,
                    type: 'error'
                });
            }
        }
    };

    const exitGame = () => {
        setIsPlaying(false); setIsGameOver(false); setIsChallengeMastered(false);
        setPlacedNodes([]); setConnections([]);
    };

    // ── Reusable sub-panels (shared between desktop columns & mobile drawers) ──
    const ObjectivePanel = (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box>
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#FFC50F', textTransform: 'uppercase', letterSpacing: 1 }}>
                    Objective · Designing {systemName}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 800, mt: 0.5, mb: 1, fontSize: '1.05rem' }}>
                    {activeLevel.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {activeLevel.description}
                </Typography>
            </Box>

            <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#63A361', textTransform: 'uppercase', letterSpacing: 1 }}>
                        Hints ({revealedHints}/{activeLevel.required_connections.length})
                    </Typography>
                    <Button
                        size="small" startIcon={<LightbulbIcon sx={{ fontSize: 16 }} />}
                        onClick={revealHint}
                        disabled={revealedHints >= activeLevel.required_connections.length}
                        sx={{ textTransform: 'none', color: '#D49F00', fontSize: '0.72rem', py: 0.2 }}
                    >
                        Reveal (−50)
                    </Button>
                </Box>
                {revealedHints === 0 ? (
                    <Box sx={{ p: 1.5, border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
                        <Typography variant="caption" color="text.secondary">
                            🔒 Connections are hidden. Reason about the architecture yourself, or reveal hints (each costs 50 points).
                        </Typography>
                    </Box>
                ) : (
                    activeLevel.required_connections.slice(0, revealedHints).map((c, i) => {
                        const isOk = connections.some(uc => uc.from === c.from && uc.to === c.to);
                        return (
                            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.8 }}>
                                {isOk ? <CheckCircleIcon sx={{ color: '#63A361', fontSize: 16 }} /> : <Box sx={{ width: 16, height: 16, borderRadius: '50%', border: '1px solid', borderColor: 'text.secondary' }} />}
                                <Typography variant="body2" color={isOk ? 'text.primary' : 'text.secondary'} sx={{ fontWeight: isOk ? 600 : 400, fontSize: '0.8rem' }}>
                                    {c.from} ➔ {c.to}
                                </Typography>
                            </Box>
                        );
                    })
                )}
            </Box>

            <Box>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1, display: 'block', mb: 1 }}>
                    Your Links ({connections.length})
                </Typography>
                {connections.length === 0 ? (
                    <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 2, textAlign: 'center' }}>
                        <Typography variant="caption" color="text.secondary">No links yet. Tap a source node, then a target.</Typography>
                    </Box>
                ) : (
                    <Box sx={{ maxHeight: 200, overflowY: 'auto', border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 1 }}>
                        {connections.map((c, i) => (
                            <Box key={i} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 0.5, px: 1, mb: 0.5, bgcolor: darkMode ? 'rgba(255,255,255,0.03)' : '#fff', borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="caption" sx={{ fontWeight: 600 }}>{c.from} ➔ {c.to}</Typography>
                                <IconButton size="small" onClick={() => removeConnection(i)} sx={{ p: 0.2, color: '#E63946' }}>
                                    <CloseIcon sx={{ fontSize: 14 }} />
                                </IconButton>
                            </Box>
                        ))}
                    </Box>
                )}
            </Box>
        </Box>
    );

    const ToolboxPanel = (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1, display: 'block', mb: 1 }}>
                Component Palette
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2, lineHeight: 1.4 }}>
                ⚠️ Not every component belongs in this design. Pick only what you need.
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: isMobile ? 'row' : 'column', flexWrap: isMobile ? 'nowrap' : 'wrap', gap: 1.2, flex: 1, overflowX: isMobile ? 'auto' : 'hidden', overflowY: isMobile ? 'hidden' : 'auto', pb: isMobile ? 1 : 0 }}>
                {toolboxComponents.map((compName) => {
                    const isPlaced = placedNodes.some(n => n.name === compName);
                    return (
                        <Button
                            key={compName}
                            variant="outlined"
                            disabled={isPlaced}
                            startIcon={<AddIcon />}
                            onClick={() => spawnNode(compName)}
                            sx={{
                                justifyContent: 'flex-start', textTransform: 'none', borderRadius: '10px',
                                borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.12)',
                                color: isPlaced ? 'text.disabled' : 'text.primary',
                                py: 1, flexShrink: 0, minWidth: isMobile ? 'auto' : '100%',
                                whiteSpace: 'nowrap',
                                '&:hover': { borderColor: '#FFC50F', bgcolor: 'rgba(255,197,15,0.04)' }
                            }}
                        >
                            <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.76rem' }}>{compName}</Typography>
                        </Button>
                    );
                })}
            </Box>
        </Box>
    );

    return (
        <Box sx={{ py: 2 }}>
            <style>{styleMarkup}</style>

            {confetti.map((p) => (
                <Box key={p.id} sx={{
                    position: 'fixed', left: `${p.x}%`, top: `${p.y}px`, width: `${p.size}px`, height: `${p.size}px`,
                    bgcolor: p.color, zIndex: 9999, borderRadius: '2px', transform: `rotate(${p.tilt}deg)`,
                    animation: `fall ${p.duration}s linear forwards`, animationDelay: `${p.delay}s`, pointerEvents: 'none'
                }} />
            ))}

            {/* INITIAL MENU */}
            {!isPlaying && (
                <Box sx={{ textAlign: 'center', py: { xs: 2, md: 4 }, px: 2 }}>
                    <SportsEsportsIcon sx={{ fontSize: { xs: 48, md: 60 }, color: '#FFC50F', mb: 2 }} />
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, fontSize: { xs: '1.5rem', md: '2.125rem' } }} className="text-black">
                        {systemName} Scaling Challenge
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto', mb: 4, lineHeight: 1.8, fontSize: { xs: '0.9rem', md: '1rem' } }}>
                        Build the architecture for <strong>{systemName}</strong> from an empty canvas. Drag in the right components — beware decoys — and wire the correct topology to scale, level by level.
                    </Typography>

                    <Grid container spacing={{ xs: 2, md: 3 }} sx={{ maxWidth: 700, mx: 'auto', mb: 5 }}>
                        <Grid item xs={12} sm={6}>
                            <Paper elevation={2} onClick={() => startGame('roguelike')}
                                sx={{
                                    p: { xs: 2.5, md: 3.5 }, borderRadius: 4, textAlign: 'center', cursor: 'pointer',
                                    bgcolor: darkMode ? 'rgba(230,57,70,0.06)' : 'rgba(230,57,70,0.03)',
                                    border: '2px solid', borderColor: darkMode ? 'rgba(230,57,70,0.2)' : 'rgba(230,57,70,0.15)',
                                    transition: 'transform 0.2s', '&:active': { transform: 'scale(0.98)' },
                                    '&:hover': { transform: 'scale(1.03)', '@media (hover: none)': { transform: 'none' } }
                                }}>
                                <Typography sx={{ fontSize: '2.5rem', mb: 1 }}>💀</Typography>
                                <Typography variant="h6" sx={{ fontWeight: 700, color: '#E63946', mb: 1 }}>Roguelike</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                    <strong>Sudden death.</strong> One wrong topology and you restart from Level 1.
                                </Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Paper elevation={2} onClick={() => startGame('practice')}
                                sx={{
                                    p: { xs: 2.5, md: 3.5 }, borderRadius: 4, textAlign: 'center', cursor: 'pointer',
                                    bgcolor: darkMode ? 'rgba(99,163,97,0.06)' : 'rgba(99,163,97,0.03)',
                                    border: '2px solid', borderColor: darkMode ? 'rgba(99,163,97,0.2)' : 'rgba(99,163,97,0.15)',
                                    transition: 'transform 0.2s', '&:active': { transform: 'scale(0.98)' },
                                    '&:hover': { transform: 'scale(1.03)', '@media (hover: none)': { transform: 'none' } }
                                }}>
                                <Typography sx={{ fontSize: '2.5rem', mb: 1 }}>🌱</Typography>
                                <Typography variant="h6" sx={{ fontWeight: 700, color: '#63A361', mb: 1 }}>Practice</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                    Unlimited retries and revealable hints. Learn the topology at your own pace.
                                </Typography>
                            </Paper>
                        </Grid>
                    </Grid>
                </Box>
            )}

            {/* PLAYING SCREEN */}
            <Dialog fullScreen open={isPlaying} onClose={exitGame} TransitionComponent={Transition}
                PaperProps={{
                    className: `${isShaking ? 'game-shake' : ''} ${isFlashingRed ? 'game-flash-red' : ''}`,
                    sx: { bgcolor: darkMode ? '#0e0819' : '#f9f9fc', color: darkMode ? '#fff' : '#1e1c24', display: 'flex', flexDirection: 'column', backgroundImage: 'none' }
                }}>
                {/* Top Bar */}
                <Box sx={{
                    p: { xs: 1.2, md: 2 }, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    borderBottom: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                    bgcolor: darkMode ? '#140c26' : '#fff', flexWrap: 'wrap', gap: 1
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2 }, minWidth: 0 }}>
                        <SportsEsportsIcon sx={{ color: '#FFC50F', fontSize: { xs: 20, md: 24 } }} />
                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="subtitle2" sx={{ color: '#FFC50F', fontWeight: 800, fontSize: { xs: '0.8rem', md: '0.875rem' }, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: { xs: 140, sm: 280 } }}>
                                {systemName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: { xs: '0.6rem', md: '0.75rem' } }}>
                                Lvl {activeLevelIdx + 1}/{levels.length}
                            </Typography>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2.5 } }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, fontSize: { xs: '0.75rem', md: '0.875rem' } }}>
                            Score: <span style={{ color: '#FFC50F' }}>{score}</span>
                        </Typography>
                        {gameMode === 'roguelike'
                            ? <Box sx={{ fontSize: '1.1rem' }}>{lives > 0 ? '❤️' : '🖤'}</Box>
                            : <Typography variant="caption" color="text.secondary">∞</Typography>}
                        <IconButton onClick={exitGame} size="small" sx={{ color: 'text.secondary' }}><CloseIcon /></IconButton>
                    </Box>
                </Box>

                {/* Workspace */}
                <Box sx={{ flex: 1, display: 'flex', minHeight: 0 }}>
                    {/* Desktop left objective panel */}
                    {!isMobile && (
                        <Box sx={{ width: 320, p: 3, overflowY: 'auto', borderRight: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', bgcolor: darkMode ? '#120b22' : '#fcfcfd' }}>
                            {ObjectivePanel}
                        </Box>
                    )}

                    {/* Center: canvas */}
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                        {feedback && (
                            <Box sx={{
                                p: 1.2, px: 2, display: 'flex', alignItems: 'center', gap: 1.5,
                                bgcolor: feedback.type === 'success' ? 'rgba(99,163,97,0.12)' : feedback.type === 'error' ? 'rgba(230,57,70,0.12)' : 'rgba(255,197,15,0.12)',
                                borderBottom: '1px solid', borderColor: feedback.type === 'success' ? '#63A361' : feedback.type === 'error' ? '#E63946' : '#FFC50F',
                                color: feedback.type === 'success' ? '#63A361' : feedback.type === 'error' ? '#E63946' : '#D49F00'
                            }}>
                                {feedback.type === 'success' && <CheckCircleIcon sx={{ fontSize: 18 }} />}
                                {feedback.type === 'error' && <CancelIcon sx={{ fontSize: 18 }} />}
                                {feedback.type === 'info' && <HelpOutlineIcon sx={{ fontSize: 18 }} />}
                                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: { xs: '0.78rem', md: '0.875rem' } }}>{feedback.text}</Typography>
                            </Box>
                        )}

                        <Box
                            ref={canvasRef}
                            onMouseMove={handlePointerMove}
                            onMouseUp={handlePointerUp}
                            onTouchMove={handlePointerMove}
                            onTouchEnd={handlePointerUp}
                            onClick={() => setConnectingFromId(null)}
                            sx={{
                                flex: 1, position: 'relative', overflow: 'hidden', touchAction: 'none',
                                backgroundImage: darkMode ? 'radial-gradient(rgba(255,197,15,0.08) 1.5px, transparent 1.5px)' : 'radial-gradient(rgba(0,0,0,0.05) 1.5px, transparent 1.5px)',
                                backgroundSize: '24px 24px', bgcolor: darkMode ? '#0c0717' : '#f6f6f9',
                                cursor: draggingNodeId ? 'grabbing' : 'default'
                            }}>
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
                                    return (
                                        <line key={i} x1={fromNode.x + 75} y1={fromNode.y + 32.5} x2={toNode.x + 75} y2={toNode.y + 32.5}
                                            stroke="#FFC50F" strokeWidth="2.5" markerEnd="url(#arrowhead)" />
                                    );
                                })}
                                {connectingFromId !== null && (() => {
                                    const fromNode = placedNodes.find(n => n.id === connectingFromId);
                                    if (!fromNode) return null;
                                    return <circle cx={fromNode.x + 75} cy={fromNode.y + 32.5} r="40" fill="transparent" stroke="#FFC50F" strokeWidth="1.5" strokeDasharray="4 4" style={{ animation: 'spin 10s linear infinite' }} />;
                                })()}
                            </svg>

                            {placedNodes.length === 0 && (
                                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.4, pointerEvents: 'none', px: 3, textAlign: 'center' }}>
                                    <LayersIcon sx={{ fontSize: 48, mb: 1 }} />
                                    <Typography variant="body2">Empty canvas. {isMobile ? 'Tap “Components”' : 'Use the palette →'} to drag in the pieces you need.</Typography>
                                </Box>
                            )}

                            {placedNodes.map((node) => {
                                const isSel = connectingFromId === node.id;
                                return (
                                    <Paper key={node.id}
                                        onMouseDown={(e) => handlePointerDown(e, node.id)}
                                        onTouchStart={(e) => handlePointerDown(e, node.id)}
                                        onClick={(e) => { e.stopPropagation(); handleNodeClick(node.id); }}
                                        sx={{
                                            position: 'absolute', left: node.x, top: node.y, width: 150, height: 65, borderRadius: 3,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', p: 1.5, touchAction: 'none',
                                            cursor: draggingNodeId === node.id ? 'grabbing' : 'grab', zIndex: 10,
                                            bgcolor: isSel ? 'rgba(255,197,15,0.18)' : (darkMode ? '#1d132e' : '#fff'),
                                            border: '2px solid', borderColor: isSel ? '#FFC50F' : (darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'),
                                            boxShadow: isSel ? '0 0 14px rgba(255,197,15,0.45)' : '0 4px 10px rgba(0,0,0,0.15)',
                                            '&:hover': { borderColor: '#FFC50F' }
                                        }}>
                                        <IconButton size="small" onClick={(e) => { e.stopPropagation(); deleteNode(node.id, node.name); }}
                                            sx={{ position: 'absolute', top: -10, right: -10, bgcolor: darkMode ? '#1d132e' : '#fff', border: '1px solid', borderColor: 'divider', p: 0.2, color: '#E63946', '&:hover': { bgcolor: '#E63946', color: '#fff' } }}>
                                            <DeleteIcon sx={{ fontSize: 12 }} />
                                        </IconButton>
                                        <Typography variant="body2" sx={{ fontWeight: 700, textAlign: 'center', fontSize: '0.78rem', lineHeight: 1.2 }}>{node.name}</Typography>
                                    </Paper>
                                );
                            })}
                        </Box>

                        {/* Bottom action bar */}
                        <Box sx={{
                            p: { xs: 1.2, md: 2.5 }, display: 'flex', gap: { xs: 1, md: 2 }, alignItems: 'center', justifyContent: { xs: 'space-between', md: 'flex-end' }, flexWrap: 'wrap',
                            borderTop: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', bgcolor: darkMode ? '#140c26' : '#fff'
                        }}>
                            {isMobile && (
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                    <Badge color="warning" variant="dot" invisible={connections.length > 0}>
                                        <Button size="small" variant="outlined" startIcon={<TuneIcon />} onClick={() => setMobilePanelOpen(true)} sx={{ borderRadius: '10px', textTransform: 'none', fontSize: '0.72rem' }}>Goal</Button>
                                    </Badge>
                                    <Button size="small" variant="outlined" startIcon={<LayersIcon />} onClick={() => setMobileToolboxOpen(true)} sx={{ borderRadius: '10px', textTransform: 'none', fontSize: '0.72rem' }}>Parts</Button>
                                </Box>
                            )}
                            <Box sx={{ display: 'flex', gap: { xs: 1, md: 2 } }}>
                                <Button variant="outlined" color="error" startIcon={!isMobile && <RefreshIcon />} onClick={() => resetLevelWorkspace(activeLevelIdx)} sx={{ borderRadius: '10px', textTransform: 'none', fontSize: { xs: '0.72rem', md: '0.875rem' } }}>
                                    Reset
                                </Button>
                                <Button variant="contained" onClick={verifyTopology} disabled={connections.length === 0}
                                    sx={{ bgcolor: '#FFC50F', color: '#1a1025', fontWeight: 800, borderRadius: '10px', px: { xs: 2, md: 4 }, textTransform: 'none', fontSize: { xs: '0.72rem', md: '0.875rem' }, '&:hover': { bgcolor: '#E6B00E' } }}>
                                    Verify 🚀
                                </Button>
                            </Box>
                        </Box>
                    </Box>

                    {/* Desktop right toolbox */}
                    {!isMobile && (
                        <Box sx={{ width: 250, p: 3, borderLeft: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', bgcolor: darkMode ? '#120b22' : '#fcfcfd' }}>
                            {ToolboxPanel}
                        </Box>
                    )}
                </Box>

                {/* Mobile drawers */}
                <Drawer anchor="left" open={isMobile && mobilePanelOpen} onClose={() => setMobilePanelOpen(false)}
                    PaperProps={{ sx: { width: '85vw', maxWidth: 360, p: 2.5, bgcolor: darkMode ? '#120b22' : '#fcfcfd' } }}>
                    {ObjectivePanel}
                </Drawer>
                <Drawer anchor="bottom" open={isMobile && mobileToolboxOpen} onClose={() => setMobileToolboxOpen(false)}
                    PaperProps={{ sx: { p: 2.5, borderTopLeftRadius: 16, borderTopRightRadius: 16, bgcolor: darkMode ? '#120b22' : '#fcfcfd', maxHeight: '45vh' } }}>
                    {ToolboxPanel}
                </Drawer>
            </Dialog>

            {/* GAME OVER */}
            <Dialog open={isGameOver} PaperProps={{ sx: { bgcolor: darkMode ? '#180f29' : '#fff', borderRadius: '20px', border: '1px solid', borderColor: '#E63946', p: 2, textAlign: 'center', mx: 2 } }}>
                <DialogContent>
                    <HeartBrokenIcon sx={{ fontSize: 60, color: '#E63946', mb: 2 }} />
                    <DialogTitle sx={{ fontWeight: 800, color: '#E63946', px: 0 }}>System Crashed!</DialogTitle>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 2, px: 2, lineHeight: 1.7 }}>
                        An incorrect connection caused a cascading failure. In Roguelike mode, any mistake means starting over.
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#E63946', fontWeight: 700 }}>Score reset to 0 · Back to Level 1.</Typography>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'center', pb: 3, gap: 1, flexWrap: 'wrap' }}>
                    <Button variant="contained" onClick={() => startGame(gameMode)} sx={{ bgcolor: '#E63946', color: '#fff', '&:hover': { bgcolor: '#C52B3A' }, fontWeight: 700, borderRadius: '10px', px: 4 }}>Try Again</Button>
                    <Button variant="outlined" onClick={exitGame} sx={{ borderRadius: '10px', px: 3 }}>Exit</Button>
                </DialogActions>
            </Dialog>

            {/* MASTERED */}
            <Dialog open={isChallengeMastered} PaperProps={{ sx: { bgcolor: darkMode ? '#180f29' : '#fff', borderRadius: '20px', border: '1px solid', borderColor: '#63A361', p: 2, textAlign: 'center', mx: 2 } }}>
                <DialogContent>
                    <Typography sx={{ fontSize: '4rem', mb: 2 }}>🏆</Typography>
                    <DialogTitle sx={{ fontWeight: 800, color: '#63A361', px: 0 }}>Challenge Mastered!</DialogTitle>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 2, px: 2, lineHeight: 1.7 }}>
                        You built the entire production architecture for {systemName} from scratch — decoys and all.
                    </Typography>
                    <Typography variant="h6" sx={{ color: '#FFC50F', fontWeight: 800 }}>Final Score: {score}</Typography>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
                    <Button variant="contained" onClick={exitGame} sx={{ bgcolor: '#63A361', color: '#fff', '&:hover': { bgcolor: '#4e854d' }, fontWeight: 700, borderRadius: '10px', px: 4 }}>Exit Challenge</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ScalingEvolution;
