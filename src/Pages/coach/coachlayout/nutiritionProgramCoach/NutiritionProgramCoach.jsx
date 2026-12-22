import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Card,
  Typography,
  TextField,
  MenuItem,
  Select,
  FormControl,
  Button,
  Stack,
  styled,
  alpha,
  Table,
  TableBody,
  IconButton,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  useTheme,
  InputAdornment,
} from "@mui/material";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import CheckIcon from "@mui/icons-material/Check";
import {
  fetchActivePlayersFromBackend,
  mapBackendActivePlayersToLegacyShape,
  sendNutritionProgramToBackend,
  fetchExistingNutritionPlanFromBackend,
  mapBackendExistingNutritionPlanToLegacyShape,
  sendNutritionPlanEditToBackend,
  mapBackendNutritionWeeksToLegacyShape,
} from "./api-NutiritionProgramCoach";
import AddFoodModal from "./AddFoodModal";

import ConfirmModal from "../../../component/ConfirmModal";

const NutritionContainer = styled(Box)(({ theme }) => ({
  width: "100%",

  margin: "0 auto",
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(4),
  boxSizing: "border-box",
}));

const ControlsCard = styled(Card)(({ theme }) => ({
  borderRadius: "20px",
  padding: theme.spacing(3, 4),
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: "none",
  boxSizing: "border-box",
  width: "100%",
}));

const ControlLabel = styled(Typography)(({ theme }) => ({
  fontSize: "0.85rem",
  fontWeight: 700,
  color: theme.palette.text.text1,
  marginBottom: theme.spacing(1),
  display: "block",
}));

const WeeksContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  gap: theme.spacing(1.5),
  marginBottom: theme.spacing(2),
  overflowX: "auto",
  paddingBottom: theme.spacing(1),
}));


const WeekButton = styled(Button, { shouldForwardProp: (prop) => prop !== "active" })(({ theme, active }) => ({
  flex: 1,
  borderRadius: "12px",
  padding: theme.spacing(1, 2),
  fontWeight: "bold",
  fontSize: "0.85rem",
  textTransform: "none",
  minWidth: "110px",
  border: `1px solid ${active ? theme.palette.primary.main : theme.palette.divider}`,
  backgroundColor: active ? alpha(theme.palette.primary.main, 0.08) : theme.palette.background.paper,
  color: active ? theme.palette.primary.main : theme.palette.text.text1,
  "&:hover": {
    borderColor: theme.palette.primary.main,
  },
}));

const DaysContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  gap: theme.spacing(1.5),
  marginBottom: theme.spacing(3),
  overflowX: "auto",
  paddingBottom: theme.spacing(1),
}));



const DayButton = styled(Button, { shouldForwardProp: (prop) => prop !== "active" })(({ theme, active }) => ({
  flex: 1,
  borderRadius: "12px",
  padding: theme.spacing(1, 2),
  fontWeight: "bold",
  fontSize: "0.85rem",
  textTransform: "none",
  minWidth: "110px",
  border: `1px solid ${active ? theme.palette.primary.main : theme.palette.divider}`,
  backgroundColor: active ? alpha(theme.palette.primary.main, 0.08) : theme.palette.background.paper,
  color: active ? theme.palette.primary.main : theme.palette.text.text1,
  "&:hover": {
    borderColor: theme.palette.primary.main,
  },
}));


const MacrosSimulatorBar = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  borderRadius: "20px",
  padding: "14px 20px",
  width: "100%",
  boxSizing: "border-box",
  background: "linear-gradient(90deg, #1b3bbb 0%, #2d53eb 50%, #112590 100%)",
  gap: theme.spacing(2),
  [theme.breakpoints.down("md")]: {
    flexDirection: "column",
    gap: theme.spacing(1.5),
  },
}));
const SimulatorSegment = styled(Box, {
  shouldForwardProp: (p) => p !== "colorType",
})(({ theme, colorType }) => {
  const active = theme.palette[colorType] || theme.palette.kcal;

  const bg = theme.palette.mode === "light" ? active.text : active.bg;
  const text = theme.palette.mode === "light" ? active.bg : active.text;

  return {
    padding: "16px 24px",
    borderRadius: "16px",
    backgroundColor: bg,
    color: text,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    minWidth: "140px",
    flex: colorType === "kcal" ? "none" : 1,
    marginLeft: colorType === "kcal" ? "auto" : 0,
    boxSizing: "border-box",
    border: colorType === "kcal" ? "none" : `1px solid ${alpha(text, 0.15)}`,
  };
});

