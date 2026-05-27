import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SendIcon from '@mui/icons-material/Send';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import TerminalIcon from '@mui/icons-material/Terminal';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs/components/prism-core';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-go';
import 'prismjs/themes/prism-tomorrow.css';
import { submitIntuition, runCode } from '../api';

const IntuitionInput = ({ question, onBack, onSubmit }) => {
  const [intuition, setIntuition] = useState('');

  const getInitialCode = (lang) => {
    switch (lang?.toLowerCase()) {
      case 'cpp':
      case 'c++':
        return '#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n\nusing namespace std;\n\nvoid solve() {\n    // Write your solution here\n    cout << "Hello from C++!" << endl;\n}\n\nint main() {\n    solve();\n    return 0;\n}';
      case 'java':
        return 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Write your solution here\n        System.out.println("Hello from Java!");\n    }\n}';
      case 'javascript':
        return '// Write your solution here\nfunction solve() {\n    console.log("Hello from JavaScript!");\n}\n\nsolve();';
      case 'go':
        return 'package main\n\nimport "fmt"\n\nfunc main() {\n    // Write your solution here\n    fmt.Println("Hello from Go!")\n}';
      case 'python':
      default:
        return '# Write your solution approach here\n\ndef solve():\n    # Your code\n    print("Hello from Python!")\n\nif __name__ == "__main__":\n    solve()';
    }
  };

  const lang = question.preferredLanguage || 'python';
  const [code, setCode] = useState(getInitialCode(lang));
  const [output, setOutput] = useState(null);

  React.useEffect(() => {
    setCode(getInitialCode(lang));
    setOutput(null);
  }, [lang]);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  const handleRunCode = async () => {
    if (!code.trim()) return;
    setRunning(true);
    setOutput(null);
    try {
      const res = await runCode(code, lang);
      setOutput(res);
    } catch (err) {
      setOutput({ error: 'Failed to run code' });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!intuition.trim()) {
      setError('Please share your thinking process');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const session = await submitIntuition(question, intuition, code);
      onSubmit(session);
    } catch (err) {
      setError('Failed to analyze your intuition. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card elevation={3}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
          Share Your Intuition
        </Typography>

        <Typography variant="body1" paragraph color="text.secondary">
          Take a moment to think about this problem. How would you approach it?
          Don't worry about getting it perfect - this is a learning process!
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          multiline
          rows={8}
          label="Your Thought Process"
          placeholder="Describe your approach... What data structures would you use? What's your strategy? What edge cases do you see?"
          value={intuition}
          onChange={(e) => setIntuition(e.target.value)}
          onKeyDown={(e) => {
            if (e.ctrlKey && e.key === 'Enter') {
              e.preventDefault();
              handleSubmit();
            }
          }}
          disabled={loading}
          sx={{ mb: 3 }}
        />

        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 3 }}>
          Example: "I think I could use a hash map to store the values I've seen, then iterate through
          the array once to check if the complement exists..."
        </Typography>

        <Box sx={{ mb: 4, border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
          <Box sx={{ bgcolor: 'rgba(0,0,0,0.2)', p: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TerminalIcon fontSize="small" /> {lang.toUpperCase()} Sandbox
            </Typography>
            <Button
              size="small"
              startIcon={running ? <CircularProgress size={14} /> : <PlayArrowIcon />}
              onClick={handleRunCode}
              disabled={running || loading}
              variant="contained"
              color="success"
              sx={{ py: 0.5 }}
            >
              Run Code
            </Button>
          </Box>
          <Box sx={{ bgcolor: '#1e1e1e', fontFamily: 'monospace', fontSize: 14 }}>
            <Editor
              value={code}
              onValueChange={setCode}
              highlight={code => {
                let grammer = languages.python;
                if (['cpp', 'c++', 'c'].includes(lang.toLowerCase())) grammer = languages.cpp;
                else if (lang.toLowerCase() === 'java') grammer = languages.java;
                else if (lang.toLowerCase() === 'javascript') grammer = languages.javascript;
                else if (lang.toLowerCase() === 'go') grammer = languages.go;
                return highlight(code, grammer || languages.python);
              }}
              padding={15}
              style={{
                fontFamily: '"Fira code", "Fira Mono", monospace',
                fontSize: 14,
                minHeight: '150px',
              }}
              textareaClassName="focus:outline-none"
            />
          </Box>
          {output && (
            <Box sx={{ bgcolor: '#2d2d2d', p: 2, borderTop: '1px solid #444' }}>
              <Typography variant="caption" sx={{ color: '#aaa', display: 'block', mb: 1 }}>OUTPUT:</Typography>
              <pre style={{ margin: 0, color: output.exit_code === 0 ? '#4caf50' : '#f44336', whiteSpace: 'pre-wrap' }}>
                {output.stdout || output.stderr || output.error || 'No output'}
              </pre>
            </Box>
          )}
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={onBack}
            disabled={loading}
          >
            Back
          </Button>

          <Button
            variant="contained"
            endIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
            onClick={handleSubmit}
            disabled={loading}
            size="large"
          >
            {loading ? 'Analyzing...' : 'Submit Intuition'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default IntuitionInput;
