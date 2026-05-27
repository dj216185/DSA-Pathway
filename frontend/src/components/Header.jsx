import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import HomeIcon from '@mui/icons-material/Home';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import LogoutIcon from '@mui/icons-material/Logout';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { useDarkMode } from '../App';

const Header = ({ onReset, onLogout, onShowProgress, onNavigateHome, user }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const { darkMode, toggleDarkMode } = useDarkMode();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleProgress = () => {
    handleMenuClose();
    if (onShowProgress) onShowProgress();
  };

  const handleLogout = () => {
    handleMenuClose();
    if (onLogout) onLogout();
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        top: 0,
        zIndex: 1200,
        background: darkMode ? 'rgba(30, 20, 55, 0.92)' : 'rgba(99, 163, 97, 0.88)',
        backdropFilter: 'blur(12px)',
        borderBottom: darkMode ? '1px solid rgba(120, 80, 200, 0.2)' : '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 2px 20px rgba(0, 0, 0, 0.12)',
        // Notch/status bar safe area
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
    >
      <Toolbar sx={{ minHeight: { xs: 56, sm: 64 }, px: { xs: 1.5, sm: 2 } }}>
        {/* Logo */}
        <SchoolIcon
          sx={{ mr: { xs: 1, sm: 2 }, fontSize: { xs: 26, sm: 32 }, cursor: 'pointer', flexShrink: 0 }}
          onClick={onNavigateHome}
        />
        <Typography
          variant="h6"
          component="div"
          sx={{
            flexGrow: 1,
            fontWeight: 'bold',
            cursor: 'pointer',
            fontSize: { xs: '1rem', sm: '1.25rem' },
            '&:hover': { opacity: 0.85 },
            // Prevent overflow
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          onClick={onNavigateHome}
        >
          DSA-Pathway
        </Typography>

        {/* New Question — icon only on mobile */}
        {onReset && (
          isMobile ? (
            <IconButton color="inherit" onClick={onReset} sx={{ mr: 0.5 }} title="New Question">
              <HomeIcon sx={{ fontSize: 22 }} />
            </IconButton>
          ) : (
            <Button
              color="inherit"
              startIcon={<HomeIcon />}
              onClick={onReset}
              sx={{ mr: 1, fontSize: '0.875rem', whiteSpace: 'nowrap' }}
            >
              New Question
            </Button>
          )
        )}

        {/* Dark mode toggle */}
        <IconButton
          color="inherit"
          onClick={toggleDarkMode}
          sx={{
            mr: 0.5,
            transition: 'transform 0.3s',
            '&:hover': { transform: 'rotate(30deg)' },
            padding: { xs: '8px', sm: '10px' },
          }}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? <LightModeIcon sx={{ fontSize: { xs: 20, sm: 24 } }} /> : <DarkModeIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />}
        </IconButton>

        {/* User avatar + menu */}
        {user && (
          <>
            <IconButton
              color="inherit"
              onClick={handleMenuOpen}
              sx={{ ml: 0.5, padding: '6px' }}
            >
              <Avatar sx={{ width: { xs: 30, sm: 32 }, height: { xs: 30, sm: 32 }, bgcolor: 'secondary.main', fontSize: '0.875rem' }}>
                {user.username?.[0]?.toUpperCase()}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              PaperProps={{
                sx: {
                  mt: 1,
                  minWidth: 200,
                  borderRadius: '12px !important',
                  // Mobile: keep from going off-screen
                  maxWidth: 'calc(100vw - 24px)',
                }
              }}
            >
              <MenuItem disabled>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{user.username}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user.email}
                  </Typography>
                </Box>
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleProgress} sx={{ py: 1.5 }}>
                <TrendingUpIcon sx={{ mr: 1.5 }} fontSize="small" />
                My Progress
              </MenuItem>
              <MenuItem onClick={handleLogout} sx={{ py: 1.5 }}>
                <LogoutIcon sx={{ mr: 1.5 }} fontSize="small" />
                Logout
              </MenuItem>
            </Menu>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;