const MealCard = styled(Card)(({ theme }) => ({
  borderRadius: "20px",
  padding: theme.spacing(3.5),
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
    flex: 1,
 width: "100%",

  minHeight: "450px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  boxShadow: "0 10px 30px rgba(0,0,0,0.02)",
  transition: "all 0.2s ease-in-out",
  "&:hover": {
    boxShadow: theme.palette.boxShadow.MuiCard,
    transform: "translateY(-4px)",
  },
}));

const TableHeaderCell = styled(TableCell)(({ theme }) => ({
  fontWeight: "bold",
  fontSize: "0.75rem",
  color: theme.palette.text.text3,
  borderBottom: `2px solid ${theme.palette.divider}`,
  padding: theme.spacing(1, 0.5),
}));

const TableBodyCell = styled(TableCell)(({ theme }) => ({
  fontSize: "0.85rem",
  fontWeight: 600,
  borderBottom: `1px solid ${theme.palette.divider}`,
  padding: theme.spacing(1.5, 0.5),
}));

const DashedButton = styled(Button)(({ theme }) => ({
  border: `1px dashed ${theme.palette.divider}`,
  borderRadius: "12px",
  padding: theme.spacing(1.5),
  textTransform: "none",
  fontWeight: "bold",
  color: theme.palette.text.text3,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  width: "100%",
  backgroundColor: "transparent",
  "&:hover": {
    borderColor: theme.palette.primary.main,
    color: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.02),
  },
}));

const EmptyStateCard = styled(Card)(({ theme }) => ({
  maxWidth: "750px",
  width: "100%",
  borderRadius: "24px",
  padding: theme.spacing(8, 4),
  textAlign: "center",
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: theme.palette.boxShadow.MuiCard,
  margin: "60px auto",
}));

//   بطاقة "تم الحفظ بنجاح" 
const SavedBadge = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: theme.spacing(1),
  height: "40px",
  borderRadius: "10px",
  backgroundColor:
    theme.palette.mode === "light" ? "#EAEAEA" : "rgba(255,255,255,0.06)",
  color: theme.palette.text.text1,
  fontWeight: 700,
  fontSize: "0.95rem",
  padding: theme.spacing(0, 3),
  border: `1px solid ${theme.palette.divider}`,
}));


const NutiritionProgramCoach = () => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "nutiritionProgramCoach" });
   const location = useLocation();
 const [isSaved, setIsSaved] = useState(false);
 // هل عند اللاعب المختار خطة تغذية موجودة أصلاً؟ بتحدد وقت الحفظ نستخدم
 // Create (POST) أو Edit (PATCH) - راجع fetchExistingNutritionPlanFromBackend
 const [hasExistingPlan, setHasExistingPlan] = useState(false);

  const [activePlayers, setActivePlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState("");
  const [programName, setProgramName] = useState("");
  // عدد الأشهر حر (1-12) بدل Dropdown بخيارات ثابتة — نفس تسمية حقل الباك إند number_of_months
  const [numberOfMonths, setNumberOfMonths] = useState("");
  const [note, setNote] = useState("");

  const [openLibrary, setOpenLibrary] = useState(false);
  const [targetMealId, setTargetMealId] = useState(null);

  const [selectedWeek, setSelectedWeek] = useState(1);
  const [selectedDay, setSelectedDay] = useState(1);



  // هيكلية البرنامج الشاملة (الأسابيع -> الأيام -> 3 وجبات ثابتة)
  const [programWeeks, setProgramWeeks] = useState({});

  // حالة إدارة نافذة الحذف التأكيدية
const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: "",
    message: "",
    namebutton: t("delete"),
    onConfirm: () => {},
  });

 useEffect(() => {
    const loadActivePlayers = async () => {
      const apiResponse = await fetchActivePlayersFromBackend();
      setActivePlayers(mapBackendActivePlayersToLegacyShape(apiResponse));
    };
    loadActivePlayers();
  }, []);





 // دالة تحديد عدد الأسابيع بناءً على عدد الأشهر (4 أسابيع تقريبية لكل شهر)
  const getMaxWeeksAllowed = (months) => {
    const parsedMonths = parseInt(months, 10);
    return Number.isFinite(parsedMonths) && parsedMonths > 0 ? parsedMonths * 4 : 0;
  };

