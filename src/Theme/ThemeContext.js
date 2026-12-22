

// 1.  تسأل المتصفح: "هل يفضل هذا المستخدم  الوضع الليلي في إعدادات جهازهuseMediaQuery
  

  // 2. الحصول على القيمة المخزنة سابقاً أو استخدام إعدادات النظام

  // 3 حفظ الاختيار في المتصفح كلما تغير
  //4 memo  نستخدمه لتحسين الأداء حتى لا يعيد المتصفح بناء الثيم إلا إذا تغير الوضع  اي ان المتصفح لا يقوم  بإعادة بناء الثيم  من الصفر في كل ثانية، بل يقوم بذلك فقط عندما تتغير قيمة الـ mode.
  
  //5  الناقل السريع يسمح لأي زر في أي صفحة بعيدة   مباشرة  سحب دالة التبديل منه، دون الحاجة لتمريرها عبر كل  المكونات يدوياContext


import React, { createContext, useMemo, useState, useEffect } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import useMediaQuery from '@mui/material/useMediaQuery';
import { CacheProvider } from '@emotion/react';
import { useTranslation } from 'react-i18next';

import { getAppTheme } from './theme';
import { cacheRtl, cacheLtr } from './rtlCache';
export const ColorModeContext = createContext({ toggleColorMode: () => {} });
// الإنجليزي (en) هو الافتراضي - lang/toggleLanguage بيوصلوا لأي زر بأي صفحة
// بنفس طريقة ColorModeContext تماماً (بدون ما نمررهم يدوياً عبر كل الشجرة)
export const LanguageContext = createContext({ lang: 'en', toggleLanguage: () => {}, setLanguage: () => {} });

export const ThemeContextProvider = ({ children }) => {
  //  ===============================================================================
  // 1.  تسأل المتصفح: "هل يفضل  المستخدم  الوضع الليلي في إعدادات جهازه؟useMediaQuery
  //  ===============================================================================
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  //  ===============================================================================
  // 2. الحصول على القيمة المخزنة سابقاً أو استخدام إعدادات النظام
  //  ===============================================================================
  const [mode, setMode] = useState(() => {
    const savedMode = localStorage.getItem('themeMode');
    if (savedMode) return savedMode;
    return prefersDarkMode ? 'dark' : 'light';
  });
//  ===============================================================================
  // 3 حفظ الاختيار في المتصفح كلما تغير
  //  ===============================================================================
  useEffect(() => {
    localStorage.setItem('themeMode', mode);
  }, [mode]);

  // ===============================================================================
  // إدارة اللغة (en افتراضي، ar اختياري) - نفس نمط mode فوق بالضبط
  // ===============================================================================
  const { i18n } = useTranslation();
  const [lang, setLang] = useState(() => localStorage.getItem('appLanguage') || 'en');

  useEffect(() => {
    localStorage.setItem('appLanguage', lang);
    i18n.changeLanguage(lang);
    // اتجاه الصفحة كامل (مش بس MUI) - لازم لأي عنصر HTML عادي برا نظام MUI
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const languageMode = useMemo(() => ({
    toggleLanguage: () => {
      setLang((prevLang) => (prevLang === 'en' ? 'ar' : 'en'));
    },
    // اختيار مباشر (مش بس تبديل) - لازم لـ Dropdown فيه أكتر من زر تبديل واحد
    setLanguage: (value) => setLang(value),
    lang,
  }), [lang]);

//  ===============================================================================
  //4 memo  نستخدمه لتحسين الأداء حتى لا يعيد المتصفح بناء الثيم إلا إذا تغير الوضع  اي ان المتصفح لا يقوم  بإعادة بناء الثيم  من الصفر في كل ثانية، بل يقوم بذلك فقط عندما تتغير قيمة الـ mode.
  //  ===============================================================================
  const colorMode = useMemo(() => ({
    toggleColorMode: () => {
      setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
    },
    mode,
  }), [mode]);




  const direction = lang === 'ar' ? 'rtl' : 'ltr';
  const theme = useMemo(() => getAppTheme(mode, direction), [mode, direction]);
  const emotionCache = direction === 'rtl' ? cacheRtl : cacheLtr;


  return (
    //  ===============================================================================
  //5  الناقل السريع يسمح لأي زر في أي صفحة بعيدة   مباشرة  سحب دالة التبديل منه، دون الحاجة لتمريرها عبر كل  المكونات يدوياContext
  //  ===============================================================================
    <ColorModeContext.Provider value={colorMode}>
    <LanguageContext.Provider value={languageMode}>
    <CacheProvider value={emotionCache}>
      <ThemeProvider theme={theme}>
        <CssBaseline /> {/* هذا  لتغيير لون الخلفية تلقائياً */}
        {children}
      </ThemeProvider>
    </CacheProvider>
    </LanguageContext.Provider>
    </ColorModeContext.Provider>
  );
};