import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  LinearProgress,
  Avatar,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HistoryIcon from '@mui/icons-material/History';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { getUserProgress } from '../api';
import { useAuth } from '../contexts/AuthContext';

const UserProgress = ({ onClose }) => {
  const { user } = useAuth();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const result = await getUserProgress();
      if (result.success) {
        setProgress(result.progress);
      }
    } catch (error) {
      console.error('Failed to load progress:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 4 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2 }} align="center">
          Loading your progress...
        </Typography>
      </Box>
    );
  }

  const completionRate = progress?.total_visited > 0
    ? Math.round((progress.total_completed / progress.total_visited) * 100)
    : 0;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
        <TrendingUpIcon fontSize="large" color="primary" />
        Your Progress
      </Typography>

      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12} md={4}>
          <Card elevation={3}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <HistoryIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">{progress?.total_visited || 0}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Questions Visited
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={3}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <CheckCircleIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">{progress?.total_completed || 0}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Questions Completed
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={3}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <EmojiEventsIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">{completionRate}%</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completion Rate
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Questions */}
        <Grid item xs={12}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <HistoryIcon />
                Recent Questions
              </Typography>
              <Divider sx={{ my: 2 }} />

              {progress?.visited_questions && progress.visited_questions.length > 0 ? (
                <List>
                  {progress.visited_questions.slice(-10).reverse().map((q, index) => (
                    <ListItem key={index} divider>
                      <ListItemIcon>
                        {progress.completed_questions?.includes(q.question_id) ? (
                          <CheckCircleIcon color="success" />
                        ) : (
                          <HistoryIcon color="action" />
                        )}
                      </ListItemIcon>
                      <ListItemText
                        primary={q.title}
                        secondary={
                          <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                            <Chip label={q.platform} size="small" variant="outlined" />
                            <Chip
                              label={q.difficulty}
                              size="small"
                              sx={{
                                bgcolor: q.difficulty?.toLowerCase() === 'easy' 
                                  ? '#63A361' 
                                  : q.difficulty?.toLowerCase() === 'medium'
                                  ? '#FFC50F'
                                  : '#E63946',
                                color: q.difficulty?.toLowerCase() === 'medium' ? '#5B532C' : '#fff',
                                fontWeight: 600
                              }}
                            />
                            <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                              {new Date(q.visited_at).toLocaleDateString()}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 3 }}>
                  No questions visited yet. Start solving problems to track your progress!
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {onClose && (
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={onClose}>
            Close
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default UserProgress;
