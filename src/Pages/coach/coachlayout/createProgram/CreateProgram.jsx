import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  Typography,
  Button,
  FormControl,
  MenuItem,
  Select,
  Grid,
  TextField,
  IconButton,
  styled,
  alpha,
  useTheme,
  Stack,
  InputAdornment,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  fetchActivePlayersFromBackend,
  mapBackendActivePlayersToLegacyShape,
  resetPlayerDayProgress,
  checkPlayerDayProgress,
  sendProgramToBackend,
  fetchExistingProgramFromBackend,
  mapBackendExistingProgramToLegacyShape,
  sendProgramEditToBackend,
  mapBackendWeeksToLegacyShape,
} from "./api-CreateProgram";

import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutlined";

import ExerciseLibraryModal from "./componCreateProgramme/ExerciseLibraryModal";
import ExerciseDetailsModal from "./componCreateProgramme/ExerciseDetailsModal";
import ConfirmModal from "../../../component/ConfirmModal";


const CreateProgramContainer = styled(Box)(({ theme }) => ({
  width: "100%",
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(4),
}));

const ControlsCard = styled(Card)(({ theme }) => ({
  borderRadius: "20px",
  padding: theme.spacing(3, 4),
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: "none",
  boxSizing: "border-box",

  justifyContent: "space-between",

  alignItems: "flex-end", //  محاذاة العناصر من الأسفل ليتساوى الزر مع الحقول
  display: "flex",
  flexDirection: "row",
  gap: theme.spacing(3),
  width: "100%",
  marginBottom: theme.spacing(4),
  // لجعل الواجهة متجاوبة في الشاشات الصغيرة (تصبح المربعات تحت بعضها)
  [theme.breakpoints.down("md")]: {
    flexDirection: "column",
  },
}));

const ControlLabel = styled(Typography)(({ theme }) => ({
  fontSize: "0.85rem",
  fontWeight: 700,
  width: "auto",
  color: theme.palette.text.text1,
  textTransform: "capitalize",
  marginBottom: theme.spacing(1),
}));

// كرت اليوم الفردي

const DayCard = styled(Card)(({ theme }) => ({
  borderRadius: "20px",
  padding: theme.spacing(3.5),
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: "none",
  // height: "360px",
  height: "450px",

  width: "22rem",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  position: "relative",
  transition: "all 0.2s ease-in-out",
  "&:hover": {
    boxShadow: theme.palette.boxShadow.MuiCard,
    transform: "translateY(-4px)",
  },
}));

const DayHeader = styled(Typography)(({ theme }) => ({
  fontSize: "1.4rem",
  fontWeight: 800,
  color: theme.palette.text.text1,
  textAlign: "center",
  marginBottom: theme.spacing(2),
}));

const WorkoutItemsList = styled(Box)(({ theme }) => ({
  flexGrow: 1,
  overflowY: "auto",
  maxHeight: "260px",
  display: "flex",
  flexDirection: "column",
  gap: "16px",
  paddingRight: "6px",
  marginBottom: "8px",
  "&::-webkit-scrollbar": {
    width: "5px",
  },
  "&::-webkit-scrollbar-thumb": {
    backgroundColor: alpha(theme.palette.divider, 0.4),
    borderRadius: "10px",
  },
  "&::-webkit-scrollbar-thumb:hover": {
    backgroundColor: alpha(theme.palette.divider, 0.6),
  },
}));

// حاوية تمرين اللاعب الفردية
const WorkoutItemContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(1.5),
  paddingBottom: theme.spacing(2),
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

// جدول الأداء الرياضي
const PerformanceTable = styled(Box)(({ theme }) => ({
  display: "flex",
  borderRadius: "12px",
  border: `1px solid ${theme.palette.divider}`,
  overflow: "hidden",
  backgroundColor: theme.palette.background.paper,
  boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.03)",
}));

// حقل رابط فيديو اليوتيوب
const YoutubeInputField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    backgroundColor: theme.palette.sidebar.itemActiveBg,
    "& fieldset": {
      border: "none",
    },
    "& input": {
      padding: "8px 12px 8px 0px",
      fontSize: "0.82rem",
      fontStyle: "italic",
      color: theme.palette.text.text3,
    },
  },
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