//  توليد 7 أيام  مع 3 وجبات لكل يوم بداخل الأسبوع
const createDefault7DaysWithMeals = () =>
    Array.from({ length: 7 }, (_, dIndex) => ({
      id: dIndex + 1,
      title: `Day ${dIndex + 1}`,
      meals: [
        { id: 1, name: "Meal 1", items: [] },
        { id: 2, name: "Meal 2", items: [] },
        { id: 3, name: "Meal 3", items: [] }
      ]
    }));




// استرجاع خطة اللاعب الحقيقية عند اختياره - GET /api/nutritions/player/<player_id>/plan/
  useEffect(() => {
   if (!selectedPlayer) {
      setProgramName("");
      setNumberOfMonths("");
      setNote("");
      setProgramWeeks({});
      setSelectedWeek(1);
      setSelectedDay(1);
      setHasExistingPlan(false);
      return;
    }

    const loadExistingPlan = async () => {
      const apiResponse = await fetchExistingNutritionPlanFromBackend(selectedPlayer);
      const mapped = mapBackendExistingNutritionPlanToLegacyShape(apiResponse);

      if (mapped.hasPlan) {
        // عدد الأشهر مش جزء من رد شاشة التعديل (المدة ثابتة، ما بتتغير
        // بالتعديل) - بس بنحسب رقم تقريبي محلياً حتى تظهر أزرار الأسابيع
        // بالواجهة (مش بينبعت للباك اند إطلاقاً وقت الحفظ بوضع التعديل)
        const weekNumbers = Object.keys(mapped.programWeeks).map(Number);
        const impliedMonths = weekNumbers.length ? Math.max(1, Math.ceil(Math.max(...weekNumbers) / 4)) : 1;

        setProgramName(mapped.programName);
        setNumberOfMonths(String(impliedMonths));
        setNote(mapped.note);
        setProgramWeeks(mapped.programWeeks);
        setSelectedWeek(1);
        setSelectedDay(1);
        setIsSaved(true); //  نعتبره محفوظ لأنه مطابق للقاعدة حالياً
        setHasExistingPlan(true);
      } else {
        setProgramName("");
        setNumberOfMonths("");
        setNote("");
        setProgramWeeks({});
        setSelectedWeek(1);
        setSelectedDay(1);
        setIsSaved(false);
        setHasExistingPlan(false);
      }
    };
    loadExistingPlan();
  }, [selectedPlayer]);





 //  اختيار اللاعب تلقائيا إذا جاء المدرب من صفحة البروفايل
