import React, { useState, useEffect , useMemo} from "react";
import { Box, Card, Typography, Button, MenuItem, Select, FormControl, Stack, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
// دالة حساب حالة الغياب/الراحة لكل يوم - نسخة فرونت مطابقة لخوارزمية الباك اند
import {
  computeWorkoutDayStatuses,
  fetchWorkoutProfileFromBackend,
  mapBackendWorkoutProfileToLegacyShape,
} from "../player/playerlayout/workout/api-Workout";
import { useNavigate, useOutletContext } from "react-router-dom";
import LocalCafeIcon from "@mui/icons-material/LocalCafe";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import CancelIcon from "@mui/icons-material/Cancel";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { useTranslation } from "react-i18next";

const FlexTableRow = ({ children, isHeader }) => {
  const theme = useTheme();
  return (
    <Box sx={{
      display: "flex",
      width: "100%",
      py: 1.5,
      borderBottom: isHeader ? `2px solid ${theme.palette.divider}` : `1px solid ${theme.palette.divider}`,
      alignItems: "center",
      textAlign: "center",
    }}>
      {children}
    </Box>
  );
};


// شارة صغيرة بتعرض حالة اليوم لما يكون "غياب" (truant - رصيد الراحة خلص)
// أو "رصيد راحة مستهلك" (grace_used - استخدم يوم راحة بدل الغياب الحقيقي).
// الأحمر (theme.palette.reject) نفس اللون المستخدم بجدول التغذية لـ"Unchecked"
// حتى يبقى نمط الألوان موحّد بكل التطبيق.
const DayStatusBadge = ({ status, theme }) => {
  const { t } = useTranslation("translation", { keyPrefix: "workoutsTab" });
  if (status === "truant") {
    return (
      <Stack direction="row" spacing={0.6} alignItems="center" sx={{ bgcolor: alpha(theme.palette.reject, 0.12), px: 1.4, py: 0.5, borderRadius: "8px" }}>
        <CancelIcon sx={{ fontSize: 16, color: theme.palette.reject }} />
        <Typography variant="caption" fontWeight="bold" sx={{ color: theme.palette.reject }}>{t("missed")}</Typography>
      </Stack>
    );
  }
  if (status === "grace_used") {
    return (
      <Stack direction="row" spacing={0.6} alignItems="center" sx={{ bgcolor: alpha(theme.palette.pending, 0.12), px: 1.4, py: 0.5, borderRadius: "8px" }}>
        <WarningAmberIcon sx={{ fontSize: 16, color: theme.palette.pending }} />
        <Typography variant="caption" fontWeight="bold" sx={{ color: theme.palette.pending }}>{t("restDayUsed")}</Typography>
      </Stack>
    );
  }
  return null;
};


const ExerciseTable = ({ ex }) => {
  const { t } = useTranslation("translation", { keyPrefix: "workoutsTab" });
  return (
  <Box sx={{ mb: 4 }}>
    <FlexTableRow isHeader={true}>
      <Box sx={{ width: "10%", textAlign: "center" }}><Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colSet")}</Typography></Box>
      <Box sx={{ width: "45%", textAlign: "left", pl: 2 }}><Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colWeight")}</Typography></Box>
      <Box sx={{ width: "35%", textAlign: "left" }}><Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colReps")}</Typography></Box>
      <Box sx={{ width: "10%", textAlign: "center" }}><Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colStatus")}</Typography></Box>
    </FlexTableRow>

    {Array.from({ length: parseInt(ex.sets, 10) || 0 }).map((_, i) => {
      const setNum = i + 1;
        const targetSetData = ex.loggedSets?.[setNum] || {};
      const loggedRep = targetSetData.reps;
      const loggedWeight = targetSetData.weight;
      

      
        const isSetDone = Boolean(
        loggedRep !== undefined && loggedRep !== null && String(loggedRep).trim() !== "" &&
        loggedWeight !== undefined && loggedWeight !== null && String(loggedWeight).trim() !== ""
      );


      return (
        <FlexTableRow key={setNum} isHeader={false}>
          <Box sx={{ width: "10%", textAlign: "center" }}><Typography sx={{ fontWeight: "bold", color: "text.text1" }}>{setNum}</Typography></Box>
          <Box sx={{ width: "45%", textAlign: "left", pl: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: "text.text1" }}>
             {isSetDone ? t("weightKg", { value: loggedWeight }) : ex.weight}
            </Typography>
          </Box>
          <Box sx={{ width: "35%", textAlign: "left" }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: "text.text1" }}>
               {isSetDone ? t("repsCount", { value: loggedRep }) : t("repsCount", { value: ex.reps })}

                 </Typography>
          </Box>
          <Box sx={{ width: "10%", display: "flex", justifyContent: "center", alignItems: "center" }}>
             {isSetDone ? (
              <CheckCircleIcon sx={{ fontSize: 22, color: "success.main" }} />
            ) : (
              <RadioButtonUncheckedIcon sx={{ fontSize: 22, color: "divider", opacity: 0.6 }} />
            )}
          </Box>
        </FlexTableRow>
      );
    })}
  </Box>
  );
};