//  بطاقة "تم الحفظ بنجاح"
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

// حاوية أزرار الأسابيع
const WeeksContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  
  gap: theme.spacing(1.5),
  marginBottom: theme.spacing(3),
  overflowX: "auto",
  paddingBottom: theme.spacing(1),
  "&::-webkit-scrollbar": {
    height: "6px",
  },
  "&::-webkit-scrollbar-thumb": {
    backgroundColor: alpha(theme.palette.divider, 0.4),
    borderRadius: "10px",
  },
}));

// أزرار اختيار الأسابيع
const WeekButton = styled(Button, {
  shouldForwardProp: (prop) => prop !== "active",
})(({ theme, active }) => ({
  flex:1,
  borderRadius: "12px",
  padding: theme.spacing(1.2, 3),
  fontWeight: "bold",
  fontSize: "0.85rem",
  textTransform: "none",
  minWidth: "120px",
  border: `1px solid ${active ? theme.palette.primary.main : theme.palette.divider}`,
  backgroundColor: active
    ? alpha(theme.palette.primary.main, 0.08)
    : theme.palette.background.paper,
  color: active ? theme.palette.primary.main : theme.palette.text.text1,
  "&:hover": {
    backgroundColor: active
      ? alpha(theme.palette.primary.main, 0.12)
      : alpha(theme.palette.divider, 0.1),
    borderColor: theme.palette.primary.main,
  },
}));

//  المكون  لأعمدة جدول الأداء الرياضي (لمنع التكرار)
const PerformanceCol = ({ label, value }) => (
  <Box
    sx={{
      flex: 1,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      py: 1,
      borderRight: "1px solid",
      borderColor: "divider",
      "&:last-child": { borderRight: "none" },
    }}
  >
    <Typography
      variant="caption"
      sx={{
        fontSize: "0.75rem",
        fontWeight: 700,
        fontStyle: "italic",
        color: "text.text3",
        mb: "4px",
      }}
    >
      {label}
    </Typography>
    <Typography
      sx={{
        fontSize: "0.85rem",
        fontWeight: 700,
        fontStyle: "italic",
        color: "text.text1",
      }}
    >
      {value}
    </Typography>
  </Box>
);

const CreateProgram = () => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "createProgram" });
   const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [activePlayers, setActivePlayers] = useState([]);
  // حالات حفظ البرنامج التدريبي الرئيسي

  const [selectedPlayer, setSelectedPlayer] = useState("");
  const [programName, setProgramName] = useState("");
  // عدد الأشهر حر (1-12) بدل Dropdown بخيارات ثابتة — نفس تسمية حقل الباك إند number_of_months
  const [numberOfMonths, setNumberOfMonths] = useState("");

  // تتبع الأسبوع الحالي النشط للتعديل
  const [selectedWeek, setSelectedWeek] = useState(1);

  // تتبع هيكلية التمرين المقسمة بداخل كل أسبوع
  // الشكل: { 1: [أيام الأسبوع الأول], 2: [أيام الأسبوع الثاني] }
  const [programWeeks, setProgramWeeks] = useState({});

  // حساب إجمالي الأسابيع
  const totalWeeks = Object.keys(programWeeks).length || 4;

  // تتبع حالة مكتبة التمارين المنبثقة
  const [openLibrary, setOpenLibrary] = useState(false);
  const [targetDayId, setTargetDayId] = useState(null);

  // تتبع حالة حفظ البرنامج لمنع التكرار وعرض شارة الحفظ
  const [isSaved, setIsSaved] = useState(false);

  // هل عند اللاعب المختار برنامج موجود أصلاً؟ بتحدد وقت الحفظ نستخدم
  // Create (POST) أو Edit (PATCH) - راجع fetchExistingProgramFromBackend
  const [hasExistingPlan, setHasExistingPlan] = useState(false);

  // تتبع بيانات التمرين المختار حالياً للتعديل وإضافة الوزن والتكرار
  const [openDetailModal, setOpenDetailModal] = useState(false);
  const [pendingExerciseId, setPendingExerciseId] = useState(null);
  const [pendingExerciseName, setPendingExerciseName] = useState("");

  //  حالة  لإدارة نافذة الحذف التأكيدية المنفصلة
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  // 1. جلب قائمة اللاعبين الفعليين (active) الحقيقية المسجلة لدى هذا المدرب
  useEffect(() => {
    const loadActivePlayers = async () => {
      const apiResponse = await fetchActivePlayersFromBackend();
      setActivePlayers(mapBackendActivePlayersToLegacyShape(apiResponse));
      setIsLoading(false);
    };
    loadActivePlayers();
  }, []);

