import React, { useState, useEffect } from "react";
import { Box, Typography,
  LinearProgress, Card, styled, alpha, useTheme, Stack } from "@mui/material";
import { useOutletContext } from "react-router-dom";
import { useTranslation } from "react-i18next";
import FastfoodIcon from "@mui/icons-material/Fastfood";
import CalorieGaugeCircle from "../componPlayer/CalorieGaugeCircle.jsx"; 

import {
  fetchNutritionProfileFromBackend,
  mapBackendNutritionProfileToLegacyShape,
  getCurrentDayNutritionStats,
} from "./api-NutiritionProgramPlayer.js";



import NutritionOverview from "./NutritionOverview";
import ActiveNutritionDay from "./ActiveNutritionDay";

const EMPTY_OBJECT = {};


const EmptyStateCard = styled(Card)(({ theme }) => ({
  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
  padding: theme.spacing(8, 4), textAlign: 'center', maxWidth: '600px', margin: '80px auto',
  backgroundColor: theme.palette.background.paper,
  borderRadius: '24px', border: `1px solid ${theme.palette.divider}`,
}));


const NutiritionProgramPlayer = () => {
  const { playerProfileId } = useOutletContext();
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "nutrition" });

  const [program, setProgram] = useState();
  const [loading, setLoading] = useState(true);

  const [activeDay, setActiveDay] = useState(null);
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [selectedDay, setSelectedDay] = useState(1);

  const [savedProgress, setSavedProgress] = useState({});

  // هل اليوم المفتوح حالياً (activeDay) فات زمنياً؟ (نفس current_day_index
  // المحسوب بالباك اند - NutritionPlan.current_day_index()). لو فات، لازم
  // نقفل التشييك/الإرسال بالواجهة (راجع ActiveNutritionDay.jsx isLocked)
  const isActiveDayLocked = React.useMemo(() => {
    if (!activeDay) return false;
    const { weekNumber: curWeek, dayNumber: curDay } = getCurrentDayNutritionStats(program);
    const activeDayIndex = (selectedWeek - 1) * 7 + Number(activeDay.id);
    const currentDayIndex = (curWeek - 1) * 7 + curDay;
    return activeDayIndex < currentDayIndex;
  }, [activeDay, selectedWeek, program]);



