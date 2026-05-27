import React, { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  Grid,
  CircularProgress,
  LinearProgress,
  Alert,
  Divider,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  Tooltip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import FilterListIcon from '@mui/icons-material/FilterList';
import { getUserProgress } from '../api';

const getDifficultyColor = (difficulty) => {
  const lower = difficulty?.toLowerCase();
  if (lower === 'easy') return '#63A361';
  if (lower === 'medium') return '#FFC50F';
  if (lower === 'hard') return '#E63946';
  return '#888';
};

const getDifficultyBg = (difficulty) => {
  const lower = difficulty?.toLowerCase();
  if (lower === 'easy') return 'rgba(99,163,97,0.15)';
  if (lower === 'medium') return 'rgba(255,197,15,0.15)';
  if (lower === 'hard') return 'rgba(230,57,70,0.12)';
  return 'rgba(136,136,136,0.1)';
};

const UserProgress = ({ onClose, onQuestionLoad }) => {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [difficultyFilter, setDifficultyFilter] = useState('all');

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const result = await getUserProgress();
        if (result.success) {
          setProgress(result.progress);
        } else {
          setError('Failed to load progress');
        }
      } catch (err) {
        console.error('Error fetching progress:', err);
        setError('Failed to load progress data');
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, []);

  // Filter history by difficulty
  const filteredQuestions = useMemo(() => {
    if (!progress?.visited_questions) return [];
    const sorted = [...progress.visited_questions].sort(
      (a, b) => (b.visited_at || '').localeCompare(a.visited_at || '')
    );
    if (difficultyFilter === 'all') return sorted;
    return sorted.filter(
      (q) => q.difficulty?.toLowerCase() === difficultyFilter
    );
  }, [progress?.visited_questions, difficultyFilter]);

  const handleQuestionClick = (question) => {
    if (onQuestionLoad) {
      // Reconstruct a question object from the saved data
      const reconstructed = {
        question_id: question.question_id,
        id: question.question_id,
        title: question.title,
        platform: question.platform,
        difficulty: question.difficulty,
        description: question.description || '',
        examples: question.examples || [],
        tags: question.tags || [],
        tips: question.tips || [],
        preferredLanguage: question.language || 'python',
      };
      onQuestionLoad(reconstructed);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  const completionRate = progress?.total_visited
    ? Math.round((progress.total_completed / progress.total_visited) * 100)
    : 0;

  const tagStats = progress?.tag_stats || {};
  const weakTopics = progress?.weak_topics || [];

  return (
    <Box>
      {/* Header Row */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }} className="text-black">
          My Progress
        </Typography>
        <Button variant="outlined" startIcon={<CloseIcon />} onClick={onClose}>
          Close
        </Button>
      </Box>

      {/* Stats Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={6} md={3}>
          <Card elevation={2}>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#63A361' }}>
                {progress?.total_visited || 0}
              </Typography>
              <Typography variant="body2" className="text-black">Questions Visited</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card elevation={2}>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#FFC50F' }}>
                {progress?.total_completed || 0}
              </Typography>
              <Typography variant="body2" className="text-black">Completed</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card elevation={2}>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#E63946' }}>
                {completionRate}%
              </Typography>
              <Typography variant="body2" className="text-black">Completion Rate</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card elevation={2}>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#63A361' }}>
                🔥 {progress?.login_streak || 0}
              </Typography>
              <Typography variant="body2" className="text-black">Day Streak</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Weak Topics Warning */}
      {weakTopics.length > 0 && (
        <Card elevation={2} sx={{ mb: 4, border: '1px solid rgba(230,57,70,0.3)' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <WarningAmberIcon sx={{ color: '#E63946' }} />
              <Typography variant="h6" className="text-black" sx={{ fontWeight: 600 }}>
                Weak Areas — Focus Here
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
              {weakTopics.map((topic, idx) => (
                <Chip
                  key={idx}
                  icon={<WarningAmberIcon />}
                  label={`${topic.tag} — ${topic.accuracy}% accuracy (${topic.attempts} attempts)`}
                  sx={{
                    bgcolor: 'rgba(230,57,70,0.1)',
                    color: '#B71C1C',
                    borderColor: 'rgba(230,57,70,0.3)',
                    fontWeight: 500,
                  }}
                  variant="outlined"
                />
              ))}
            </Box>
            <Typography variant="body2" sx={{ mt: 2, color: '#B71C1C', fontStyle: 'italic' }}>
              Tip: Practice more questions in these topics to strengthen your skills.
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Tag Progress */}
      {Object.keys(tagStats).length > 0 && (
        <Card elevation={2} sx={{ mb: 4 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <TrendingUpIcon sx={{ color: '#63A361' }} />
              <Typography variant="h6" className="text-black" sx={{ fontWeight: 600 }}>
                Progress by Topic
              </Typography>
            </Box>
            <Grid container spacing={2}>
              {Object.entries(tagStats)
                .sort(([, a], [, b]) => b.total - a.total)
                .map(([tag, stats]) => (
                  <Grid item xs={12} md={6} key={tag}>
                    <Box sx={{ mb: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="body2" className="text-black" sx={{ fontWeight: 500 }}>
                          {tag}
                        </Typography>
                        <Typography variant="caption" className="text-black">
                          {stats.completed}/{stats.total} ({stats.completion_pct}%)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={stats.completion_pct}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: 'rgba(99,163,97,0.15)',
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: stats.completion_pct >= 75 ? '#63A361'
                              : stats.completion_pct >= 40 ? '#FFC50F'
                                : '#E63946',
                            borderRadius: 4,
                          },
                        }}
                      />
                    </Box>
                  </Grid>
                ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Question History */}
      <Card elevation={2}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <FilterListIcon sx={{ color: '#63A361' }} />
              <Typography variant="h6" className="text-black" sx={{ fontWeight: 600 }}>
                Question History
              </Typography>
            </Box>
            <ToggleButtonGroup
              value={difficultyFilter}
              exclusive
              onChange={(_, val) => val !== null && setDifficultyFilter(val)}
              size="small"
            >
              <ToggleButton value="all" sx={{ textTransform: 'none', px: 2 }}>
                All
              </ToggleButton>
              <ToggleButton
                value="easy"
                sx={{ textTransform: 'none', px: 2, '&.Mui-selected': { bgcolor: 'rgba(99,163,97,0.15)', color: '#2E7D32' } }}
              >
                Easy
              </ToggleButton>
              <ToggleButton
                value="medium"
                sx={{ textTransform: 'none', px: 2, '&.Mui-selected': { bgcolor: 'rgba(255,197,15,0.2)', color: '#E6A817' } }}
              >
                Medium
              </ToggleButton>
              <ToggleButton
                value="hard"
                sx={{ textTransform: 'none', px: 2, '&.Mui-selected': { bgcolor: 'rgba(230,57,70,0.12)', color: '#C62828' } }}
              >
                Hard
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {filteredQuestions.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
              {difficultyFilter === 'all'
                ? "No questions visited yet. Start practicing!"
                : `No ${difficultyFilter} questions found.`}
            </Typography>
          ) : (
            <Box>
              {filteredQuestions.map((question, index) => (
                <Box
                  key={question.question_id || index}
                  onClick={() => handleQuestionClick(question)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: 2,
                    borderRadius: 2,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      bgcolor: 'rgba(99,163,97,0.08)',
                      transform: 'translateX(4px)',
                    },
                    borderBottom: index < filteredQuestions.length - 1 ? '1px solid rgba(0,0,0,0.06)' : 'none',
                  }}
                >
                  {/* Difficulty indicator dot */}
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      bgcolor: getDifficultyColor(question.difficulty),
                      flexShrink: 0,
                    }}
                  />

                  {/* Question info */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body1" className="text-black" sx={{ fontWeight: 500 }} noWrap>
                      {question.title || 'Untitled Question'}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                      {(question.tags || []).slice(0, 3).map((tag, i) => (
                        <Chip
                          key={i}
                          label={tag}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.7rem',
                            bgcolor: 'rgba(99,163,97,0.1)',
                            color: '#1a1a1a',
                          }}
                        />
                      ))}
                    </Box>
                  </Box>

                  {/* Difficulty badge */}
                  <Chip
                    label={question.difficulty || '?'}
                    size="small"
                    sx={{
                      bgcolor: getDifficultyBg(question.difficulty),
                      color: getDifficultyColor(question.difficulty),
                      fontWeight: 600,
                      fontSize: '0.75rem',
                      flexShrink: 0,
                    }}
                  />

                  {/* Score if exists */}
                  {question.score != null && (
                    <Chip
                      label={`${question.score}/10`}
                      size="small"
                      sx={{
                        bgcolor: 'rgba(99,163,97,0.12)',
                        color: '#1a1a1a',
                        fontWeight: 500,
                        flexShrink: 0,
                      }}
                    />
                  )}

                  {/* Completed indicator */}
                  {progress?.completed_questions?.includes(question.question_id) && (
                    <Tooltip title="Completed">
                      <CheckCircleOutlineIcon sx={{ color: '#63A361', fontSize: 20, flexShrink: 0 }} />
                    </Tooltip>
                  )}

                  {/* Load arrow */}
                  <Tooltip title="Open this question">
                    <PlayArrowIcon sx={{ color: '#63A361', fontSize: 20, flexShrink: 0, opacity: 0.6 }} />
                  </Tooltip>
                </Box>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default UserProgress;