//  اختيار اللاعب تلقائيا ومطابقة معرفه (سواء كان id أو userId) القادم من صفحة البروفايل

 useEffect(() => {
    if (location.state?.selectedPlayerId && activePlayers.length > 0) {
      const targetId = location.state.selectedPlayerId;
      
      // مطابقة الفحص بـ id أو userId
      const matchedPlayer = activePlayers.find(
        (p) => String(p.id) === String(targetId) || String(p.userId) === String(targetId)
      );

      if (matchedPlayer) {
        setSelectedPlayer(matchedPlayer.id); // اختيار اللاعب 
      }
    }
  }, [location.state, activePlayers]);



// جلب وتحميل خطة اللاعب السابقة الحقيقية فور اختياره من القائمة للتعديل
// عليها - GET /api/programs/players/<player_id>/program/
 useEffect(() => {
    if (!selectedPlayer) {
      // تصفير الحقول في حال لم يتم اختيار أي لاعب
      setProgramName("");
      setNumberOfMonths("");
      setProgramWeeks({});
      setSelectedWeek(1);
      setIsSaved(false);
      setHasExistingPlan(false);
      return;
    }

    const loadExistingProgram = async () => {
      const apiResponse = await fetchExistingProgramFromBackend(selectedPlayer);
      const mapped = mapBackendExistingProgramToLegacyShape(apiResponse);

      if (mapped.hasPlan) {
        // عندو برنامج فعلاً - نعبّي الفورم فوراً للتعديل. عدد الأشهر مش
        // جزء من رد شاشة التعديل (المدة ثابتة، ما بتتغير بالتعديل) - بس
        // بنحسب رقم تقريبي محلياً حتى تظهر أزرار الأسابيع بالواجهة (مش
        // بينبعت للباك اند إطلاقاً وقت الحفظ بوضع التعديل).
        const weekNumbers = Object.keys(mapped.programWeeks).map(Number);
        const impliedMonths = weekNumbers.length ? Math.max(1, Math.ceil(Math.max(...weekNumbers) / 4)) : 1;

        setProgramName(mapped.programName);
        setNumberOfMonths(String(impliedMonths));
        setProgramWeeks(mapped.programWeeks);
        setSelectedWeek(1);
        setIsSaved(true); // نعتبره محفوظاً لأنه مطابق للقاعدة حالياً
        setHasExistingPlan(true);
      } else {
        // ما عندو برنامج - نجهّز الحقول فارغة لتأسيس خطة جديدة
        setProgramName("");
        setNumberOfMonths("");
        setProgramWeeks({});
        setSelectedWeek(1);
        setIsSaved(false);
        setHasExistingPlan(false);
      }
    };
    loadExistingProgram();
  }, [selectedPlayer]);













  // دالة توليد 7 أيام افتراضية للأسبوع
  const createDefault7Days = () =>
    Array.from({ length: 7 }, (_, i) => ({
      id: i + 1,
      title: `Day ${i + 1}`,
      items: [],
    }));

  // دالة تحديد عدد الأسابيع بناءً على عدد الأشهر (4 أسابيع تقريبية لكل شهر)
  const getMaxWeeksAllowed = (months) => {
    const parsedMonths = parseInt(months, 10);
    return Number.isFinite(parsedMonths) && parsedMonths > 0 ? parsedMonths * 4 : 0;
  };

  // معالجة تغيير عدد أشهر البرنامج (حقل حر 1-12) وإنشاء مصفوفة الأسابيع تلقائياً
  const handleMonthsChange = (event) => {
    const rawValue = event.target.value;

    // يسمح بالفراغ أثناء الكتابة، أو رقم صحيح من 1 لـ 12 بس
    if (rawValue !== "" && (!/^\d+$/.test(rawValue) || Number(rawValue) < 1 || Number(rawValue) > 12)) {
      return;
    }

    const maxWeeks = getMaxWeeksAllowed(rawValue);
    const currentMaxWeeks = getMaxWeeksAllowed(numberOfMonths);

    // التحقق: إذا كان يقلل المدة الزمنية (مثلاً من شهرين إلى شهر)
    if (numberOfMonths && maxWeeks < currentMaxWeeks) {
      const confirmDelete = window.confirm(
        t("reduceDurationConfirm"),
      );
      if (!confirmDelete) return; // إلغاء العملية والاحتفاظ بالمدة السابقة
    }

    const updatedWeeks = {};
    for (let w = 1; w <= maxWeeks; w++) {
      //  توليد 7 أيام تلقائياً بكل أسبوع
      updatedWeeks[w] = programWeeks[w] || createDefault7Days();
    }

    setNumberOfMonths(rawValue);
    setProgramWeeks(updatedWeeks);
    setSelectedWeek(1); // إعادة تعيين التحديد للأسبوع الأول افتراضياً
    setIsSaved(false);
  };

  // دالة فتح المكتبة وتحديد كارت اليوم المستهدف
  const handleOpenLibrary = (dayId) => {
    setTargetDayId(dayId);
    setOpenLibrary(true);
  };

  // فتح مودال التفاصيل الفرعي المطور بمجرد اختيار التمرين من المكتبة
  const handleSelectFromLibrary = (exerciseId, exerciseName) => {
    setPendingExerciseId(exerciseId);
    setPendingExerciseName(exerciseName);
    setOpenLibrary(false);
    setOpenDetailModal(true); // فتح المودال التفصيلي فوراً
  };

  // إضافة التمرين وتوزيعه بناءً على الأيام والأسابيع المختارة
  const handleConfirmWorkoutDetails = (details) => {
    const { selectedDays, selectedWeeks, ...exerciseDetails } = details;
    // تحديد الأسابيع المشمولة (النشط فقط أو جميع الأسابيع)
    const targetWeeksList =
      selectedWeeks && selectedWeeks.length > 0
        ? selectedWeeks
        : [selectedWeek];

    const updatedProgramWeeks = { ...programWeeks };

    targetWeeksList.forEach((weekNum) => {
      const currentWeekDays =
        updatedProgramWeeks[weekNum] || createDefault7Days();


      //  تصفير وإرجاع حالة الأيام المضافة للـ Pending لأن المدرب أضاف تمارين جديدة فيها
      selectedDays.forEach((dayId) => {
        resetPlayerDayProgress(selectedPlayer, weekNum, dayId);
      });




      updatedProgramWeeks[weekNum] = currentWeekDays.map((day) => {
        // إذا كان رقم اليوم ضمن الأيام المختارة للتكرار
        if (selectedDays.includes(day.id)) {
          const newWorkoutItem = {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            api_id_exercise: pendingExerciseId,
            name: pendingExerciseName,
            sets: exerciseDetails.sets,
            reps: exerciseDetails.reps,
            weight: exerciseDetails.weight,
            youtubeLink: exerciseDetails.youtubeLink,
          };
//  تصفية مصفوفة التمارين وحذف تمرين الراحة "Rest"  وجد قبل إضافة التمرين الحقيقي الجديد

              const cleanedItems = day.items.filter((item) => item.name !== "Rest");


          return {
            ...day,
                    items: [...cleanedItems, newWorkoutItem], 
          };
        }
        return day;
      });
    });

    setProgramWeeks(updatedProgramWeeks);
    setOpenDetailModal(false);
    setIsSaved(false);
  };

  // حذف تمرين محدد من يوم محدد بداخل الأسبوع المحدد الحالي

  const handleDeleteWorkoutItem = (dayId, itemId) => {
//  فحص حالة إنجاز اليوم الحالي للاعب قبل الحذف
      const progressStatus = checkPlayerDayProgress(selectedPlayer, selectedWeek, dayId);


    //  منع الحذف إذا كان اللاعب قد بدأ التمرين أو أكمله بالفعل لمنع ضياع يومياته
    if (progressStatus === "completed" || progressStatus === "in-progress") {
      alert(
        t("deleteBlockedAlert")
      );
      return; // خروج فوري وإلغاء العملية ومنع فتح نافذة التأكيد
    }


    // إذا كان اليوم لم يبدأ بعد، يكمل الكود طبيعياً ويفتح دياجلوج التأكيد
    setConfirmDialog({
      open: true,
      title: t("deleteExerciseTitle"),
      message:
        t("deleteExerciseMessage"),
          namebutton:t("delete")  ,
      onConfirm: () => {
        const currentWeekDays = programWeeks[selectedWeek] || [];
        const updatedDays = currentWeekDays.map((day) => {
          if (day.id === dayId) {
            return {
              ...day,
              items: day.items.filter((item) => item.id !== itemId),
            };
          }

          return day;
        });
        setProgramWeeks({
          ...programWeeks,
          [selectedWeek]: updatedDays,
        });

        setIsSaved(false);
        setConfirmDialog((prev) => ({ ...prev, open: false })); // إغلاق المودال
      },
    });
  };



