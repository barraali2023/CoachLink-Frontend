

// import { useTheme } from '@mui/material/styles'; لما بدي ضيف الثيم لملف 
// const theme = useTheme(); فوق ال return


import { createTheme } from '@mui/material/styles';
import { getPalette } from './palette';
import { getComponents } from './components';


export const getAppTheme = (mode, direction = 'ltr') => {
  return createTheme({
    direction,
    palette: getPalette(mode),
    components: getComponents(mode),
    typography: {
      // Tahoma/Arial كـ fallback لأنو Inter ما فيها حروف عربية
      fontFamily: 'Inter, Tahoma, Arial, sans-serif',
    },
  });
};

  

