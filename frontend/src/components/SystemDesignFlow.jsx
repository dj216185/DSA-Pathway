import React, { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Card, CardContent, Button, Grid, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, CircularProgress, Tooltip, Paper, InputAdornment, IconButton as MuiIconButton, ToggleButtonGroup, ToggleButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import ClearIcon from '@mui/icons-material/Clear';
import ArchitectureIcon from '@mui/icons-material/Architecture';
import StorageIcon from '@mui/icons-material/Storage';
import CloudQueueIcon from '@mui/icons-material/CloudQueue';
import LanguageIcon from '@mui/icons-material/Language';
import RouterIcon from '@mui/icons-material/Router';
import GroupIcon from '@mui/icons-material/Group';
import LocalTaxiIcon from '@mui/icons-material/LocalTaxi';
import SpeedIcon from '@mui/icons-material/Speed';
import CachedIcon from '@mui/icons-material/Cached';
import NotificationsIcon from '@mui/icons-material/Notifications';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import ApiIcon from '@mui/icons-material/Api';
import PaymentIcon from '@mui/icons-material/Payment';
import EditNoteIcon from '@mui/icons-material/EditNote';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import PublicIcon from '@mui/icons-material/Public';
import FavoriteIcon from '@mui/icons-material/Favorite';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PersonIcon from '@mui/icons-material/Person';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { systemDesigns } from '../data/systemDesigns';
import { extendedSystemDesigns } from '../data/systemDesignsExtended';
import SystemDesignViewer from './SystemDesignViewer';
import { useDarkMode } from '../App';
import {
    generateSystemDesign, listCommunityDesigns, getCommunityDesign,
    publishCommunityDesign, likeCommunityDesign
} from '../api';
import { useAuth } from '../contexts/AuthContext';

const STORAGE_KEY = 'dsa_custom_designs_v1';

// Merge original + extended designs (no duplicates)
const allDesigns = [...systemDesigns, ...extendedSystemDesigns];


const DESIGN_ICONS = {
    'url-shortener': LanguageIcon,
    'chat-system': RouterIcon,
    'netflix-streaming': CloudQueueIcon,
    'twitter-feed': GroupIcon,
    'uber-ridesharing': LocalTaxiIcon,
    'rate-limiter': SpeedIcon,
    'distributed-cache': CachedIcon,
    'notification-system': NotificationsIcon,
    'search-engine': TravelExploreIcon,
    'api-gateway': ApiIcon,
    'payment-system': PaymentIcon,
    'google-docs': EditNoteIcon,
    'stock-trading': ShowChartIcon,
};

const getIconForDesign = (id) => {
    const IconComp = DESIGN_ICONS[id] || StorageIcon;
    return <IconComp sx={{ fontSize: 60, color: '#FFC50F' }} />;
};

const SystemDesignFlow = ({ onBack }) => {
    const [selectedDesign, setSelectedDesign] = useState(null);
    const [customList, setCustomList] = useState(() => {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
    });
    const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
    const [generationPrompt, setGenerationPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationError, setGenerationError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [difficultyFilter, setDifficultyFilter] = useState('All');
    const [clarificationData, setClarificationData] = useState(null);
    const { darkMode } = useDarkMode();
    const { user } = useAuth();

    // Tabs: 'library' (built-in + your generated) | 'community' (marketplace)
    const [activeTab, setActiveTab] = useState('library');
    const [communityDesigns, setCommunityDesigns] = useState([]);
    const [communitySort, setCommunitySort] = useState('recent');
    const [communityLoading, setCommunityLoading] = useState(false);
    const [communityError, setCommunityError] = useState('');
    const [openingId, setOpeningId] = useState(null);
    const [publishingId, setPublishingId] = useState(null);
    const [publishedIds, setPublishedIds] = useState(() => {
        try { return new Set(JSON.parse(localStorage.getItem('dsa_published_ids') || '[]')); } catch { return new Set(); }
    });

    // Persist generated designs to localStorage
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(customList));
    }, [customList]);

    // Load community designs whenever the tab/sort changes
    useEffect(() => {
        if (activeTab !== 'community') return;
        let cancelled = false;
        setCommunityLoading(true);
        setCommunityError('');
        listCommunityDesigns(communitySort)
            .then(res => { if (!cancelled) setCommunityDesigns(res.designs || []); })
            .catch(() => { if (!cancelled) setCommunityError('Could not load the marketplace. Try again later.'); })
            .finally(() => { if (!cancelled) setCommunityLoading(false); });
        return () => { cancelled = true; };
    }, [activeTab, communitySort]);

    const handleOpenCommunityDesign = async (designId) => {
        setOpeningId(designId);
        try {
            const full = await getCommunityDesign(designId);
            // full.design holds the actual payload; fall back to full itself
            setSelectedDesign(full.design || full);
        } catch {
            setCommunityError('Failed to open this design.');
        } finally {
            setOpeningId(null);
        }
    };

    const handleLike = async (e, designId) => {
        e.stopPropagation();
        if (!user) { setCommunityError('Log in to like designs.'); return; }
        try {
            const res = await likeCommunityDesign(designId);
            setCommunityDesigns(prev => prev.map(d => d.design_id === designId ? { ...d, likes: res.likes } : d));
        } catch { /* ignore */ }
    };

    const handlePublish = async (e, design) => {
        e.stopPropagation();
        if (!user) { setGenerationError('Log in to publish to the community.'); return; }
        setPublishingId(design.id);
        try {
            await publishCommunityDesign(design);
            const next = new Set(publishedIds); next.add(design.id);
            setPublishedIds(next);
            localStorage.setItem('dsa_published_ids', JSON.stringify([...next]));
        } catch { /* ignore */ }
        finally { setPublishingId(null); }
    };

    const filteredDesigns = useMemo(() => {
        return allDesigns.filter(d => {
            const matchDiff = difficultyFilter === 'All' || d.difficulty === difficultyFilter;
            const q = searchQuery.toLowerCase();
            const matchSearch = !q || d.title.toLowerCase().includes(q) || d.tags.some(t => t.toLowerCase().includes(q)) || d.description.toLowerCase().includes(q);
            return matchDiff && matchSearch;
        });
    }, [searchQuery, difficultyFilter]);

    const handleCloseGenerator = () => {
        if (isGenerating) return;
        if (clarificationData) {
            setClarificationData(null);
            return;
        }
        setIsGeneratorOpen(false);
        setGenerationPrompt('');
        setGenerationError('');
    };

    const handleSelectClarificationOption = async (option) => {
        setIsGenerating(true);
        setGenerationError('');

        try {
            // force=true skips the broadness check so we never loop back to clarification
            const newDesign = await generateSystemDesign(option, true);
            if (newDesign && newDesign.architecture && newDesign.architecture.length > 0) {
                newDesign.id = newDesign.id + '-' + Math.random().toString(36).substr(2, 5);
                setCustomList(prev => [...prev, newDesign]);
                setIsGeneratorOpen(false);
                setGenerationPrompt('');
                setClarificationData(null);
                setSelectedDesign(newDesign);
            } else {
                setGenerationError(newDesign.description || 'Failed to generate a valid architecture. Please try again.');
            }
        } catch (error) {
            console.error("Generation error:", error);
            setGenerationError('Failed to connect to the AI service. Please try again later.');
        } finally {
            setIsGenerating(false);
        }
    };


    const handleGenerate = async () => {
        if (!generationPrompt.trim()) return;
        setIsGenerating(true);
        setGenerationError('');

        try {
            const newDesign = await generateSystemDesign(generationPrompt);
            if (newDesign && newDesign.status === 'clarification_needed') {
                setClarificationData({
                    message: newDesign.message,
                    options: newDesign.options
                });
            } else if (newDesign && newDesign.architecture && newDesign.architecture.length > 0) {
                // To avoid duplicate IDs if server returned identical keys
                newDesign.id = newDesign.id + '-' + Math.random().toString(36).substr(2, 5);
                setCustomList(prev => [...prev, newDesign]);
                setIsGeneratorOpen(false);
                setGenerationPrompt('');
                setSelectedDesign(newDesign);
            } else {
                setGenerationError(newDesign.description || 'Failed to generate a valid architecture. Please try again.');
            }
        } catch (error) {
            console.error("Generation error:", error);
            setGenerationError('Failed to connect to the AI service. Please try again later.');
        } finally {
            setIsGenerating(false);
        }
    };

    if (selectedDesign) {
        return (
            <SystemDesignViewer
                design={selectedDesign}
                onBack={() => setSelectedDesign(null)}
            />
        );
    }

    return (
        <Box sx={{ mt: { xs: 2, md: 4 }, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Box sx={{ alignSelf: 'flex-start', mb: { xs: 2, md: 3 } }}>
                <Button onClick={onBack} variant="outlined" size="small" sx={{ borderRadius: '12px' }}>
                    ← Back to Pathways
                </Button>
            </Box>

            <Box sx={{ textAlign: 'center', mb: { xs: 3, md: 5 } }}>
                <ArchitectureIcon sx={{ fontSize: { xs: 40, md: 60 }, color: '#FFC50F', opacity: 0.9, mb: 1 }} />
                <Typography variant="h3" sx={{ fontWeight: 800, mb: { xs: 1, md: 2 } }} className="text-black">
                    System Design Studio
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ maxWidth: '700px', mx: 'auto', lineHeight: 1.6, fontSize: { xs: '0.95rem', sm: '1.1rem' } }}>
                    Explore, dissect, and build scalable architectures. Dive deep into HLD and LLD.
                </Typography>
            </Box>

            {/* ── What Is System Design? intro ── */}
            <Box sx={{ maxWidth: '900px', mx: 'auto', mb: 6, width: '100%' }}>
                <Paper
                    elevation={0}
                    sx={{
                        p: 4,
                        borderRadius: '20px',
                        bgcolor: darkMode ? 'rgba(255,197,15,0.05)' : 'rgba(255,197,15,0.08)',
                        border: '1px solid',
                        borderColor: darkMode ? 'rgba(255,197,15,0.2)' : 'rgba(255,197,15,0.3)',
                    }}
                >
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5, color: '#D49F00' }}>
                        🏗️ What is System Design?
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8, mb: 2.5 }}>
                        System Design is the process of defining the architecture, components, modules, interfaces, and data flow for a system that satisfies specified requirements. In interviews and in practice, you are expected to reason about <strong>how to build something that scales</strong> — handling millions of users, petabytes of data, and high availability requirements.
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8, mb: 3 }}>
                        A great system design interview answer covers: <em>clarifying requirements</em>, choosing the right <em>database</em>, designing <em>APIs</em>, handling <em>failures</em>, and explaining <em>trade-offs</em>. The diagrams below help you visualise each layer from high-level service maps (HLD) down to detailed data models and API flows (LLD).
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                        {[
                            { label: '⚡ Scalability', tip: 'Design for growth — horizontal vs vertical scaling, sharding, replication.' },
                            { label: '🗂️ HLD vs LLD', tip: 'HLD = bird\'s eye service topology. LLD = schema, APIs, and component internals.' },
                            { label: '⚖️ Trade-offs', tip: 'CAP theorem, consistency vs availability, SQL vs NoSQL, latency vs throughput.' },
                        ].map(item => (
                            <Tooltip key={item.label} title={item.tip} arrow>
                                <Chip
                                    label={item.label}
                                    sx={{
                                        bgcolor: darkMode ? 'rgba(255,197,15,0.12)' : 'rgba(255,197,15,0.15)',
                                        color: '#D49F00',
                                        fontWeight: 600,
                                        cursor: 'help',
                                        '&:hover': { bgcolor: 'rgba(255,197,15,0.25)' }
                                    }}
                                />
                            </Tooltip>
                        ))}
                    </Box>
                </Paper>
            </Box>

            {/* ── Tab switcher: Library vs Community Marketplace ── */}
            <Box sx={{ maxWidth: '1200px', mx: 'auto', mb: 3, width: '100%', display: 'flex', justifyContent: 'center' }}>
                <ToggleButtonGroup
                    value={activeTab}
                    exclusive
                    onChange={(e, v) => v && setActiveTab(v)}
                    sx={{
                        bgcolor: darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
                        borderRadius: '14px', p: 0.5, flexWrap: 'wrap',
                        '& .MuiToggleButton-root': {
                            border: 'none', borderRadius: '10px !important', px: { xs: 2, sm: 3 }, py: 1, textTransform: 'none', fontWeight: 700,
                            color: 'text.secondary',
                            '&.Mui-selected': { bgcolor: '#FFC50F', color: '#1a1025', '&:hover': { bgcolor: '#E6B00E' } }
                        }
                    }}
                >
                    <ToggleButton value="library"><ArchitectureIcon sx={{ fontSize: 18, mr: 1 }} /> Library</ToggleButton>
                    <ToggleButton value="community"><PublicIcon sx={{ fontSize: 18, mr: 1 }} /> Community</ToggleButton>
                </ToggleButtonGroup>
            </Box>

            {activeTab === 'library' && (
            <>
            <Box sx={{ maxWidth: '1200px', mx: 'auto', mb: 3, width: '100%' }}>
                <Box sx={{ display: 'flex', gap: { xs: 1.5, sm: 2 }, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                    {/* Search */}
                    <TextField
                        size="small"
                        placeholder="Search designs..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        InputProps={{
                            startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: 'text.secondary', fontSize: 18 }} /></InputAdornment>,
                            endAdornment: searchQuery && (
                                <InputAdornment position="end">
                                    <MuiIconButton size="small" onClick={() => setSearchQuery('')}>
                                        <ClearIcon sx={{ fontSize: 14 }} />
                                    </MuiIconButton>
                                </InputAdornment>
                            )
                        }}
                        sx={{ width: { xs: '100%', sm: 260 }, '& .MuiOutlinedInput-root': { borderRadius: '12px', bgcolor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)', '&.Mui-focused fieldset': { borderColor: '#FFC50F' } } }}
                    />
                    <Box sx={{ display: 'flex', gap: { xs: 1, sm: 2 }, alignItems: 'center', flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' }, justifyContent: { xs: 'space-between', sm: 'flex-end' } }}>
                        {/* Difficulty filter */}
                        <Box sx={{ display: 'flex', gap: 0.8 }}>
                            {['All', 'Medium', 'Hard'].map(d => (
                                <Chip
                                    key={d}
                                    label={d}
                                    size="small"
                                    onClick={() => setDifficultyFilter(d)}
                                    sx={{
                                        cursor: 'pointer', fontWeight: 600,
                                        bgcolor: difficultyFilter === d
                                            ? (d === 'Hard' ? 'rgba(230,57,70,0.2)' : d === 'Medium' ? 'rgba(255,197,15,0.2)' : 'rgba(255,197,15,0.15)')
                                            : 'transparent',
                                        color: difficultyFilter === d
                                            ? (d === 'Hard' ? '#E63946' : '#D49F00')
                                            : 'text.secondary',
                                        border: '1px solid',
                                        borderColor: difficultyFilter === d
                                            ? (d === 'Hard' ? '#E63946' : '#FFC50F')
                                            : (darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'),
                                        transition: 'all 0.2s'
                                    }}
                                />
                            ))}
                        </Box>
                        {/* Generate Button */}
                        <Button
                            variant="contained"
                            size="small"
                            startIcon={<CloudQueueIcon />}
                            onClick={() => setIsGeneratorOpen(true)}
                            sx={{
                                bgcolor: '#63A361', color: '#fff', fontWeight: 700, borderRadius: '12px',
                                px: { xs: 1.5, sm: 3 },
                                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                                boxShadow: '0 4px 14px rgba(99,163,97,0.35)',
                                '&:hover': { bgcolor: '#4e854d' }
                            }}
                        >
                            ✨ AI Generate
                        </Button>
                    </Box>
                </Box>

                {/* Active filters summary */}
                {(searchQuery || difficultyFilter !== 'All') && (
                    <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                            Showing {filteredDesigns.length} of {allDesigns.length} designs
                        </Typography>
                        <Chip label="Clear filters" size="small" onClick={() => { setSearchQuery(''); setDifficultyFilter('All'); }} sx={{ height: 18, fontSize: '0.65rem', cursor: 'pointer' }} />
                    </Box>
                )}
            </Box>

            <Grid container spacing={{ xs: 2, sm: 3, md: 4 }} sx={{ maxWidth: '1200px', mx: 'auto' }}>
                {filteredDesigns.length === 0 ? (
                    <Grid item xs={12}>
                        <Box sx={{ textAlign: 'center', py: 8, opacity: 0.5 }}>
                            <Typography variant="h6" color="text.secondary">No designs match your search.</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Try a different keyword or click "AI Generate" to create one.</Typography>
                        </Box>
                    </Grid>
                ) : null}
                {filteredDesigns.map((design) => (

                    <Grid item xs={12} sm={6} lg={4} key={design.id}>
                        <Card
                            elevation={3}
                            onClick={() => setSelectedDesign(design)}
                            sx={{
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                cursor: 'pointer',
                                backdropFilter: 'blur(10px)',
                                bgcolor: darkMode ? 'rgba(30,20,50,0.6)' : 'rgba(255,255,255,0.8)',
                                border: '1px solid',
                                borderColor: darkMode ? 'rgba(255,197,15,0.1)' : 'rgba(255,197,15,0.3)',
                                borderRadius: '20px',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    transform: 'translateY(-6px)',
                                    '@media (hover: none)': { transform: 'none' },
                                    boxShadow: darkMode
                                        ? '0 12px 24px rgba(255,197,15,0.15)'
                                        : '0 12px 24px rgba(255,197,15,0.2)',
                                    borderColor: '#FFC50F',
                                }
                            }}
                        >
                            <CardContent sx={{ p: { xs: 2.5, sm: 3.5, md: 4 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <Box sx={{
                                    bgcolor: darkMode ? 'rgba(255,197,15,0.1)' : 'rgba(255,197,15,0.1)',
                                    p: 2,
                                    borderRadius: '16px',
                                    display: 'inline-flex',
                                    mb: 3,
                                    alignSelf: 'flex-start'
                                }}>
                                    {getIconForDesign(design.id)}
                                </Box>

                                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }} className="text-black">
                                    {design.title}
                                </Typography>

                                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                    <Chip
                                        label={design.difficulty}
                                        size="small"
                                        sx={{
                                            bgcolor: design.difficulty === 'Hard' ? 'rgba(230,57,70,0.15)' : 'rgba(255,197,15,0.15)',
                                            color: design.difficulty === 'Hard' ? '#E63946' : '#FFC50F',
                                            fontWeight: 600
                                        }}
                                    />
                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                                        {design.architecture.length} Modules
                                    </Typography>
                                </Box>

                                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, flex: 1, lineHeight: 1.6 }}>
                                    {design.description}
                                </Typography>

                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {design.tags.slice(0, 3).map(tag => (
                                        <Chip key={tag} label={tag} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: '20px' }} />
                                    ))}
                                    {design.tags.length > 3 && (
                                        <Chip label={`+${design.tags.length - 3}`} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: '20px' }} />
                                    )}
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* ── User-Generated Custom Designs ── */}
            {customList.length > 0 && (
                <Box sx={{ maxWidth: '1200px', mx: 'auto', mt: 6, width: '100%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                        <CloudQueueIcon sx={{ color: '#63A361' }} />
                        <Typography variant="h5" sx={{ fontWeight: 700 }} className="text-black">
                            Your Generated Designs
                        </Typography>
                        <Chip label={`${customList.length}`} size="small" sx={{ bgcolor: 'rgba(99,163,97,0.15)', color: '#63A361', fontWeight: 700 }} />
                    </Box>
                    <Grid container spacing={4}>
                        {customList.map((design) => (
                            <Grid item xs={12} md={6} lg={4} key={design.id}>
                                <Card
                                    elevation={3}
                                    onClick={() => setSelectedDesign(design)}
                                    sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        cursor: 'pointer',
                                        bgcolor: darkMode ? 'rgba(30,40,30,0.6)' : 'rgba(240,255,240,0.9)',
                                        border: '1px solid',
                                        borderColor: darkMode ? 'rgba(99,163,97,0.25)' : 'rgba(99,163,97,0.4)',
                                        borderRadius: '20px',
                                        transition: 'all 0.3s ease',
                                        '&:hover': {
                                            transform: 'translateY(-8px)',
                                            boxShadow: '0 12px 24px rgba(99,163,97,0.2)',
                                            borderColor: '#63A361',
                                        }
                                    }}
                                >
                                    <CardContent sx={{ p: 4, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                        <Box sx={{ bgcolor: 'rgba(99,163,97,0.12)', p: 2, borderRadius: '16px', display: 'inline-flex', mb: 3, alignSelf: 'flex-start' }}>
                                            <CloudQueueIcon sx={{ fontSize: 36, color: '#63A361' }} />
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                            <Typography variant="h5" sx={{ fontWeight: 700 }} className="text-black">
                                                {design.title}
                                            </Typography>
                                            <Chip label="AI" size="small" sx={{ bgcolor: 'rgba(99,163,97,0.15)', color: '#63A361', fontWeight: 700, height: 20, fontSize: '0.65rem' }} />
                                        </Box>
                                        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                            <Chip label={design.difficulty} size="small" sx={{ bgcolor: design.difficulty === 'Hard' ? 'rgba(230,57,70,0.15)' : 'rgba(255,197,15,0.15)', color: design.difficulty === 'Hard' ? '#E63946' : '#FFC50F', fontWeight: 600 }} />
                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>{design.architecture.length} Modules</Typography>
                                        </Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, flex: 1, lineHeight: 1.6 }}>
                                            {design.description}
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                                            {(design.tags || []).slice(0, 3).map(tag => (
                                                <Chip key={tag} label={tag} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: '20px' }} />
                                            ))}
                                        </Box>
                                        {/* Publish to community */}
                                        <Button
                                            size="small"
                                            fullWidth
                                            startIcon={publishedIds.has(design.id) ? <CheckCircleIcon /> : <PublicIcon />}
                                            disabled={publishedIds.has(design.id) || publishingId === design.id}
                                            onClick={(e) => handlePublish(e, design)}
                                            sx={{
                                                mt: 'auto', textTransform: 'none', borderRadius: '10px', fontWeight: 700,
                                                color: publishedIds.has(design.id) ? '#63A361' : '#D49F00',
                                                border: '1px solid', borderColor: publishedIds.has(design.id) ? 'rgba(99,163,97,0.4)' : 'rgba(255,197,15,0.4)',
                                                '&:hover': { bgcolor: 'rgba(255,197,15,0.08)' }
                                            }}
                                        >
                                            {publishingId === design.id ? <CircularProgress size={16} /> : publishedIds.has(design.id) ? 'Published to Community' : 'Publish to Community'}
                                        </Button>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            )}
            </>
            )}

            {/* ── Community Marketplace ── */}
            {activeTab === 'community' && (
                <Box sx={{ maxWidth: '1200px', mx: 'auto', width: '100%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 1.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <PublicIcon sx={{ color: '#FFC50F' }} />
                            <Typography variant="h5" sx={{ fontWeight: 700 }} className="text-black">Community Marketplace</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            {['recent', 'popular'].map(s => (
                                <Chip key={s} label={s === 'recent' ? '🕒 Recent' : '🔥 Popular'} onClick={() => setCommunitySort(s)}
                                    sx={{
                                        cursor: 'pointer', fontWeight: 600, textTransform: 'capitalize',
                                        bgcolor: communitySort === s ? 'rgba(255,197,15,0.2)' : 'transparent',
                                        color: communitySort === s ? '#D49F00' : 'text.secondary',
                                        border: '1px solid', borderColor: communitySort === s ? '#FFC50F' : (darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)')
                                    }} />
                            ))}
                        </Box>
                    </Box>

                    {communityError && <Typography color="error" variant="body2" sx={{ mb: 2 }}>{communityError}</Typography>}

                    {communityLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress sx={{ color: '#FFC50F' }} /></Box>
                    ) : communityDesigns.length === 0 ? (
                        <Box sx={{ textAlign: 'center', py: 8, opacity: 0.6 }}>
                            <PublicIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                            <Typography variant="h6" color="text.secondary">No community designs yet.</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Generate a design in the Library tab and publish it to be the first!</Typography>
                        </Box>
                    ) : (
                        <Grid container spacing={{ xs: 2, sm: 3, md: 4 }}>
                            {communityDesigns.map((d) => (
                                <Grid item xs={12} sm={6} lg={4} key={d.design_id}>
                                    <Card elevation={3}
                                        onClick={() => handleOpenCommunityDesign(d.design_id)}
                                        sx={{
                                            height: '100%', display: 'flex', flexDirection: 'column', cursor: 'pointer',
                                            bgcolor: darkMode ? 'rgba(30,20,50,0.6)' : 'rgba(255,255,255,0.85)',
                                            border: '1px solid', borderColor: darkMode ? 'rgba(255,197,15,0.12)' : 'rgba(255,197,15,0.3)',
                                            borderRadius: '20px', transition: 'all 0.3s ease', position: 'relative',
                                            '&:hover': { transform: 'translateY(-6px)', '@media (hover: none)': { transform: 'none' }, borderColor: '#FFC50F' }
                                        }}>
                                        {openingId === d.design_id && (
                                            <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.4)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
                                                <CircularProgress sx={{ color: '#FFC50F' }} size={32} />
                                            </Box>
                                        )}
                                        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }} className="text-black">{d.title}</Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                                                <PersonIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
                                                <Typography variant="caption" color="text.secondary">{d.author_name}</Typography>
                                                <Chip label={d.difficulty} size="small" sx={{ ml: 'auto', height: 20, fontSize: '0.65rem', bgcolor: d.difficulty === 'Hard' ? 'rgba(230,57,70,0.15)' : 'rgba(255,197,15,0.15)', color: d.difficulty === 'Hard' ? '#E63946' : '#D49F00', fontWeight: 600 }} />
                                            </Box>
                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flex: 1, lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                {d.description}
                                            </Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 'auto' }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, cursor: 'pointer' }} onClick={(e) => handleLike(e, d.design_id)}>
                                                        <FavoriteIcon sx={{ fontSize: 16, color: '#E63946' }} />
                                                        <Typography variant="caption" sx={{ fontWeight: 600 }}>{d.likes}</Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                                                        <VisibilityIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                                        <Typography variant="caption" color="text.secondary">{d.views}</Typography>
                                                    </Box>
                                                </Box>
                                                <Typography variant="caption" color="text.secondary">{d.module_count} modules</Typography>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    )}
                </Box>
            )}

            <Dialog
                open={isGeneratorOpen}
                onClose={() => !isGenerating && handleCloseGenerator()}
                PaperProps={{
                    sx: {
                        bgcolor: darkMode ? '#1e1432' : '#ffffff',
                        backgroundImage: 'none',
                        borderRadius: '16px',
                        border: '1px solid',
                        borderColor: darkMode ? 'rgba(99,163,97,0.4)' : 'transparent',
                        minWidth: { xs: '90vw', sm: '500px' }
                    }
                }}
            >
                <DialogTitle sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CloudQueueIcon sx={{ color: '#63A361' }} /> Generate Architecture
                </DialogTitle>
                <DialogContent>
                    {isGenerating ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 5, gap: 2 }}>
                            <CircularProgress sx={{ color: '#63A361' }} size={50} />
                            <Typography variant="body1" sx={{ fontWeight: 600, color: '#63A361' }}>
                                {clarificationData ? 'Generating specific design...' : 'Analyzing topic...'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center', maxWidth: 320 }}>
                                {clarificationData 
                                    ? 'The AI is designing HLD, LLD, and component explanations for your selected system.' 
                                    : 'The AI is designing your HLD, LLD, and component explanations. This usually takes 10–20 seconds.'}
                            </Typography>
                        </Box>
                    ) : clarificationData ? (
                        <Box sx={{ py: 1 }}>
                            <Typography variant="body1" sx={{ fontWeight: 600, mb: 2, color: darkMode ? '#fff' : '#000' }}>
                                {clarificationData.message}
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, my: 2 }}>
                                {clarificationData.options.map((option, idx) => (
                                    <Button
                                        key={idx}
                                        variant="outlined"
                                        onClick={() => handleSelectClarificationOption(option)}
                                        sx={{
                                            justifyContent: 'flex-start',
                                            textAlign: 'left',
                                            py: 1.5,
                                            px: 2,
                                            borderRadius: '12px',
                                            borderColor: darkMode ? 'rgba(255,197,15,0.3)' : 'rgba(0,0,0,0.15)',
                                            color: darkMode ? '#FFC50F' : '#D49F00',
                                            textTransform: 'none',
                                            fontWeight: 600,
                                            '&:hover': {
                                                borderColor: '#FFC50F',
                                                bgcolor: darkMode ? 'rgba(255,197,15,0.05)' : 'rgba(255,197,15,0.08)'
                                            }
                                        }}
                                    >
                                        ✨ {option}
                                    </Button>
                                ))}
                            </Box>
                            {generationError && (
                                <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                                    {generationError}
                                </Typography>
                            )}
                        </Box>
                    ) : (
                        <>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Describe a system or platform to design. The AI will generate a full HLD, LLD, and interactive diagrams.
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                                {['Design Twitter', 'Ride-sharing like Uber', 'Distributed Cache System', 'Food Delivery App'].map(ex => (
                                    <Chip
                                        key={ex}
                                        label={ex}
                                        size="small"
                                        onClick={() => setGenerationPrompt(ex)}
                                        sx={{ cursor: 'pointer', bgcolor: 'rgba(99,163,97,0.1)', color: '#63A361', '&:hover': { bgcolor: 'rgba(99,163,97,0.2)' } }}
                                    />
                                ))}
                            </Box>
                            <TextField
                                autoFocus
                                fullWidth
                                multiline
                                rows={3}
                                variant="outlined"
                                placeholder="e.g. A scalable Instagram feed service..."
                                value={generationPrompt}
                                onChange={(e) => setGenerationPrompt(e.target.value)}
                                disabled={isGenerating}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        bgcolor: darkMode ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.02)',
                                        '& fieldset': { borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' },
                                        '&:hover fieldset': { borderColor: '#63A361' },
                                        '&.Mui-focused fieldset': { borderColor: '#63A361' }
                                    }
                                }}
                            />
                            {generationError && (
                                <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                                    {generationError}
                                </Typography>
                            )}
                        </>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 3, pt: 0 }}>
                    <Button
                        onClick={handleCloseGenerator}
                        disabled={isGenerating}
                        sx={{ color: 'text.secondary' }}
                    >
                        {clarificationData ? 'Back' : 'Cancel'}
                    </Button>
                    {!clarificationData && (
                        <Button
                            variant="contained"
                            onClick={handleGenerate}
                            disabled={!generationPrompt.trim() || isGenerating}
                            sx={{
                                bgcolor: '#63A361',
                                color: '#fff',
                                '&:hover': { bgcolor: '#4e854d' },
                                fontWeight: 600,
                                borderRadius: '8px',
                                minWidth: '120px'
                            }}
                        >
                            {isGenerating ? <CircularProgress size={24} color="inherit" /> : 'Generate'}
                        </Button>
                    )}
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default SystemDesignFlow;
