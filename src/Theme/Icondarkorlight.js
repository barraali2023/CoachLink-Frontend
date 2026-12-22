
// src/component/ThemeToggleButton.jsx
import React, { useContext } from 'react';
import { Fab, useTheme } from '@mui/material';
import Brightness4Icon from '@mui/icons-material/Brightness4'; // أيقونة القمر
import Brightness7Icon from '@mui/icons-material/Brightness7'; // أيقونة الشمس
import { ColorModeContext } from './ThemeContext';

const Icondarkorlight = () => {
  const theme = useTheme();
  const colorMode = useContext(ColorModeContext);

  return (
    <Fab
      size="medium"
      aria-label="theme-toggle"
      onClick={colorMode.toggleColorMode}
      sx={{
        position: 'fixed',
        bottom: 20, // المسافة من الأسفل
        right: 20,  // المسافة من اليمين 
        backgroundColor: theme.palette.mode === 'dark' ? '#fff' : '#212121',
        color: theme.palette.mode === 'dark' ? '#212121' : '#fff',
        '&:hover': {
          backgroundColor: theme.palette.mode === 'dark' ? '#e0e0e0' : '#424242',
        },
        zIndex: 1000, // للتأكد من ظهوره فوق أي عنصر آخر
      }}
    >
      {theme.palette.mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
    </Fab>
  );
};

export default Icondarkorlight;