// إحصائيات السعرات والماكروز

  const [stats, setStats] = useState({
    targetKcal: 0, consumedKcal: 0,
    targetPro: 0, consumedPro: 0,
    targetCarb: 0, consumedCarb: 0,
    targetFat: 0, consumedFat: 0,
    targetFiber: 0, consumedFiber: 0,
  });



 // الدالة  لحساب وتحديث الدائرة والأشرطة فورا
  const calculateAndSetStats = (dayObj, savedDayProgress) => {
    let targetKcal = 0, consumedKcal = 0;
    let targetPro = 0, consumedPro = 0;
    let targetCarb = 0, consumedCarb = 0;
    let targetFat = 0, consumedFat = 0;
    let targetFiber = 0, consumedFiber = 0;

    if (dayObj && Array.isArray(dayObj.meals)) {
      dayObj.meals.forEach((meal) => {
        if (Array.isArray(meal.items)) {
          meal.items.forEach((item) => {
            const k = Number(item.kcal) || 0;
            const p = Number(item.protein) || 0;
            const c = Number(item.carb) || 0;
            const f = Number(item.fat) || 0;
            const fb = Number(item.fiber) || 0;

            targetKcal += k;
            targetPro += p;
            targetCarb += c;
            targetFat += f;
            targetFiber += fb;

            if (savedDayProgress && savedDayProgress[item.uniqueId]) {
              consumedKcal += k;
              consumedPro += p;
              consumedCarb += c;
              consumedFat += f;
              consumedFiber += fb;
            }
          });
        }
      });
    }


 setStats({
      targetKcal, consumedKcal,
      targetPro, consumedPro,
      targetCarb, consumedCarb,
      targetFat, consumedFat,
      targetFiber, consumedFiber,
    });
  };


 // نفس حساب calculateAndSetStats فوق، بس بيجمع كل أيام كل أسابيع الخطة
 // مش يوم واحد بس - مستخدمة لما اللاعب يكون بشاشة الـ Overview (قبل ما يفتح يوم معين)
  const calculateFullPlanStats = (programObj, fullProgress) => {
    let targetKcal = 0, consumedKcal = 0;
    let targetPro = 0, consumedPro = 0;
    let targetCarb = 0, consumedCarb = 0;
    let targetFat = 0, consumedFat = 0;
    let targetFiber = 0, consumedFiber = 0;

    const schedule = programObj?.schedule || {};
    Object.keys(schedule).forEach((weekNum) => {
      const daysList = schedule[weekNum] || [];
      daysList.forEach((day) => {
        if (!Array.isArray(day.meals)) return;
        day.meals.forEach((meal) => {
          if (!Array.isArray(meal.items)) return;
          meal.items.forEach((item) => {
            const k = Number(item.kcal) || 0;
            const p = Number(item.protein) || 0;
            const c = Number(item.carb) || 0;
            const f = Number(item.fat) || 0;
            const fb = Number(item.fiber) || 0;

            targetKcal += k;
            targetPro += p;
            targetCarb += c;
            targetFat += f;
            targetFiber += fb;

            if (fullProgress?.[weekNum]?.[day.id]?.[item.uniqueId]) {
              consumedKcal += k;
              consumedPro += p;
              consumedCarb += c;
              consumedFat += f;
              consumedFiber += fb;
            }
          });
        });
      });
    });

    setStats({
      targetKcal, consumedKcal,
      targetPro, consumedPro,
      targetCarb, consumedCarb,
      targetFat, consumedFat,
      targetFiber, consumedFiber,
    });
  };


  // جلب بروفايل التغذية الحقيقي من الباك اند - GET /api/nutritions-log/nutrition-tap/<player_profile_id>/
  // برجّع { program, progress } (شكل adapter موحّد، نفس فلسفة loadWorkoutProfile
  // بملف Workout.jsx) عشان أي كولر (تحميل أولي، رجوع للـ Overview، بعد إرسال
  // وجبة) ياخد نفس البيانات الطازجة بدون تكرار منطق الجلب.
  const loadNutritionProfile = React.useCallback(async () => {
    if (!playerProfileId) return null;
    const apiResponse = await fetchNutritionProfileFromBackend(playerProfileId);
    const mapped = mapBackendNutritionProfileToLegacyShape(apiResponse, playerProfileId);
    setProgram(mapped.program);
    setSavedProgress(mapped.progress);
    setLoading(false);
    return mapped;
  }, [playerProfileId]);

  // يشتغل عند فتح الصفحة لأول مرة (activeDay بيكون null بالبداية)، وكمان
  // عند الرجوع من شاشة يوم مفتوح لشاشة الـ Overview - حتى تنعرض ألوان
  // الكروت وإحصائيات الخطة كاملة محدّثة بأحدث بيانات من الباك اند
  useEffect(() => {
    if (!activeDay) {
      loadNutritionProfile().then((mapped) => {
        if (mapped?.program) calculateFullPlanStats(mapped.program, mapped.progress);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDay, loadNutritionProfile]);




  if (loading) return null;

  


// / إذا لم يكن لدى اللاعب برنامج غذائي بعد
  if (!program) {
    return (
      <Box sx={{ p: 4, minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
        <EmptyStateCard>
          <Box sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), p: 3, borderRadius: '50%', mb: 3 }}>
            <FastfoodIcon sx={{ fontSize: 60, color: theme.palette.primary.main }} />
          </Box>
          <Typography variant="h5" sx={{ color: "text.text1", fontWeight: 800, mb: 2 }}>
            {t("comingSoonTitle")}
          </Typography>
          <Typography sx={{ color: "text.text3", maxWidth: '400px' }}>
            {t("comingSoonSub")}
          </Typography>
        </EmptyStateCard>
      </Box>
    );
  }




 // اليوم النشط لفرز البيانات

const currentDaysList = program?.schedule?.[selectedWeek] || [];
const currentDayObj = activeDay || currentDaysList.find((d) => d.id === selectedDay) || currentDaysList[0];
const currentSavedDayProgress = savedProgress?.[selectedWeek]?.[currentDayObj?.id] || EMPTY_OBJECT;











  return (
  <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 4 }}>
      
      {/*  كرت الملخص المدمج كاملاً بالواجهة الرئيسية */}
      <Card sx={{ p: 4, borderRadius: "24px", bgcolor: "background.paper", border: `1px solid ${theme.palette.divider}`, boxShadow: "none", width: "100%", boxSizing: "border-box" }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={6} alignItems="center">
          
          {/* دائرة السعرات   */}
          <CalorieGaugeCircle
            consumedKcal={stats.consumedKcal}
            targetKcal={stats.targetKcal}
            size={150}
          />

          {/* أشرطة الماكروز */}
          <Box sx={{ flex: 1, width: "100%" }}>
            <Stack spacing={2.5}>
              {/* Protein Bar */}
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="body2" fontWeight="bold" color="text.text1">{t("protein")}</Typography>
                  <Typography variant="body2" fontWeight="bold" color="text.text3">
                    {t("macroValue", { consumed: stats.consumedPro, target: stats.targetPro })}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={stats.targetPro > 0 ? (stats.consumedPro / stats.targetPro) * 100 : 0}
                  sx={{ height: 10, borderRadius: 5, bgcolor:theme.palette.protein.bg, "& .MuiLinearProgress-bar": { bgcolor:theme.palette.protein.text} }}
                />
              </Box>
              {/* Carbs Bar */}
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="body2" fontWeight="bold" color="text.text1">{t("carbs")}</Typography>
                  <Typography variant="body2" fontWeight="bold" color="text.text3">
                    {t("macroValue", { consumed: stats.consumedCarb, target: stats.targetCarb })}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={stats.targetCarb > 0 ? (stats.consumedCarb / stats.targetCarb) * 100 : 0}
                  sx={{ height: 10, borderRadius: 5, bgcolor: theme.palette.carb.bg, "& .MuiLinearProgress-bar": { bgcolor: theme.palette.carb.text} }}
                />
              </Box>

              {/* Fats Bar */}
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="body2" fontWeight="bold" color="text.text1">{t("fats")}</Typography>
                  <Typography variant="body2" fontWeight="bold" color="text.text3">
                    {t("macroValue", { consumed: stats.consumedFat, target: stats.targetFat })}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={stats.targetFat > 0 ? (stats.consumedFat / stats.targetFat) * 100 : 0}
                  sx={{ height: 10, borderRadius: 5, bgcolor:theme.palette.fat.bg , "& .MuiLinearProgress-bar": { bgcolor: theme.palette.fat.text } }}
                />
              </Box>

              {/* Fiber Bar */}
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="body2" fontWeight="bold" color="text.text1">{t("fiber")}</Typography>
                  <Typography variant="body2" fontWeight="bold" color="text.text3">
                    {t("macroValue", { consumed: stats.consumedFiber, target: stats.targetFiber })}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={stats.targetFiber > 0 ? (stats.consumedFiber / stats.targetFiber) * 100 : 0}
                  sx={{ height: 10, borderRadius: 5, bgcolor:theme.palette.fiber.bg, "& .MuiLinearProgress-bar": { bgcolor: theme.palette.fiber.text } }}
                />
              </Box>
            </Stack>
          </Box>

        </Stack>
      </Card>






      {/*عرض   (الأيام أو الوجبات) */}
      {!activeDay ? (
        <NutritionOverview
          program={program}
           savedProgress={savedProgress}
          selectedWeek={selectedWeek}
          setSelectedWeek={setSelectedWeek}
          onSelectDay={(day, week) => {
            setActiveDay(day);
            setSelectedWeek(week);
            setSelectedDay(day.id);
            // نحسب إحصائيات هاد اليوم تحديداً فوراً (مش نستنى الـ useEffect)
            // لأنو لو اليوم المختار نفس selectedDay القديمة (مثلاً اليوم 1 افتراضياً)
            // الـ useEffect ما رح يعيد التشغيل، وبتضل الأرقام معروضة إحصائيات الخطة كاملة
            const dayProgress = savedProgress?.[week]?.[day.id] || {};
            calculateAndSetStats(day, dayProgress);
          }}
        />
      ) : (
      <ActiveNutritionDay
          activeDay={activeDay}
          selectedWeek={selectedWeek}
    savedDayProgress={currentSavedDayProgress}
          isLocked={isActiveDayLocked}
          onBack={() => {
            setActiveDay(null);
            // رجوع لشاشة الـ Overview = رجوع لعرض إحصائيات الخطة كاملة
            calculateFullPlanStats(program, savedProgress);
          }}

          onMealSent={async () => {
            // بعد إرسال وجبة حقيقي للباك اند، منجيب البروفايل الطازج (نفس
            // فلسفة onFinish/loadWorkoutProfile بميزة الـ Workout) ومنحسب
            // إحصائيات اليوم الحالي من البيانات الطازجة، مش من نسخة محلية قديمة
            const mapped = await loadNutritionProfile();
            if (mapped?.program) {
              const freshDayObj =
                mapped.program.schedule?.[selectedWeek]?.find((d) => d.id === activeDay.id) || currentDayObj;
              const freshDayProgress = mapped.progress?.[selectedWeek]?.[activeDay.id] || {};
              calculateAndSetStats(freshDayObj, freshDayProgress);
            }
          }}
        />
      )}
    </Box>
  );
};





export default NutiritionProgramPlayer;