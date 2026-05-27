import React from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Stack,
  Chip,
} from '@mui/material';
import {
  Psychology as PsychologyIcon,
  Code as CodeIcon,
  TrendingUp as TrendingUpIcon,
  EmojiEvents as TrophyIcon,
  AutoAwesome as SparkleIcon,
  Lightbulb as LightbulbIcon,
} from '@mui/icons-material';

const LandingPage = ({ onGetStarted, onLogin }) => {
  const features = [
    {
      icon: <LightbulbIcon sx={{ fontSize: 50, color: '#FFC50F' }} />,
      title: 'Intuition-First Learning',
      description: 'Build deep understanding by explaining your thought process before coding',
    },
    {
      icon: <PsychologyIcon sx={{ fontSize: 50, color: '#63A361' }} />,
      title: 'AI-Powered Guidance',
      description: 'Get intelligent feedback and personalized learning paths from advanced AI',
    },
    {
      icon: <CodeIcon sx={{ fontSize: 50, color: '#E63946' }} />,
      title: 'Multi-Language Support',
      description: 'Practice in Python, C++, Java, JavaScript, and 4 more languages',
    },
    {
      icon: <TrendingUpIcon sx={{ fontSize: 50, color: '#FFC50F' }} />,
      title: 'Track Progress',
      description: 'Monitor your growth with detailed analytics and completion tracking',
    },
    {
      icon: <TrophyIcon sx={{ fontSize: 50, color: '#63A361' }} />,
      title: 'Real Platform Problems',
      description: 'Solve problems from LeetCode, HackerRank, CodeForces, and more',
    },
    {
      icon: <SparkleIcon sx={{ fontSize: 50, color: '#E63946' }} />,
      title: 'Concept Deep Dives',
      description: 'Explore algorithms and data structures with interactive explanations',
    },
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FDE7B3 0%, #FFE4B5 50%, #FFC50F 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative elements */}
      <Box
        sx={{
          position: 'absolute',
          top: '-10%',
          right: '-5%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,163,97,0.2) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: '-10%',
          left: '-5%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,197,15,0.2) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        {/* Hero Section */}
        <Box sx={{ pt: { xs: 7, md: 12 }, pb: { xs: 5, md: 8 }, textAlign: 'center' }}>
          <Chip
            label="🚀 AI-Powered Learning Platform"
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.9)',
              color: '#5B532C',
              fontWeight: 600,
              fontSize: '0.9rem',
              mb: 3,
              px: 2,
              py: 3,
            }}
          />

          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '3rem', md: '4.5rem' },
              fontWeight: 800,
              color: '#5B532C',
              mb: 2,
              textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
            }}
          >
            Master DSA with
            <br />
            <Box
              component="span"
              sx={{
                background: 'linear-gradient(135deg, #63A361 0%, #FFC50F 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Intuition
            </Box>
          </Typography>

          <Typography
            variant="h5"
            sx={{
              color: '#6B6340',
              mb: 5,
              maxWidth: '700px',
              mx: 'auto',
              lineHeight: 1.6,
              fontWeight: 400,
              fontSize: { xs: '1rem', sm: '1.25rem' },
              px: { xs: 1, sm: 0 },
            }}
          >
            Build problem-solving skills that last. Learn algorithms and data structures
            by understanding the <strong>why</strong> before the <strong>how</strong>.
          </Typography>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="center"
            sx={{ mb: 6 }}
          >
            <Button
              variant="contained"
              size="large"
              onClick={onGetStarted}
              sx={{
                px: 5,
                py: 2,
                fontSize: '1.1rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #63A361 0%, #4D8A4B 100%)',
                boxShadow: '0 8px 24px rgba(99, 163, 97, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #4D8A4B 0%, #3D7A3B 100%)',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 12px 32px rgba(99, 163, 97, 0.5)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              Start Learning Free
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={onLogin}
              sx={{
                px: 5,
                py: 2,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderColor: '#63A361',
                color: '#5B532C',
                borderWidth: 2,
                background: 'rgba(255, 255, 255, 0.5)',
                backdropFilter: 'blur(10px)',
                '&:hover': {
                  borderWidth: 2,
                  borderColor: '#4D8A4B',
                  background: 'rgba(255, 255, 255, 0.7)',
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              Sign In
            </Button>
          </Stack>

          {/* Stats */}
          <Stack
            direction="row"
            spacing={{ xs: 2, sm: 4 }}
            justifyContent="center"
            sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: '20px',
              background: 'rgba(255, 255, 255, 0.3)',
              backdropFilter: 'blur(10px)',
              maxWidth: { xs: '100%', sm: '600px' },
              mx: 'auto',
            }}
          >
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#63A361' }}>
                8+
              </Typography>
              <Typography variant="body2" sx={{ color: '#6B6340' }}>
                Languages
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#FFC50F' }}>
                5+
              </Typography>
              <Typography variant="body2" sx={{ color: '#6B6340' }}>
                Platforms
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#E63946' }}>
                100%
              </Typography>
              <Typography variant="body2" sx={{ color: '#6B6340' }}>
                Free
              </Typography>
            </Box>
          </Stack>
        </Box>

        {/* Features Grid */}
        <Box sx={{ pb: 12 }}>
          <Typography
            variant="h3"
            sx={{
              textAlign: 'center',
              fontWeight: 700,
              color: '#5B532C',
              mb: 6,
            }}
          >
            Why DSA-Pathway?
          </Typography>

          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    background: 'rgba(255, 255, 255, 0.4)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: '24px',
                    border: '1px solid rgba(255, 255, 255, 0.5)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 16px 40px rgba(99, 163, 97, 0.2)',
                    },
                  }}
                >
                  <CardContent sx={{ p: 4, textAlign: 'center' }}>
                    <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        color: '#5B532C',
                        mb: 1,
                      }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: '#6B6340',
                        lineHeight: 1.6,
                      }}
                    >
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* CTA Section */}
        <Box
          sx={{
            pb: { xs: 6, md: 12 },
            textAlign: 'center',
            p: { xs: 3, md: 6 },
            borderRadius: '30px',
            background: 'linear-gradient(135deg, rgba(99,163,97,0.2) 0%, rgba(255,197,15,0.2) 100%)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
          }}
        >
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              color: '#5B532C',
              mb: 2,
            }}
          >
            Ready to Level Up?
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: '#6B6340',
              mb: 4,
              fontWeight: 400,
            }}
          >
            Join thousands of developers mastering algorithms the right way
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={onGetStarted}
            sx={{
              px: 6,
              py: 2.5,
              fontSize: '1.2rem',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #63A361 0%, #4D8A4B 100%)',
              boxShadow: '0 8px 24px rgba(99, 163, 97, 0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #4D8A4B 0%, #3D7A3B 100%)',
                transform: 'translateY(-2px)',
                boxShadow: '0 12px 32px rgba(99, 163, 97, 0.5)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            Get Started Now
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default LandingPage;
