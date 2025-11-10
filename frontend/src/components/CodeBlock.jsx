import React from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Box, IconButton, Tooltip } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

const CodeBlock = ({ code, language = 'python' }) => {
  const [copied, setCopied] = React.useState(false);

  // Map our language identifiers to Prism supported languages
  const languageMap = {
    'python': 'python',
    'cpp': 'cpp',
    'c': 'c',
    'java': 'java',
    'javascript': 'javascript',
    'typescript': 'typescript',
    'go': 'go',
    'rust': 'rust'
  };

  const prismLanguage = languageMap[language] || 'python';

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Box sx={{ position: 'relative' }}>
      <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 1 }}>
        <Tooltip title={copied ? 'Copied!' : 'Copy code'}>
          <IconButton
            onClick={handleCopy}
            size="small"
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.1)',
              '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.2)' },
            }}
          >
            <ContentCopyIcon fontSize="small" sx={{ color: 'white' }} />
          </IconButton>
        </Tooltip>
      </Box>
      <SyntaxHighlighter
        language={prismLanguage}
        style={vscDarkPlus}
        customStyle={{
          borderRadius: '8px',
          padding: '16px',
          fontSize: '14px',
        }}
        showLineNumbers
      >
        {code}
      </SyntaxHighlighter>
    </Box>
  );
};

export default CodeBlock;