useEffect(() => {
  if (location.state?.selectedPlayerId && activePlayers.length > 0) {
    const targetId = location.state.selectedPlayerId;
    
    // البحث عن اللاعب القادم من صفحة البروفايل ومطابقته بـ id أو userId
    const matchedPlayer = activePlayers.find(
      (p) => String(p.id) === String(targetId) || String(p.userId) === String(targetId)
    );

    if (matchedPlayer) {
      setSelectedPlayer(matchedPlayer.id); // تحديد المعرف السليم بالقائمة المسدلة
    }
  }
}, [location.state, activePlayers]);


 // معالجة تغيير عدد أشهر البرنامج (حقل حر 1-12) وإنشاء مصفوفة الأسابيع تلقائياً
 const handleMonthsChange = (event) => {
    const rawValue = event.target.value;

    // يسمح بالفراغ أثناء الكتابة، أو رقم صحيح من 1 لـ 12 بس
    if (rawValue !== "" && (!/^\d+$/.test(rawValue) || Number(rawValue) < 1 || Number(rawValue) > 12)) {
      return;
    }

    const maxWeeks = getMaxWeeksAllowed(rawValue);
    const currentMaxWeeks = getMaxWeeksAllowed(numberOfMonths);

  // التحقق: إذا كان يقلل المدة الزمنية
    if (numberOfMonths && maxWeeks < currentMaxWeeks) {
      const confirmDelete = window.confirm(
        t("reduceDurationConfirm")
      );
      if (!confirmDelete) return; // إلغاء العملية والاحتفاظ بالمدة السابقة
    }

    const updatedWeeks = {};
    for (let w = 1; w <= maxWeeks; w++) {
      updatedWeeks[w] = programWeeks[w] || createDefault7DaysWithMeals();
    }

    setNumberOfMonths(rawValue);
    setProgramWeeks(updatedWeeks);
    setSelectedWeek(1); // إعادة تعيين التحديد للأسبوع الأول افتراضياً
    setSelectedDay(1);  // إعادة تعيين اليوم الأول
        setIsSaved(false); //  إعادة تعيين الحالة

  };






  // احتساب المجموع الكلي للماكروز والسعرات 

  const totalWeeks = useMemo(() => {
    return Object.keys(programWeeks).length || getMaxWeeksAllowed(numberOfMonths) || 4;
  }, [programWeeks, numberOfMonths]);

  // احتساب الماكروز والسعرات لليوم المحدد فقط
  const totals = useMemo(() => {
    let protein = 0, fat = 0, carb = 0, kcal = 0, fiber = 0;
    const currentWeekDays = programWeeks[selectedWeek] || [];
    const currentDayObj = currentWeekDays.find((d) => d.id === selectedDay);

    if (currentDayObj && currentDayObj.meals) {
      currentDayObj.meals.forEach((meal) => {
        meal.items.forEach((item) => {
          protein += Number(item.protein) || 0;
          fat += Number(item.fat) || 0;
          carb += Number(item.carb) || 0;
          kcal += Number(item.kcal) || 0;
          fiber += Number(item.fiber) || 0;
        });
      });
    }
    return { protein, fat, carb, kcal, fiber };
  }, [programWeeks, selectedWeek, selectedDay]);






const handleOpenLibrary = (mealId) => {
    setTargetMealId(mealId);
    setOpenLibrary(true);
  };