const WorkoutsTab = ({ player, isCoach }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "workoutsTab" });

  const outlet = useOutletContext() || {};
  const playerData = player || outlet.playerData

  const navigate = useNavigate();


// حفظ البيانات الإجمالية
  const [program, setProgram] = useState(null);
  const [logs, setLogs] = useState([]);


  const [selectedWeek, setSelectedWeek] = useState(1);
  const [selectedDay, setSelectedDay] = useState(1);
  const [viewFull, setViewFull] = useState(false);




  useEffect(() => {
    const loadWorkoutProfile = async () => {
      if (!player?.id) return;
      const apiResponse = await fetchWorkoutProfileFromBackend(player.id);
      const mapped = mapBackendWorkoutProfileToLegacyShape(apiResponse, player.id);
      setProgram(mapped.program);
      setLogs(mapped.logs);
    };
    loadWorkoutProfile();
  }, [player?.id]);

  const totalWeeks = program ? Object.keys(program.schedule).length : 0;

// حساب حالة الغياب/الراحة لكل يوم بكامل البرنامج (مفتاحها "week-dayId")
  const dayStatusMap = useMemo(() => computeWorkoutDayStatuses(program, logs), [program, logs]);

// معالجة وفلترة الأيام الـ
 const daysInActiveWeek = useMemo(() => {
    if (!program) return [];
    const weekSchedule = program.schedule[selectedWeek] || [];

    return weekSchedule.map((day) => {
  
      




 //  البحث عن سجل اليوم بالكامل (حسب الأسبوع ومعرّف اليوم day.id)
    const dayLog = logs.find(
      (log) => 
        Number(log.week) === Number(selectedWeek) && 
        String(log.dayId) === String(day.id)
    );








      const isRest = day.items.length === 0 || (day.items.length === 1 && day.items[0].name === "Rest");

      // حالة اليوم (rest/planned/continue/complete/grace_used/truant) محسوبة
      // مسبقاً بـ dayStatusMap فوق - بس نطابقها هون برقم الأسبوع ومعرّف اليوم
      const dayStatus = dayStatusMap[`${selectedWeek}-${day.id}`] || null;

      return {
        ...day,
        isRest,
        dayStatus,

        items: day.items.map((item) => {
               const loggedSetsForThisExercise = dayLog?.loggedSets?.[item.id] || null;

 // هل تم إكمال التمرين؟ (إذا وجدت مجموعات مسجلة)
     const hasValidLogs = loggedSetsForThisExercise && Object.values(loggedSetsForThisExercise).some(set => set?.reps || set?.weight);

        return {
          ...item,
          isCompleted: hasValidLogs,
        loggedSets: hasValidLogs ? loggedSetsForThisExercise : null,
        // notes صارت مفهرسة لكل تمرين لحاله (dayLog.notes[exerciseId])، مش نص
        // واحد مشترك لكل اليوم - نفس التعديل يلي صار بـ ActiveWorkoutSession.jsx
        notes: dayLog?.notes?.[item.id] || ""

          };
        })
      };
    });
  }, [program, logs, selectedWeek, dayStatusMap]);


// فلترة  كارت اليوم الواحد 



 const activeSingleDay = useMemo(() => {
    return daysInActiveWeek.find((d) => Number(d.id) === Number(selectedDay));
  }, [daysInActiveWeek, selectedDay]);