//  ملء أيام الراحة تلقائياً وحفظ البرنامج


 const executeSaveWithRestDays = async () => {
    const updatedWeeks = { ...programWeeks };

    // المرور على كل الأسابيع والأيام وتعبئة الأيام الفارغة بـ Rest
    Object.keys(updatedWeeks).forEach((weekNum) => {
      updatedWeeks[weekNum] = updatedWeeks[weekNum].map((day) => {
        // إذا كان اليوم لا يحتوي على أي تمارين (فارغ)
        if (!day.items || day.items.length === 0) {
          return {
            ...day,
            items: [
              {
                id: `rest-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                name: "Rest", // اسم التمرين هو راحة
                // sets: "-",
                // reps: "-",
                // weight: "-",
                // youtubeLink: "",
              },
            ],
          };
        }
        return day;
      });
    });

    // تحويل الهيكل الداخلي (object مفهرس برقم الأسبوع) لشكل array متوافق
    // مع عقد الـ API (نفس الشكل لـ Create وEdit، الفرق بس بالـ endpoint
    // وبعض الحقول الإضافية بالـ payload تحت). backendId (لو موجود) بيترسل
    // كـ id - هيك الباك اند بوضع التعديل بيعرف يحدّث التمرين الموجود بدل
    // ما ينشئ وحد جديد مكرر (راجع _sync_day_exercises بالباك اند).
    const weeksForApi = Object.keys(updatedWeeks)
      .map(Number)
      .sort((a, b) => a - b)
      .map((weekNum) => ({
        number_week: weekNum,
        days: updatedWeeks[weekNum].map((day) => ({
          number_day: day.id,
          // يوم الراحة (item.name === "Rest") ما بينبعت كتمرين، فراغ = راحة
          exercises: day.items
            .filter((item) => item.name !== "Rest")
            .map((item) => ({
              ...(item.backendId ? { id: item.backendId } : {}),
              api_id_exercise: item.api_id_exercise,
              // اسم التمرين - لازم يترسل هلق لأنو ProgramDayExerciseInputSerializer
              // بالباك اند صار عندو حقل name إجباري (كان ناقص قبل)
              name: item.name,
              sets: item.sets,
              reps: item.reps,
              weight: item.weight,
              youtubeLink: item.youtubeLink,
            })),
        })),
      }));

    // الإرسال الحقيقي للباك اند: Edit (PATCH) لو عند اللاعب برنامج موجود
    // أصلاً، وإلا Create (POST) عادي. لو رفض (مثلاً اللاعب ما عندو اشتراك
    // نشط) نوقف هون ونعرض السبب.
    const result = hasExistingPlan
      ? await sendProgramEditToBackend(selectedPlayer, { name: programName, weeks: weeksForApi })
      : await sendProgramToBackend({
          playerId: selectedPlayer,
          name: programName,
          number_of_months: Number(numberOfMonths),
          weeks: weeksForApi,
        });

    if (!result.ok) {
      alert(result.message);
      setConfirmDialog((prev) => ({ ...prev, open: false }));
      return;
    }

    // نحدّث الحالة مباشرة من رد الباك اند (فيه الـ id الحقيقية لأي تمرين
    // جديد انضاف هلق) بدل ما نعتمد على أي شي محلي - هيك لو المدرب كمل
    // يعدّل بنفس الجلسة، التمارين الجديدة صارت "موجودة" مش "جديدة" تاني
    setProgramWeeks(mapBackendWeeksToLegacyShape(result.plan.weeks));
    setHasExistingPlan(true);
    setIsSaved(true);

    // إغلاق دياجلوج التأكيد
    setConfirmDialog((prev) => ({ ...prev, open: false }));
  };










  // حفظ البرنامج التدريبي كاملاً متضمناً جدول الأسابيع
  const handleSaveFullProgram = () => {
    if (!selectedPlayer || !programName.trim() || !numberOfMonths) {
      alert(
        t("fillFieldsAlert"),
      );
      return;
    }


// فتح مربع الحوار التأكيدي
    setConfirmDialog({
      open: true,
      title: t("saveProgramTitle"),
      message:
        t("saveProgramMessage"),
    namebutton:t("save") ,
      onConfirm: executeSaveWithRestDays, // تنفيذ التعبئة والحفظ عند الضغط على موافق
    });
  };

  if (isLoading) {
    return null;
  }

  // إذا لم يكن هناك لاعبين نشطين،
  if (activePlayers.length === 0) {
    return (
      <CreateProgramContainer
        sx={{
          minHeight: "70vh",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <EmptyStateCard>
          <Typography
            variant="h5"
            fontWeight="bold"
            sx={{ color: "text.text1" }}
          >
            {t("noPlayersTitle")}
          </Typography>
        </EmptyStateCard>
      </CreateProgramContainer>
    );
  }

  // الحصول على الأيام المرتبطة بالأسبوع الذي حدده المستخدم حالياً
  const activeDaysToShow = programWeeks[selectedWeek] || [];

  return (
    <CreateProgramContainer>
      {/* قسم أزرار التحكم وحقول الإدخال العلوية */}
      <ControlsCard>
        <Stack
          direction="row"
          spacing={3}
          alignItems="flex-end"
          sx={{ flexGrow: 1 }}
        >
          {/* حقل اختيار اللاعب */}
          <Box sx={{ flex: 2 }}>
            <ControlLabel>{t("player")}</ControlLabel>
            <FormControl fullWidth size="small">
              <Select
                value={selectedPlayer}
                onChange={(e) => {
                  setSelectedPlayer(e.target.value);
                  setIsSaved(false);
                }}
                displayEmpty
                renderValue={(selected) => {
                  if (!selected)
                    return <span style={{ opacity: 0.6 }}>{t("selectPlayer")}</span>;
                  return activePlayers.find((p) => p.id === selected)?.name;
                }}
              >
                {activePlayers.map((player) => (
                  <MenuItem key={player.id} value={player.id}>
                    {player.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* حقل اسم البرنامج */}
          <Box sx={{ flex: 2 }}>
            <ControlLabel>{t("programName")}</ControlLabel>
            <TextField
              fullWidth
              size="small"
              placeholder={t("programNamePlaceholder")}
              value={programName}
              onChange={(e) => {
                setProgramName(e.target.value);
                setIsSaved(false);
              }}
            />
          </Box>
          {/* حقل مدة البرنامج بالأشهر (رقم حر من 1 لـ 12، بدل خيارات ثابتة) -
              معطّل بوضع تعديل برنامج موجود: رابط التعديل بالباك اند ما بيقبل
              تغيير المدة ولا إضافة أسابيع جديدة، بس تعديل التمارين جوا
              الأسابيع الموجودة أصلاً */}
          <Box sx={{ flex: 2 }}>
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

          <Box sx={{ flex: 1 }}>
            {isSaved ? (
              <SavedBadge>
                {t("successfullySaved")}{" "}
                <CheckIcon sx={{ fontSize: 18, color: theme.palette.aprove }} />
              </SavedBadge>
            ) : (
              <Button
                variant="contained"
                fullWidth
                disableElevation
                onClick={handleSaveFullProgram}
                sx={{ height: "40px", fontWeight: "bold" }}
              >
                {t("saveProgram")}
              </Button>
            )}
          </Box>
        </Stack>
      </ControlsCard>

      {/* قسم عرض تصفح الأسابيع التفاعلية المضافة حديثاً */}

      {numberOfMonths && (
        <Box >
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 800, mb: 1.5, color: "text.text1" }}
          >
            {t("selectWeekToCustomize")}
          </Typography>

          <WeeksContainer>
            {Object.keys(programWeeks).map((weekNumber) => {
              const weekNum = Number(weekNumber);
              return (
                <WeekButton
                  key={weekNum}
                  active={selectedWeek === weekNum}
                  onClick={() => setSelectedWeek(weekNum)}
                >
                  {t("week", { num: weekNum })}
                </WeekButton>
              );
            })}
          </WeeksContainer>
        </Box>
      )}

      {/* قسم عرض الأيام للأسبوع المختار حالياً */}
      {numberOfMonths && (
        <Grid container spacing={3}>
          {activeDaysToShow.map((day) => (
            <Grid item xs={12} sm={6} md={4} key={day.id}>
              <DayCard>
                <DayHeader>{day.title}</DayHeader>

                <WorkoutItemsList>
                  {day.items.map((item) => (
                    <WorkoutItemContainer key={item.id}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography
                          variant="body1"
                          fontWeight="800"
                          sx={{ color: "text.text1" }}
                        >
                          {item.name}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() =>
                            handleDeleteWorkoutItem(day.id, item.id)
                          }
                        >
                          <CloseIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Stack>

                      <PerformanceTable>
                        <PerformanceCol label={t("sets")} value={item.sets} />
                        <PerformanceCol label={t("reps")} value={item.reps} />
                        <PerformanceCol label={t("weight")} value={item.weight} />
                      </PerformanceTable>

                      <YoutubeInputField
                        fullWidth
                        size="small"
                        placeholder={t("youtubeLinkPlaceholder")}
                        value={item.youtubeLink || ""}
                        disabled
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <PlayCircleOutlineIcon
                                sx={{
                                  color: theme.palette.primary.main,
                                  width: 18,
                                  height: 18,
                                  ml: 0.5,
                                }}
                              />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </WorkoutItemContainer>
                  ))}
                </WorkoutItemsList>

                <DashedButton onClick={() => handleOpenLibrary(day.id)}>
                  {t("addItem")} <AddIcon sx={{ fontSize: 18 }} />
                </DashedButton>
              </DayCard>
            </Grid>
          ))}
        </Grid>
      )}

      {/* نافذة التمارين */}
      <ExerciseLibraryModal
        open={openLibrary}
        onClose={() => setOpenLibrary(false)}
        onSelect={handleSelectFromLibrary}
      />
      {/* تفاصيل التمرين */}
      <ExerciseDetailsModal
        open={openDetailModal}
        onClose={() => setOpenDetailModal(false)}
        exerciseName={pendingExerciseName}
        targetDayId={targetDayId}
        currentWeek={selectedWeek}
        totalWeeks={totalWeeks}
        onSave={handleConfirmWorkoutDetails}
      />

      {/* نافذة التاكيد */}
      <ConfirmModal
        open={confirmDialog.open}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, open: false }))}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        namebutton={confirmDialog.namebutton || t("confirm")}
      />
    </CreateProgramContainer>
  );
};

export default CreateProgram;
