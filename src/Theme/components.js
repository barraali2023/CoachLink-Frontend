
// عند h3 التعامل مع الاحجام
// 1 Card ضبط العرض 
// 2 TextField  لجعل حقول الإدخال جميلة وتحسين الضغط 
// 3 FormLabel
// 4 Button
// 5 Typography h1 + h2 + h3 + h4 
// 6 الsidebar 
import { alpha } from '@mui/material/styles';
import { getPalette } from './palette';


  export const getComponents = (mode) => {
    const palette = getPalette(mode);
     return{











//  ===============================================================================
// 1 Card ضبط العرض 
//  ===============================================================================
    MuiCard: {
    styleOverrides: {
      root: {
        width: '100%',
      
        margin: 'auto',
      borderRadius: "20px",
        border: `1px solid ${palette.divider}`,
        padding: '32px',
        boxSizing: 'border-box',
       boxShadow: 'boxShadow.MuiCard'
        





      },
    },
  },
  

//  ===============================================================================
// 2 TextField  لجعل حقول الإدخال جميلة وتحسين الضغط 
//  ===============================================================================


  MuiOutlinedInput: { 
    styleOverrides: {
      root:  ({ theme }) => ({
        borderRadius: '8px',
        transition: 'all 0.2s ease-in-out', // لجعل الانتقال ناعماً
        
        // التنسيق عند الضغط (Focus)
        '&.Mui-focused': {
          //   إضافة ظل خارجي أزرق شفاف
          boxShadow: `${alpha(palette.primary.main, 0.2)} 0 0 0 4px`,
          '& .MuiOutlinedInput-notchedOutline': {
            borderWidth: '1px', // قوالب MUI الحديثة تبقي الخط نحيفاً
            borderColor: palette.button.background,
          },
        },
        
        // شكل الحقل في الوضع العادي
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: palette.inputBorder
        },
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: palette.button.hover,
        },



      }),
      input: ({ theme }) => ({
      '&:-webkit-autofill': {
        // نستخدم لون خلفية الـ Card  لإخفاء لون المتصفح

        WebkitBoxShadow: `0 0 0 100px ${palette.background.paper} inset`,
        WebkitTextFillColor: palette.text.text4,
        transition: 'background-color 5000s ease-in-out 0s',
      },
    }),
    },
  },












//  ===============================================================================
// 3 FormLabel
//  ===============================================================================


  
  MuiFormLabel: {
    styleOverrides: {
      root: {
    
      
  fontWeight: 600,
  fontSize: "0.9rem",
  marginBottom: "7px",
marginTop : "10px" ,

color: palette.text.text4

      },
    },
  },



  
//  ===============================================================================
// 4 Button
//  ===============================================================================



  MuiButton: {
    styleOverrides: {
 root: {
      borderRadius: '10px',
      textTransform: 'none',
      fontWeight: 600,
      padding: '8px 16px',
    },
    // هذا الجزء سيطبق التنسيق فقط على الأزرار التي نوعها variant="contained"
    contained: {
      backgroundColor: palette.button.background, // استخدام المتغير مباشرة
    
      color: palette.text.text4 ,
    
      '&:hover': {
        backgroundColor: palette.button.hover, // استخدام متغير الـ hover من الباليت
      },
      '&:active': {
        backgroundColor: palette.button.active,
      },
    },
    // تنسيق الأزرار المفرغة (مثل أزرار جوجل وفيسبوك)
    outlined: {
      color: palette.text.text4,
      borderColor: palette.inputBorder,
      '&:hover': {
        borderColor: palette.button.background,
        backgroundColor: alpha(palette.button.background, 0.04),
      },
    },
  },
},
  
//  ===============================================================================
// 5 Typography h1 + h2 + h3 + h4 
//  ===============================================================================




  MuiTypography: {
    styleOverrides: {
      h1: {
      color: palette.text.text1,
      fontWeight: "bold",
      lineHeight: 1.1,
      textAlign: "left",
      
      marginBottom: "24px",
      
      // للتعامل مع الأحجام  
      fontSize: "2.5rem", // هذا الحجم الافتراضي (للشاشات الصغيرة xs)
      "@media (min-width:900px)": { //  شاشات المتوسطة فأكبر
        fontSize: "4.5rem",
      },

    },
      h2: {
      color: palette.text.text2,
    
      lineHeight: 1.1,
      textAlign: "left",
    
      marginBottom: "24px",
      
      // للتعامل مع الأحجام  
      fontSize: "1rem", // هذا الحجم الافتراضي (للشاشات الصغيرة xs)
      "@media (min-width:900px)": { //  شاشات المتوسطة فأكبر
        fontSize: "3rem",
      },

    },
  

        h3: {
      color: palette.text.text3,
      fontWeight: "bold",
      lineHeight: 1.1,
      textAlign: "left",
   
      marginBottom: "24px",
      
      // للتعامل مع الأحجام  
      fontSize: "2rem", // هذا الحجم الافتراضي (للشاشات الصغيرة xs)
      "@media (max-width:1000px)": { //  شاشات المتوسطة فأكبر
        fontSize: "2.5rem",
      },

    },
  




    h4 : {
            color: palette.text.text4,

              fontSize: { xs: "1rem", md: "1.2rem" },

              opacity: 0.7,

              textAlign: "left",

    }

  },

  },

//  ===============================================================================
// 6 الsidebar 
//  ===============================================================================

 MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          margin : '4px 8px',
          color: palette.sidebar.text,
          transition: 'all 0.2s',
          '&:hover': {
            backgroundColor: palette.sidebar.itemHoverBg,
          },
          '&.Mui-selected': {
            backgroundColor: palette.sidebar.itemActiveBg,
            color: palette.sidebar.itemActiveText,
            '& .MuiListItemIcon-root': {
              color: palette.sidebar.itemActiveText,
            },
            '&:hover': {
              backgroundColor: palette.sidebar.itemActiveBg,
            },
          },
        },
      },
    },

    MuiListItemIcon: {
      styleOverrides: {
        root: {
          color: 'inherit', // يرث اللون من الـ Button (الأب)
          minWidth: '40px',
        },
      },
    }


}
}