// نص/لون حالة تمرين ما - إذا اليوم كلو صار Missed/Rest Day Used وهاد التمرين
// بالذات ما تسجل، منعرضه بنفس اللون بدل "Pending" المحايدة العادية
  const getExerciseStatusLabel = (ex) => {
    if (ex.isCompleted) return t("completedWorkout");
    if (activeSingleDay?.dayStatus === "truant") return t("missed");
    if (activeSingleDay?.dayStatus === "grace_used") return t("restDayUsed");
    return t("pending");
  };

  const getExerciseStatusColor = (ex) => {
    if (ex.isCompleted) return "text.text3";
    if (activeSingleDay?.dayStatus === "truant") return theme.palette.reject;
    if (activeSingleDay?.dayStatus === "grace_used") return theme.palette.pending;
    return "text.text3";
  };



if (!program) {
    return (
      <Card sx={{ p: 6, textAlign: "center", borderRadius: "24px", boxShadow: theme.palette.boxShadow.MuiCard }}>
        <Typography variant="h5" color="text.text1" fontWeight="bold">
          {isCoach ? t("noWorkoutCoach") : t("noWorkoutPlayer")}
        </Typography>
        <Typography color="text.text3" sx={{ mt: 1, mb: isCoach ? 3 : 0 }}>
          {isCoach
            ? t("noWorkoutCoachSub")
            : t("noWorkoutPlayerSub")}
        </Typography>

        {/* زر إنشاء برنامج تدريبي للمدرب */}
        {isCoach && (
          <Button
            variant="contained"
            onClick={() => navigate("/coachlayout/create-program", { state: { selectedPlayerId: playerData?.userId || playerData?.id } })}
            sx={{ borderRadius: "12px", px: 4, py: 1.2, fontWeight: "bold", textTransform: "none" }}
          >
            {t("createWorkoutPlan")}
          </Button>
        )}
      </Card>
    );
  }



  return (
    <Stack spacing={4} sx={{ width: "100%" }}>

{/* الفلاتر والاختيار*/}
<Card sx={{ p: 3, borderRadius: "20px", border: `1px solid ${theme.palette.divider}`, bgcolor: "background.paper", boxShadow: "none", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 3, width: "100%", boxSizing: "border-box" }}>
        <Stack direction="row" spacing={3} sx={{ flexGrow: 1 }}>
          {/* فلتر اختيار الأسبوع */}
          <Box sx={{ minWidth: "150px" }}>
            <Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3", display: "block", mb: 1 }}>{t("selectWeek")}</Typography>
            <FormControl fullWidth size="small">
             <Select value={selectedWeek} onChange={(e) => setSelectedWeek(e.target.value)} sx={{ borderRadius: "10px" }}>

              {Array.from({ length: totalWeeks }).map((_, i) => (
                  <MenuItem key={i + 1} value={i + 1}>{t("week", { num: i + 1 })}</MenuItem>
                ))}


                  </Select>
            </FormControl>
          </Box>

       {/* فلتر اليوم (يتم تعطيله تلقائياً في حال تفعيل عرض التقويم الكامل لعدم الحاجة له) */}
     <Box sx={{ minWidth: "150px", opacity: viewFull ? 0.5 : 1, transition: "0.2s" }}>
            <Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3", display: "block", mb: 1 }}>{t("selectDay")}</Typography>
            <FormControl fullWidth size="small" disabled={viewFull}>
              <Select value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)} sx={{ borderRadius: "10px" }}>
                 {daysInActiveWeek.map((day) => (
                  <MenuItem key={day.id} value={day.id}>{day.title}</MenuItem>
                ))}


              </Select>
            </FormControl>
          </Box>
        </Stack>


{/* زر التحويل للتقويم الكامل */}
     <Button 
          startIcon={<CalendarTodayIcon />} 
          onClick={() => setViewFull(!viewFull)}
          sx={{ fontWeight: "bold", textTransform: "none", color: "primary.main", marginLeft: "auto", fontSize: "0.85rem" }}
        >
          {viewFull ? t("showSelectedDayOnly") : t("viewFullCalendar")}
        </Button>
      </Card>



