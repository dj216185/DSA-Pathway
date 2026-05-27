import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, IconButton, Select, MenuItem, Button, Tooltip } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs/components/prism-core';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/themes/prism-tomorrow.css'; // Dark theme

const CodePlayground = ({ isOpen, onClose, questionId }) => {
    const [code, setCode] = useState('');
    const [language, setLanguage] = useState('python');
    const [copied, setCopied] = useState(false);

    // Load saved code when opening
    useEffect(() => {
        if (isOpen && questionId) {
            const saved = localStorage.getItem(`dsa-playground-${questionId}`);
            if (saved) {
                try {
                    const data = JSON.parse(saved);
                    setCode(data.code || '');
                    setLanguage(data.language || 'python');
                } catch (e) { }
            }
        }
    }, [isOpen, questionId]);

    // Save code on change
    const handleCodeChange = (newCode) => {
        setCode(newCode);
        if (questionId) {
            localStorage.setItem(`dsa-playground-${questionId}`, JSON.stringify({ code: newCode, language }));
        }
    };

    const handleLanguageChange = (e) => {
        setLanguage(e.target.value);
        if (questionId) {
            localStorage.setItem(`dsa-playground-${questionId}`, JSON.stringify({ code, language: e.target.value }));
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!isOpen) return null;

    return (
        <Paper
            elevation={6}
            sx={{
                position: 'fixed',
                bottom: 0,
                right: 20,
                width: { xs: '95%', sm: '600px' },
                height: '50vh',
                zIndex: 1300,
                display: 'flex',
                flexDirection: 'column',
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
                overflow: 'hidden',
                boxShadow: '0 -4px 20px rgba(0,0,0,0.2)',
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    p: 1.5,
                    bgcolor: '#1e1e1e',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid #333'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>Scratchpad</Typography>
                    <Select
                        value={language}
                        onChange={handleLanguageChange}
                        variant="standard"
                        disableUnderline
                        sx={{
                            color: '#bbb',
                            fontSize: '0.85rem',
                            '.MuiSelect-icon': { color: '#bbb' }
                        }}
                    >
                        <MenuItem value="python">Python</MenuItem>
                        <MenuItem value="javascript">JavaScript</MenuItem>
                        <MenuItem value="java">Java</MenuItem>
                        <MenuItem value="cpp">C++</MenuItem>
                    </Select>
                </Box>
                <Box>
                    <Tooltip title={copied ? "Copied!" : "Copy Code"}>
                        <IconButton size="small" onClick={handleCopy} sx={{ color: '#bbb', mr: 1 }}>
                            <ContentCopyIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <IconButton size="small" onClick={onClose} sx={{ color: '#fff' }}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </Box>
            </Box>

            {/* Editor */}
            <Box sx={{ flexGrow: 1, bgcolor: '#2d2d2d', overflow: 'auto', position: 'relative' }}>
                <Editor
                    value={code}
                    onValueChange={handleCodeChange}
                    highlight={code => highlight(code, languages[language === 'cpp' ? 'clike' : language] || languages.clike)}
                    padding={16}
                    style={{
                        fontFamily: '"Fira Code", "Fira Mono", monospace',
                        fontSize: 14,
                        minHeight: '100%',
                        backgroundColor: '#2d2d2d',
                        color: '#ccc',
                    }}
                    textareaClassName="focus:outline-none"
                />
                {!code && (
                    <Typography
                        sx={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            color: 'rgba(255,255,255,0.1)',
                            pointerEvents: 'none'
                        }}
                    >
                        Start typing...
                    </Typography>
                )}
            </Box>
        </Paper>
    );
};

export default CodePlayground;
