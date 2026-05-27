import React, { useEffect, useState, useRef } from 'react';
import mermaid from 'mermaid';
import { Box, CircularProgress, Typography, IconButton, Tooltip } from '@mui/material';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import FitScreenIcon from '@mui/icons-material/FitScreen';

const Mermaid = ({ chart, darkMode, onNodeClick }) => {
    const [svg, setSvg] = useState('');
    const [error, setError] = useState(false);
    const [scale, setScale] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });

    const containerRef = useRef(null);
    const uniqueId = useRef(`mermaid-svg-${Math.random().toString(36).substr(2, 9)}`);

    // Drag tracking — all via refs so never stale in event handlers
    const mouseDownPos = useRef({ x: 0, y: 0 });
    const dragStartPan = useRef({ x: 0, y: 0 });
    const isDragging = useRef(false);
    const dragActive = useRef(false);

    useEffect(() => {
        let isMounted = true;

        const renderChart = async () => {
            try {
                mermaid.initialize({
                    startOnLoad: false,
                    theme: darkMode ? 'dark' : 'default',
                    securityLevel: 'loose',
                    fontFamily: 'inherit',
                    themeVariables: darkMode ? {
                        primaryColor: '#281946',
                        primaryTextColor: '#e8e0f0',
                        primaryBorderColor: '#7850c8',
                        lineColor: '#ffd24d',
                        secondaryColor: '#4d8a4b',
                        tertiaryColor: '#1a1025'
                    } : {
                        primaryColor: '#f0f5ff',
                        primaryTextColor: '#5B532C',
                        primaryBorderColor: '#63A361',
                        lineColor: '#FFC50F',
                        secondaryColor: '#FFD24D',
                        tertiaryColor: '#FFFFFF'
                    }
                });

                const { svg: renderedSvg } = await mermaid.render(uniqueId.current, chart);

                if (isMounted) {
                    setSvg(renderedSvg);
                    setError(false);
                    setScale(1);
                    setPan({ x: 0, y: 0 });
                }
            } catch (e) {
                console.error('Mermaid Render Error:', e);
                if (isMounted) setError(true);
            }
        };

        renderChart();
        return () => { isMounted = false; };
    }, [chart, darkMode]);

    // ─── Pan / Drag handlers ───────────────────────────────────────────────
    const handleMouseDown = (e) => {
        if (e.button !== 0) return;
        dragActive.current = true;
        isDragging.current = false;
        mouseDownPos.current = { x: e.clientX, y: e.clientY };
        dragStartPan.current = { x: pan.x, y: pan.y };
        e.currentTarget.style.cursor = 'grabbing';
        e.preventDefault(); // stop text selection during drag
    };

    const handleMouseMove = (e) => {
        if (!dragActive.current) return;
        const dx = e.clientX - mouseDownPos.current.x;
        const dy = e.clientY - mouseDownPos.current.y;
        // Only start dragging if cursor moved more than 5px
        if (!isDragging.current && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
            isDragging.current = true;
        }
        if (isDragging.current) {
            setPan({ x: dragStartPan.current.x + dx, y: dragStartPan.current.y + dy });
        }
    };

    const handleMouseUp = (e) => {
        dragActive.current = false;
        e.currentTarget.style.cursor = onNodeClick ? 'grab' : 'default';
    };

    const handleMouseLeave = (e) => {
        if (dragActive.current) {
            dragActive.current = false;
            isDragging.current = false;
            e.currentTarget.style.cursor = onNodeClick ? 'grab' : 'default';
        }
    };

    // ─── Click handler — fires RIGHT on the viewport div ──────────────────
    const handleClick = (e) => {
        // If the mouse moved significantly this was a drag, not a click
        if (isDragging.current) {
            isDragging.current = false;
            return;
        }
        if (!onNodeClick) return;

        // Find the closest .node group walking up from the click target
        const nodeGroup = e.target.closest('.node');
        if (!nodeGroup) return;

        const elementId = nodeGroup.getAttribute('id') || '';
        const labelEl = nodeGroup.querySelector('.label');
        const labelText = labelEl ? labelEl.textContent.trim() : '';

        let resolvedId = null;

        if (elementId) {
            // Mermaid prefixes IDs: "flowchart-LB-0" → "LB", "er-USER-0" → "USER"
            if (elementId.includes('-')) {
                const parts = elementId.split('-');
                // Skip the prefix word (flowchart / er / sequence…), take next part
                resolvedId = parts[1] || elementId;
            } else {
                resolvedId = elementId;
            }
        } else if (labelText) {
            resolvedId = labelText;
        }

        if (resolvedId) {
            onNodeClick(resolvedId);
        }
    };

    // ─── Wheel zoom ───────────────────────────────────────────────────────
    const handleWheel = (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        setScale(prev => Math.min(Math.max(prev + delta, 0.3), 3));
    };

    const zoomIn = () => setScale(prev => Math.min(prev + 0.15, 3));
    const zoomOut = () => setScale(prev => Math.max(prev - 0.15, 0.3));
    const resetView = () => { setScale(1); setPan({ x: 0, y: 0 }); };

    // ─── Render states ────────────────────────────────────────────────────
    if (error) {
        return (
            <Box sx={{ p: 3, bgcolor: 'rgba(200,50,50,0.1)', color: 'error.main', borderRadius: 2, border: '1px solid rgba(200,50,50,0.3)' }}>
                <Typography variant="body2">⚠️ Failed to render diagram. The Mermaid syntax may be invalid.</Typography>
            </Box>
        );
    }

    if (!svg) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 4, gap: 2 }}>
                <CircularProgress color="primary" />
                <Typography variant="body2" color="text.secondary">Rendering diagram...</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ position: 'relative', width: '100%' }}>
            {/* Zoom Controls */}
            <Box sx={{
                position: 'absolute', top: 8, right: 8, zIndex: 10,
                display: 'flex', flexDirection: 'column', gap: 0.5,
                bgcolor: darkMode ? 'rgba(30,20,50,0.9)' : 'rgba(255,255,255,0.95)',
                borderRadius: '12px', p: 0.5,
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                border: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
            }}>
                <Tooltip title="Zoom In" placement="left">
                    <IconButton size="small" onClick={zoomIn} sx={{ color: darkMode ? '#FFC50F' : '#5B532C' }}>
                        <ZoomInIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Reset View" placement="left">
                    <IconButton size="small" onClick={resetView} sx={{ color: darkMode ? '#FFC50F' : '#5B532C' }}>
                        <FitScreenIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Zoom Out" placement="left">
                    <IconButton size="small" onClick={zoomOut} sx={{ color: darkMode ? '#FFC50F' : '#5B532C' }}>
                        <ZoomOutIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Box>

            {/* Zoom % indicator */}
            <Box sx={{
                position: 'absolute', bottom: 8, right: 8, zIndex: 10,
                bgcolor: darkMode ? 'rgba(30,20,50,0.8)' : 'rgba(255,255,255,0.85)',
                borderRadius: '8px', px: 1, py: 0.3,
                fontSize: '0.7rem', color: 'text.secondary', fontFamily: 'monospace',
                border: '1px solid', borderColor: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
            }}>
                {Math.round(scale * 100)}%
            </Box>

            {/* Viewport — handles ALL mouse events including click */}
            <Box
                onClick={handleClick}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseLeave}
                onWheel={handleWheel}
                sx={{
                    overflow: 'hidden',
                    borderRadius: 2,
                    cursor: onNodeClick ? 'grab' : 'default',
                    minHeight: '380px',
                    position: 'relative',
                    userSelect: 'none',
                }}
            >
                <Box
                    ref={containerRef}
                    dangerouslySetInnerHTML={{ __html: svg }}
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        p: 2,
                        transformOrigin: 'top center',
                        transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
                        '& svg': { maxWidth: '100%', height: 'auto' },
                        '& .node': {
                            cursor: onNodeClick ? 'pointer !important' : 'default',
                        },
                        '& .node rect, & .node circle, & .node ellipse, & .node polygon, & .node path': {
                            transition: 'all 0.18s ease',
                        },
                        '& .node:hover rect, & .node:hover circle, & .node:hover ellipse, & .node:hover polygon': {
                            filter: onNodeClick
                                ? 'drop-shadow(0 0 8px rgba(255, 197, 15, 0.75)) brightness(1.1)'
                                : 'none',
                            stroke: onNodeClick ? '#FFC50F' : 'inherit',
                            strokeWidth: onNodeClick ? '2.5px' : '1px',
                        },
                    }}
                />
            </Box>

            {onNodeClick && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, textAlign: 'center', fontStyle: 'italic' }}>
                    🖱️ Scroll to zoom · Drag to pan · Click a component for details
                </Typography>
            )}
        </Box>
    );
};

export default Mermaid;
