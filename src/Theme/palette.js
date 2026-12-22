// 1 primary (main) 
// 2 background(default +  paper)
// 3 text 
// 4 button
// 5 sidebar 
// 6 divider
// 7 inputBorder لون اطار لحقول الادخال 
// 8 boxShadow (MuiCard)

  export const getPalette = (mode) => ({
  mode,
  
// 1 primary (main) 
  primary: {
    main: mode === 'light' ? '#2d53eb' : '#3b82f6',
  },
  // 2 background(default +  paper)
  background: {
    default: mode ===  'light' ? 'rgb(229,232,237)' : '#080a11' ,//
    // فصل أوضح عن background.default بالدارك مود (كان الفرق شبه معدوم
    // وقتها الكروت كانت "تغرق" بالخلفية - راجع تدقيق التباين 2026-08-24)
    paper: mode === 'light' ?  '#ffffff' : '#161a35',

  },
  // 3 text
text: {
    // النص الاساسي
    text1 : mode === 'light' ? '#222121' : '#f8fafc',
    // كلمة sign in /sign + النص الاول بقائمة الكوتشات - بالدارك مود لازم
    // أزرق أفتح من primary.main (يلي هلق لون خلفية زر بس) حتى يضل تباينه
    // كافي كنص (راجع تدقيق التباين 2026-08-24: 4.89:1 -> 7:1)
    text2 : mode === 'light' ?'#2d53eb' : '#60a5fa',
    // النص التاني بالهوم
    text3 : mode === 'light' ? '#666666' : 'rgba(248, 250, 252, 0.6)',
    // غوغل  + النص التاني بقاءمة الكوتشات + fram lable
    text4  : mode === 'light' ? '#2c2c2c' : '#f8fafc',
    // النص داخل الازرار - كان off-white بالـ light مود (تباين بالكاد عادي)
    text5 : mode === 'light' ? '#ffffff' : '#f8fafc',
  },

  // 4 button
  button: {

  // بالدارك مود: 3b82f6 كخلفية زر معبّى مع نص أبيض كان فاشل (3.68:1، تحت
  // حد WCAG AA 4.5:1) - نقلنا نفس قيمة الـ hover القديمة لتصير هي الحالة
  // الافتراضية (راجع تدقيق التباين 2026-08-24)
  background: mode === 'light' ? '#2d53eb' : '#1d4ed8',

  hover: mode === 'light' ?  '#1d4ed8' : '#2f6fe0',

  active : mode === 'light' ? '#1e3a8a' : '#1e3a8a',
 },
 // 5 sidebar

  sidebar: {
    bg: mode === 'light' ?'#ffffff' : '#161a35',
    // بالدارك مود لازم opacity أعلى حتى يبين تركيز العنصر المفعّل واضح
    // فوق خلفية غامقة (كانت نفس الشفافية بالضبط بالمودين فبانت خافتة)
    itemActiveBg: mode === 'light' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.24)',
    itemActiveText: mode === 'light' ?  '#2d53eb' : '#60a5fa',
    itemHoverBg: mode === 'light' ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.04)',
    text: mode === 'light' ?  '#444' : 'rgba(248, 250, 252, 0.8)',

  },






// 6 divider
  divider: mode === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(248, 250, 252, 0.08)' ,
// 7 inputBorder لون اطار لحقول الادخال 
  
    inputBorder: mode === 'light' ? 'rgba(0, 0, 0, 0.15)' : 'rgba(248, 250, 252, 0.15)',
  
    Border: mode ===  'light' ? '#2d53eb' : '#3b82f6',

    // 8 boxShadow (MuiCard)
   boxShadow : {
 MuiCard: mode === 'light' 
      ? "0px 10px 25px rgba(0,0,0,0.05)" 
      : "0px 12px 30px rgba(0, 0, 0, 0.5)",
  
        },
// 9  warning التنبيهات
warningBanner: mode === 'light' ? '#FFE8BC' : '#1e1b10',
warningText: mode === 'light' ? '#855d05' : '#fbbf24',
// 10 panding & aprove & reject
  pending : mode === 'light' ? "#FFB800" : "#fbbf24",
  aprove : mode === 'light' ? '#4CAF50' : '#34d399',
  reject : mode === 'light' ? '#F44336' : '#f87171',


//خلفية المكون قبل ما يتوثق المدرب 
beforcert :{
bgcolor: mode=== 'light'? "rgba(255, 255, 255, 0.4)" :"rgba(255, 255, 255, 0.4)" ,

},

delete:{

  Color : mode === 'light' ? "#fff" : '#fff',
  // موحّد هلق مع reject (نفس أحمر الخطر بكل مكان بالتطبيق - كان لون
  // منفصل شوي بالدارك مود قبل هيك، راجع تدقيق التباين 2026-08-24)
  bgColor : mode === 'light' ? "rgba(244, 67, 54, 0.9)" : "rgba(248, 113, 113, 0.9)",
  hover : mode === 'light' ? "#d32f2f" : "rgba(233, 107, 98, 0.9)"


},

fat: { 
    bg: mode === 'light' ? "#ffebee" : "#3e1919", 
    text: mode === 'light' ? "#c62828" : "#f87171" 
  },
  carb: { 
    bg: mode === 'light' ? "#fff9c4" : "#3d300c", 
    text: mode === 'light' ? "#f57f17" : "#fbbf24" 
  },
  protein: { 
    bg: mode === 'light' ? "#e3f2fd" : "#0d1b3e", 
    text: mode === 'light' ? "#1565c0" : "#60a5fa" 
  },
  kcal: {
    bg: mode === 'light' ? "#e8f5e9" : "#0d2d14",
    text: mode === 'light' ? "#2e7d32" : "#34d399"
  },
  fiber: {
    bg: mode === 'light' ? "#efebe9" : "#2b211a",
    text: mode === 'light' ? "#6d4c41" : "#bcaaa4"
  },

 rate: mode === 'light' ? '#FFB800' : '#fb8c00',
        
  

});