// إضافة طعام مع دعم التكرار على الأيام والأسابيع المختارة
  const handleSelectFood = (food, selectedDays, selectedWeeks) => {
    const updatedWeeks = { ...programWeeks };

    selectedWeeks.forEach((wNum) => {
      if (!updatedWeeks[wNum]) return;
      updatedWeeks[wNum] = updatedWeeks[wNum].map((day) => {
        if (selectedDays.includes(day.id)) {
          const updatedMeals = day.meals.map((meal) => {
            if (meal.id === targetMealId) {
              return {
                ...meal,
                items: [...meal.items, { ...food, uniqueId: Date.now() + Math.random() }]
              };
            }
            return meal;
          });
          return { ...day, meals: updatedMeals };
        }
        return day;
      });
    });

    setProgramWeeks(updatedWeeks);
    setOpenLibrary(false);
        setIsSaved(false); //  عند إضافة طعام

  };

  // حذف صنف طعام
  const handleDeleteFoodItem = (mealId, uniqueId) => {
 setConfirmDialog({
      open: true,
      title: t("deleteFoodItemTitle"),
      message: t("deleteFoodItemMessage"),
      namebutton: t("delete"),
      onConfirm: () => {


    const updatedWeeks = { ...programWeeks };
    const currentWeekDays = updatedWeeks[selectedWeek] || [];

    updatedWeeks[selectedWeek] = currentWeekDays.map((day) => {
      if (day.id === selectedDay) {
        const updatedMeals = day.meals.map((meal) => {
          if (meal.id === mealId) {
            return {
              ...meal,
              items: meal.items.filter((item) => item.uniqueId !== uniqueId)
            };
          }
          return meal;
        });
        return { ...day, meals: updatedMeals };
      }
      return day;
    });

    setProgramWeeks(updatedWeeks);
     setIsSaved(false); //  عند حذف طعام
  setConfirmDialog((prev) => ({ ...prev, open: false })); // إغلاق المودال بعد التأكيد

   },
    });
  };

  // حفظ البرنامج
  const handleSaveProgram = async () => {
    if (!selectedPlayer || !programName.trim() || !numberOfMonths) {
      alert(t("fillFieldsAlert"));
      return;
    }

    // تحويل الهيكل الداخلي (object مفهرس برقم الأسبوع) لشكل array صريح.
    // شكل حقول الطعام/الوجبة يختلف شوي بين Create وEdit بالباك اند (راجع
    // MealFoodInputSerializer مقابل UpdateMealFoodInputSerializer) - بوضع
    // Edit، backendId (لو موجود) بينبعت كـ id حتى الباك اند يعرف يحدّث
    // العنصر الموجود بدل ما ينشئ وحد جديد مكرر.
    const weeksForApi = Object.keys(programWeeks)
      .map(Number)
      .sort((a, b) => a - b)
      .map((weekNum) => ({
        number_week: weekNum,
        days: programWeeks[weekNum].map((day) => ({
          number_day: day.id,
          meals: day.meals.map((meal) => ({
            ...(hasExistingPlan && meal.backendId ? { id: meal.backendId } : {}),
            meal_number: meal.id,
            name: meal.name,
            // name اسم الطعام صار مقبول بـ MealFoodInputSerializer (حقل جديد
            // بالباك اند - راجع nutritions/models.py، MealFood.name) - قرار
            // 2026-08-16 لسد فجوة كانت موجودة (اسم الطعام ما كان بينحفظ إطلاقاً)
            foods: meal.items.map((item) =>
              hasExistingPlan
                ? {
                    ...(item.backendId ? { id: item.backendId } : {}),
                    food_id: item.id,
                    name: item.name,
                    size: item.size,
                    kcal: item.kcal,
                    protein: item.protein,
                    carb: item.carb,
                    fat: item.fat,
                    fiber: item.fiber,
                  }
                : {
                    id: item.id,
                    name: item.name,
                    size: item.size,
                    kcal: item.kcal,
                    protein: item.protein,
                    carb: item.carb,
                    fat: item.fat,
                    fiber: item.fiber,
                  }
            ),
          })),
        })),
      }));

    // الإرسال الحقيقي للباك اند: Edit (PATCH) لو عند اللاعب خطة موجودة
    // أصلاً، وإلا Create (POST) عادي. لو رفض (مثلاً اللاعب ما عندو اشتراك
    // نشط) نوقف هون ونعرض السبب.
    const result = hasExistingPlan
      ? await sendNutritionPlanEditToBackend(selectedPlayer, { name: programName, note, weeks: weeksForApi })
      : await sendNutritionProgramToBackend({
          playerId: selectedPlayer,
          name: programName,
          number_of_months: Number(numberOfMonths),
          note,
          weeks: weeksForApi,
        });

    if (!result.ok) {
      alert(result.message);
      return;
    }

    // نحدّث الحالة مباشرة من رد الباك اند (فيه الـ id الحقيقية لأي وجبة/طعام
    // جديد انضاف هلق) بدل ما نعتمد على أي شي محلي
    setProgramWeeks(mapBackendNutritionWeeksToLegacyShape(result.plan.weeks));
    setHasExistingPlan(true);
    setIsSaved(true); // تحويل أداء الزر إلى شارة تم الحفظ بنجاح
  };

  if (activePlayers.length === 0) {
    return (
      <NutritionContainer sx={{ minHeight: "70vh", justifyContent: "center", alignItems: "center" }}>
        <EmptyStateCard>
          <Typography variant="h5" fontWeight="bold" color="text.text1">
            {t("noPlayersTitle")}
          </Typography>
        </EmptyStateCard>
      </NutritionContainer>
    );
  }

  const activeDaysList = programWeeks[selectedWeek] || [];
  const currentDayObj = activeDaysList.find((d) => d.id === selectedDay) || activeDaysList[0] || { meals: [] };




  return (
    <NutritionContainer>
      {/* أدوات التحكم  */}
      <ControlsCard>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", mb: 3 }}>
          <Box>
            <Typography variant="h5" fontWeight="bold" color="text.text1">{t("pageTitle")}</Typography>
            <Typography variant="caption" color="text.text3">{t("pageSubtitle")}</Typography>
          </Box>


  <Box sx={{ minWidth: "160px", display: "flex", justifyContent: "flex-end" }}>
            {isSaved ? (
              <SavedBadge>
                {t("successfullySaved")}{" "}
                <CheckIcon sx={{ fontSize: 18, color: theme.palette.aprove }} />
              </SavedBadge>
            ) : (
              <Button
                variant="contained"
                onClick={handleSaveProgram}
                sx={{ height: "40px", px: 4, borderRadius: "10px", fontWeight: "bold", textTransform: "none" }}
              >
                {t("saveProgram")}
              </Button>
            )}
          </Box>


        </Box>

        <Stack direction={{ xs: "column", md: "row" }} spacing={3} sx={{ mt: 2 }}>
          <Box sx={{ flex: 1 }}>
            <ControlLabel>{t("player")}</ControlLabel>
            <FormControl fullWidth size="small">
              <Select
                value={selectedPlayer}
                onChange={(e) => setSelectedPlayer(e.target.value)}
                displayEmpty
                renderValue={(selected) => {
                  if (!selected) return <span style={{ opacity: 0.6 }}>{t("selectPlayer")}</span>;
                  return activePlayers.find((p) => p.id === selected)?.name;
                }}
              >
                {activePlayers.map((p) => (
                  <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box sx={{ flex: 1 }}>
            <ControlLabel>{t("programName")}</ControlLabel>
            <TextField
              fullWidth
              size="small"
              placeholder={t("programNamePlaceholder")}
              value={programName}
              onChange={(e) => setProgramName(e.target.value)}
            />
          </Box>

{/* حقل اختيار مدة البرنامج */}

          <Box sx={{ flex: 1 }}>
            <ControlLabel>{t("durationMonths")}</ControlLabel>
            <TextField
              fullWidth
              size="small"
              placeholder="1-12"
              value={numberOfMonths}
              onChange={handleMonthsChange}
              disabled={hasExistingPlan}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <Typography variant="caption" sx={{ color: "text.text3", fontWeight: "bold" }}>
                      {t("months")}
                    </Typography>
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        </Stack>

{/* Note */}
 <Box sx={{ width: "100%", mt: 3 }}>
          <ControlLabel>{t("noteForPlayer")}</ControlLabel>
          <TextField
            fullWidth
            size="small"
            placeholder={t("notePlaceholder")}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Box>
      </ControlsCard>


      {/* تبويبات الأسابيع */}
      {numberOfMonths && (
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5, color: "text.text1" }}>{t("selectWeek")}</Typography>
          <WeeksContainer>
            {Array.from({ length: totalWeeks }, (_, i) => i + 1).map((wNum) => (
              <WeekButton key={wNum} active={selectedWeek === wNum} onClick={() => setSelectedWeek(wNum)}>
                {t("week", { num: wNum })}
              </WeekButton>
            ))}
          </WeeksContainer>
        </Box>
      )}

      {/* تبويبات الأيام الـ 7 */}

{numberOfMonths && (
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5, color: "text.text1" }}>{t("selectDay")}</Typography>
          <DaysContainer>
            {activeDaysList.map((day) => (
              <DayButton key={day.id} active={selectedDay === day.id} onClick={() => setSelectedDay(day.id)}>
                {day.title}
              </DayButton>
            ))}
          </DaysContainer>
        </Box>
      )}



  {/* شريط الماكروز */}

   {numberOfMonths && (
    
      <MacrosSimulatorBar>
        <SimulatorSegment colorType="protein">
          <Typography variant="body2" fontWeight="bold">{t("proteinKcal", { kcal: Number((totals.protein * 4).toFixed(1)) })}</Typography>
          <Typography variant="h5" fontWeight="bold" sx={{ mt: 0.5 }}>{t("gramsValue", { value: Number((totals.protein).toFixed(1)) })}</Typography>
        </SimulatorSegment>
        <SimulatorSegment colorType="fat">
          <Typography variant="body2" fontWeight="bold">{t("fatKcal", { kcal: Number((totals.fat * 9).toFixed(1)) })}</Typography>
          <Typography variant="h5" fontWeight="bold" sx={{ mt: 0.5 }}>{t("gramsValue", { value: Number((totals.fat).toFixed(1)) })}</Typography>
        </SimulatorSegment>
        <SimulatorSegment colorType="carb">
          <Typography variant="body2" fontWeight="bold">{t("carbKcal", { kcal: Number((totals.carb * 4).toFixed(1)) })}</Typography>
          <Typography variant="h5" fontWeight="bold" sx={{ mt: 0.5 }}>{t("gramsValue", { value: Number((totals.carb).toFixed(1)) })}</Typography>
        </SimulatorSegment>
        <SimulatorSegment colorType="fiber">
          <Typography variant="body2" fontWeight="bold">{t("fiber")}</Typography>
          <Typography variant="h5" fontWeight="bold" sx={{ mt: 0.5 }}>{t("gramsValue", { value: Number((totals.fiber).toFixed(1)) })}</Typography>
        </SimulatorSegment>
        <SimulatorSegment colorType="kcal">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box>
              <Typography variant="h4" fontWeight="bold" sx={{ lineHeight: 1 }}>{totals.kcal}</Typography>
              <Typography variant="caption" sx={{ opacity: 0.8, fontWeight: "bold" }}>{t("kcal")}</Typography>
            </Box>
            <LocalFireDepartmentIcon sx={{ fontSize: 32 }} />
          </Stack>
        </SimulatorSegment>
      </MacrosSimulatorBar>

      )}








      {/* عرض الـ 3 وجبات الثابتة لليوم المحدد */}
      {numberOfMonths && (
        <Card sx={{ p: 4, borderRadius: "24px", border: `1px solid ${theme.palette.divider}`, bgcolor: "background.paper" }}>
          <Typography variant="h4" fontWeight="bold" sx={{ mb: 4, color: "text.text1" }}>
            {currentDayObj.title} ({t("week", { num: selectedWeek })})
          </Typography>

  <Stack direction={{ xs: "column", md: "row" }} spacing={3} sx={{ width: "100%" }}>
    {currentDayObj.meals.map((meal) => (
              <MealCard key={meal.id}>
                <Box>
                  <Typography variant="h5" fontWeight="bold" textAlign="center" mb={2} color="text.text1">
                    {meal.name}
                  </Typography>

                  <TableContainer component={Paper} elevation={0} sx={{ maxHeight: "250px", overflowY: "auto", bgcolor: "transparent" }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableHeaderCell>{t("foodItem")}</TableHeaderCell>
                          <TableHeaderCell align="center">{t("size")}</TableHeaderCell>
                          <TableHeaderCell align="center">{t("kcal")}</TableHeaderCell>
                          <TableHeaderCell align="center">{t("pro")}</TableHeaderCell>
                          <TableHeaderCell align="center">{t("carb")}</TableHeaderCell>
                          <TableHeaderCell align="center">{t("fat")}</TableHeaderCell>
                          <TableHeaderCell align="center">{t("fiber")}</TableHeaderCell>
                          <TableHeaderCell></TableHeaderCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {meal.items.map((item) => (
                          <TableRow key={item.uniqueId}>
                            <TableBodyCell>{item.name}</TableBodyCell>
                            <TableBodyCell align="center">{item.size}</TableBodyCell>
                            <TableBodyCell align="center">{item.kcal}</TableBodyCell>
                            <TableBodyCell align="center">{item.protein}</TableBodyCell>
                            <TableBodyCell align="center">{item.carb}</TableBodyCell>
                            <TableBodyCell align="center">{item.fat}</TableBodyCell>
                            <TableBodyCell align="center">{item.fiber}</TableBodyCell>
                            <TableBodyCell align="center">
                              <IconButton size="small" onClick={() => handleDeleteFoodItem(meal.id, item.uniqueId)}>
                                <CloseIcon sx={{ fontSize: 14, color: "text.text3" }} />
                              </IconButton>
                            </TableBodyCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>

                <DashedButton onClick={() => handleOpenLibrary(meal.id)} disabled={!selectedPlayer}>
                  {t("addItem")} <AddIcon sx={{ fontSize: 18 }} />
                </DashedButton>
              </MealCard>
            ))}
          </Stack>
        </Card>
      )}


      <AddFoodModal
        open={openLibrary}
        onClose={() => setOpenLibrary(false)}
        onSelectFood={handleSelectFood}
      />
          {/* نافذة التاكيد */}
         <ConfirmModal
        open={confirmDialog.open}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, open: false }))}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        namebutton={confirmDialog.namebutton || t("delete")}
      />
    </NutritionContainer>
  );
};

export default NutiritionProgramCoach;