{/* كرت خطة التمارين الفعلي المفلتر لليوم والأسبوع المختارين */}

  {!viewFull ? (

 <Card sx={{ p: 4, borderRadius: "24px", border: `1px solid ${theme.palette.divider}`, bgcolor: "background.paper", boxShadow: "none" }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4, flexWrap: "wrap", gap: 1.5 }}>
            <Typography variant="h5" fontWeight="bold" sx={{ color: "text.text1" }}>
              {activeSingleDay?.isRest
                ? t("restTitle", { title: activeSingleDay.title })
                : t("workoutTitle", { title: activeSingleDay?.title || t("workoutFallback") })} {t("weekSuffix", { num: selectedWeek })}
            </Typography>
            <DayStatusBadge status={activeSingleDay?.dayStatus} theme={theme} />
          </Stack>

 {!activeSingleDay || activeSingleDay.isRest ? (
            <Box sx={{ py: 6, textAlign: "center" }}>
              <Typography variant="body1" sx={{ color: "text.text3", fontStyle: "italic" }}>
                {t("restDayEnjoy")}
              </Typography>
            </Box>
          ) : (


          <Stack spacing={4}>
 {activeSingleDay.items.map((ex) => (
              <Box key={ex.id}>
                {/* ترويسة التمرين  */}


 <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2, width: "100%" }}>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box sx={{ bgcolor: theme.palette.sidebar.itemActiveBg, color: "primary.main", p: 1.2, borderRadius: "10px", display: "flex" }}>
                      <FitnessCenterIcon sx={{ fontSize: 18 }} />
                    </Box>
                    <Typography variant="subtitle1" fontWeight="bold" sx={{ color: "text.text1" }}>{ex.name}</Typography>
                  </Stack>
                  <Typography variant="caption" sx={{ color: getExerciseStatusColor(ex), fontWeight: "bold" ,ml :1}}>
                    {getExerciseStatusLabel(ex)}
                  </Typography>
                </Stack>
 <ExerciseTable ex={ex} />
 

 {ex.notes && (
   <Typography variant="body2" sx={{ color: "text.text3", fontStyle: "italic", mt: 1, mb: 2, pl: 1, fontSize: "0.85rem" }}>
     {t("notes", { notes: ex.notes })}
   </Typography>
 )}











                </Box>
              ))}
            </Stack>
          )}
        </Card>
      ) : (
        //  شاشة التقويم الكامل 
        <Stack spacing={3}>
                      {daysInActiveWeek.map((day) => (
            <Card key={day.id} sx={{ p: 4, borderRadius: "24px", border: `1px solid ${theme.palette.divider}`, bgcolor: "background.paper", boxShadow: "none" }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3, flexWrap: "wrap", gap: 1.5 }}>
                <Typography variant="h5" fontWeight="bold" sx={{ color: "text.text1" }}>{day.title}</Typography>
                <DayStatusBadge status={day.dayStatus} theme={theme} />
              </Stack>

              {day.isRest ? (
                //  كارت تصفية يوم الراحة  ☕
                <Box sx={{ p: 3, borderRadius: "16px", border: "1px dashed", borderColor: "divider", bgcolor: "action.hover", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <LocalCafeIcon sx={{ color: "text.text3", fontSize: 24 }} />
                    <Box>
                      <Typography variant="subtitle2" fontWeight="bold">{t("activeRecovery")}</Typography>
                      <Typography variant="caption" color="text.text3">{t("restEssentialMuscle")}</Typography>
                    </Box>
                  </Box>
                  <Typography variant="caption" fontWeight="bold" color="text.text3">{t("restDayBadge")}</Typography>
                </Box>
              ) : (
                // عرض التمارين لليوم المختار بداخل الـ Calendar
                <Stack spacing={3}>
                            {day.items.map((ex) => (
                    <Box key={ex.id}>
                      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                        <Box sx={{ bgcolor: theme.palette.sidebar.itemActiveBg, color: "primary.main", p: 1, borderRadius: "8px", display: "flex" }}>
                          <FitnessCenterIcon sx={{ fontSize: 16 }} />
                        </Box>
                        <Typography variant="subtitle2" fontWeight="bold">{ex.name}</Typography>
                      </Stack>
                      <ExerciseTable ex={ex} />

                       {ex.notes && (
   <Typography variant="body2" sx={{ color: "text.text3", fontStyle: "italic", mt: 1, mb: 3, pl: 1, fontSize: "0.85rem" }}>
     {t("notes", { notes: ex.notes })}

                    </Typography>
                  )}
                    </Box>
                  ))}
                </Stack>
              )}
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  );
};




export default WorkoutsTab
