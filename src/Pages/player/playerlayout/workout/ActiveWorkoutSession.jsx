import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Stack,
  Button,
  Card,

  TextField,

  useTheme,
  Chip,
DialogContent,
DialogActions ,
alpha,
  styled,Dialog
} from "@mui/material";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";

import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import SaveIcon from "@mui/icons-material/Save";

import { sendWorkoutCompletionToBackend } from "./api-Workout";
import { useTranslation } from "react-i18next";
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import noVideoPlaceholder from "../../../../assets/images/exercise-no-video-placeholder.svg";

//  دالة مساعدة لاستخراج صورة الفيديو من رابط يوتيوب تلقائياً
const getYoutubeThumbnail = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    return "https://img.youtube.com/vi/" + match[2] + "/hqdefault.jpg"; // ✅ دمج نصي عادي وسليم 100%
  }
  return null;
};


// مكون الإدخال الدائري


const LogInput = styled(TextField)(({ theme }) => ({
  width: "80%",
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    backgroundColor: theme.palette.sidebar.itemActiveBg,
    "& fieldset": { border: "none" }, 
    "& input": {
      textAlign: "center",
      padding: "10px 0",
      fontWeight: "bold",
      fontSize: "0.95rem",
      color: theme.palette.primary.main,
    },
  },
}));


// // كرت الهدف الأزرق
const TargetBlueCard = styled(Card)(({ theme }) => ({
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${alpha(theme.palette.primary.main, 0.7)} 100%)`,
  color: theme.palette.text.text5, 
  borderRadius: "24px",
  padding: "24px",
  position: "relative",
  overflow: "hidden",
  boxShadow: theme.palette.boxShadow.MuiCard, 
  border: "none",
  "&::after": {
    content: '""',
    position: "absolute",
    right: "-30px",
    bottom: "-30px",
    width: "120px",
    height: "120px",
    borderRadius: "50%",
    border: "8px solid rgba(255, 255, 255, 0.08)",
  },
}));



const ActiveWorkoutSession = ({ activeDay, onBack, onFinish, logs, selectedWeek }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "workout" });
  const [currentExIndex] = useState(0);

  // حالة لحفظ المدخلات المسجلة من قبل اللاعب في المجموعات الحالية
  const [inputs, setInputs] = useState({});

  // ملاحظة لكل تمرين لحاله - مفتاحها id التمرين (بدل نص واحد مشترك لكل الجلسة)
  const [exerciseNotes, setExerciseNotes] = useState({});

  const exercise = activeDay.items[currentExIndex];
  
const [showSuccessModal, setShowSuccessModal] = useState(false); 


// const firstExercise = activeDay?.items?.[0];

//  استرجاع اليوميات المدونة سابقاً لتأمين  (Continue Workout)
  useEffect(() => {

    if (activeDay) {
      const myLog = (logs || []).find(
        (log) => String(log.week) === String(selectedWeek) && String(log.dayId) === String(activeDay.id)
      );

      if (myLog && myLog.loggedSets) {
        setInputs(myLog.loggedSets); //  استعادة كافة البيانات المسجلة سابقاً
        setExerciseNotes(myLog.notes || {}); //  استعادة ملاحظات كل تمرين
      } else {
        setInputs({});
        setExerciseNotes({});
      }
    }
  }, [activeDay, logs, selectedWeek]);

















//  هل أكمل اللاعب  جميع المجموعات 
const isAllSetsCompleted = () => {
  if (activeDay.items.length === 0) return false;


for (let ex of activeDay.items) {
      const setsCount = Math.max(0, parseInt(ex.sets, 10) || 0);
      for (let setNum = 1; setNum <= setsCount; setNum++) {
        const repsVal = inputs[ex.id]?.[setNum]?.reps || "";
        const weightVal = inputs[ex.id]?.[setNum]?.weight || "";
        if (repsVal.trim() === "" || weightVal.trim() === "") {
          return false; // لو وجد حقل واحد فارغ بأي تمرين، يرجع غير مكتمل
        }
      }
    }
    return true;
  };

// دالة الإدخال  للأرقام الصحيحة والعشرية بدقة خانتين عشريتين+حفظ المدخلات تحت اسم التمرين لمنع التداخل
 const handleInputChange = (exerciseId, setIndex, field, value) => {

// 1. تحويل الأرقام العربية إلى إنجليزية (لحل مشاكل كيبورد الجوال)
  let numericValue = value.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));

  // تصفية التكرارات (Reps): أرقام صحيحة فقط
  if (field === "reps") {
    if (numericValue !== "" && !/^\d*$/.test(numericValue)) return;
  }
  // تصفية الوزن (Weight): أرقام صحيحة أو عشرية بخانتين فقط
  if (field === "weight") {
    if (numericValue !== "" && !/^\d*\.?\d{0,2}$/.test(numericValue)) return;
  }

  setInputs((prev) => ({
    ...prev,
      [exerciseId]: {
      ...prev[exerciseId],
      [setIndex]: {
        ...prev[exerciseId]?.[setIndex],
        [field]: numericValue, // حفظ القيمة المصححة
      },
    },
  }));
};

// تحديث ملاحظة تمرين معيّن لحاله (كل تمرين إله ملاحظة مستقلة)
const handleNoteChange = (exerciseId, value) => {
  setExerciseNotes((prev) => ({ ...prev, [exerciseId]: value }));
};










  // دالة حفظ اليوميات والأداء
  const handleSave = async () => {


//   هل أكمل جميع المجموعات
      const completedAll = isAllSetsCompleted();


// / تجهيز المدخلات وحقن completed: true تلقائياً لكل مجموعة ممتلئة بالكامل
   const finalizedInputs = { ...inputs };

   activeDay.items.forEach((ex) => {
      const setsCount = Math.max(0, parseInt(ex.sets, 10) || 0);
      if (!finalizedInputs[ex.id]) finalizedInputs[ex.id] = {};

      for (let setNum = 1; setNum <= setsCount; setNum++) {
        const repsVal = finalizedInputs[ex.id]?.[setNum]?.reps || "";
        const weightVal = finalizedInputs[ex.id]?.[setNum]?.weight || "";
        if (repsVal.trim() !== "" && weightVal.trim() !== "") {
          finalizedInputs[ex.id][setNum] = {
            ...finalizedInputs[ex.id][setNum],
            completed: true,
          };
        }
      }
    });

    // تجهيز نفس البيانات بالشكل يلي بيحتاجه الباك اند (LogWorkoutView):
    // { exercise: [ { program_day_exercise_id, note, sets: [ { set_number, reps, weight } ] } ] }
    // ⚠️ المفتاح لازم يكون "exercise" (مفرد) بالظبط متل ما الباك اند قاريها
    // request.data.get('exercise') بـ workoutlog_views.py - لو انكتب "exercises"
    // (جمع) الباك اند رح يرجع 400 "exercise is required" لأنو المفتاح مش موجود.
    // - array بدل object مفتاحه exerciseId
    // - كل مجموعة عنصر لحاله فيه set_number، مش مفتاح داخل object
    // - reps/weight أرقام حقيقية (parseInt/parseFloat) مش نصوص جايي من TextField
    // - note أصبحت لكل تمرين لحاله (exerciseNotes[ex.id])، مش نص واحد مشترك
    const exercisesPayload = activeDay.items
      .map((ex) => {
        const setsCount = Math.max(0, parseInt(ex.sets, 10) || 0);
        const sets = [];
        for (let setNum = 1; setNum <= setsCount; setNum++) {
          const setData = finalizedInputs[ex.id]?.[setNum];
          const reps = setData?.reps;
          const weight = setData?.weight;
          if (reps !== undefined && reps !== "" && weight !== undefined && weight !== "") {
            sets.push({
              set_number: setNum,
              reps: parseInt(reps, 10),
              weight: parseFloat(weight),
            });
          }
        }
        return { program_day_exercise_id: ex.id, note: exerciseNotes[ex.id] || "", sets };
      })
      .filter((ex) => ex.sets.length > 0);

    const result = await sendWorkoutCompletionToBackend({ exercise: exercisesPayload });
    if (!result.ok) {
      alert(result.message);
      return;
    }




if (completedAll) {
    //  فتح شاشة التهنئة بالنجاح والتميز
      setShowSuccessModal(true);
    } else {
      alert(t("progressSaved"));
      onFinish();
    }
  };
















// إضافة فحص الأمان  اذا مافي تمرين
   if (!exercise) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ mb: 2, color: "text.text1" }}>
          {t("noExercisesTitle")}
        </Typography>
        <Button variant="contained" onClick={onBack}>{t("goBack")}</Button>
      </Box>
    );
  }

  


  return (
  <Box sx={{ width: "100%", pb: 6 }}>
      {/* شريط الأزرار العلوية */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
        <Button 
          startIcon={<ArrowBackIosIcon />} 
          onClick={onBack} 
          sx={{ color: "text.text1", fontWeight: "bold" }} // text1 للنص الأساسي
        >
          {t("backToSchedule")}
        </Button>
      
      </Stack>



      <Box sx={{
        width: "100%", 
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        justifyContent: "space-between",
        gap: 3,
        alignItems: "stretch",
      }}>
       <Box sx={{ width: { xs: "100%", md: "26%" }, display: "flex", flexDirection: "column", gap: 3 }}>
          {activeDay.items.map((item, index) => {
            const itemThumbnail = getYoutubeThumbnail(item?.youtubeLink);
            const videoBgImage = itemThumbnail || noVideoPlaceholder;

            return (
              <Stack key={item.id || index} spacing={2} sx={{ mb: 1 }}>








  {/* 1. كرت رابط الفيديو التوضيحي فقط */}
          <Card
            sx={{
              borderRadius: "24px",
              overflow: "hidden",
              bgcolor: "background.paper",
              border: `1px solid ${theme.palette.divider}`,
              boxShadow: "none",
              cursor: item?.youtubeLink ? "pointer" : "default",
              position: "relative",
              height: 220,
              backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.15), rgba(0,0,0,0.7)), url('${videoBgImage}')`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              transition: "all 0.2s ease-in-out",
              "&:hover": {
                "& .play-btn": { transform: "scale(1.12)" }
              }
            }}
            onClick={() => {
              if (item?.youtubeLink) {
                window.open(item.youtubeLink, "_blank");
              }
            }}
          >
            {/* زر تشغيل الفيديو — يظهر بس لو في رابط فيديو فعلي */}
            {item?.youtubeLink && (
              <Box
                className="play-btn"
                sx={{
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  bgcolor: theme.palette.primary.main,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0px 8px 25px rgba(0,0,0,0.4)",
                  transition: "all 0.2s ease-in-out",
                }}
              >
                <PlayArrowIcon sx={{ fontSize: 36, color: "#ffffff", ml: 0.5 }} />
              </Box>
            )}

            {/* شارة اسم الفيديو للتوضيح */}
            <Box
              sx={{
                position: "absolute",
                bottom: 16,
                left: 16,
                bgcolor: "rgba(0, 0, 0, 0.75)",
                backdropFilter: "blur(6px)",
                px: 2,
                py: 0.8,
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              <Typography variant="caption" sx={{ color: "#ffffff", fontWeight: "bold", fontSize: "0.82rem" }}>
                {item?.youtubeLink ? t("exerciseDemo", { name: item?.name || t("exerciseFallback") }) : t("noDemoVideo")}
              </Typography>
            </Box>
          </Card>


           {/* كرت هدف الأزرق  */}
       <TargetBlueCard key={item.id || index}> 
            {/* الأيقونة الدائرية الخفيفة بالخلفية */}
            <TrackChangesIcon
              sx={{
                position: "absolute",
                right: -20,
                top: -20,
                fontSize: 130,
                opacity: 0.12,
                color: alpha(theme.palette.text.text5,0.8),
              }}
            />

            <Typography variant="caption" sx={{ color: alpha(theme.palette.text.text5,0.8), fontWeight: "800", letterSpacing: 1, display: "block", mb: 2 }}>
              {t("coachTarget", { name: item.name })}
            </Typography>

            <Stack direction="row" alignItems="baseline" spacing={1} sx={{ mb: 3 }}>
              <Typography variant="h2" sx={{ fontWeight: 900, color: theme.palette.text.text5, lineHeight: 1 }}>
                  {item?.sets || "0"}
              </Typography>
              <Typography variant="body1" sx={{ color: alpha(theme.palette.text.text5,0.8), fontWeight: "bold" }}>
                {t("setsTotal")}
              </Typography>
            </Stack>

            <Box sx={{ borderTop: "1px solid rgba(255, 255, 255, 0.2)", pt: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" sx={{ color:alpha(theme.palette.text.text5,0.8), fontWeight: "500" }}>
                  {t("repRange")}
                </Typography>
                <Typography variant="body2" sx={{ color:theme.palette.text.text5, fontWeight: "bold" }}>
                   {item?.reps || "-"}
                </Typography>
              </Stack>

              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" sx={{ color: alpha(theme.palette.text.text5,0.8), fontWeight: "500" }}>
                  {t("recommendedWeight")}
                </Typography>
                <Typography variant="body2" sx={{ color: theme.palette.text.text5, fontWeight: "bold" }}>
                         {item?.weight || "-"}
                </Typography>
              </Stack>
            </Box>
          </TargetBlueCard>

    
 </Stack>
            );
          })}
        </Box>








 {/* القسم الأيمن: تسجيل اللاعب لأدائه الفعلي */}
    <Box  sx={{width:"77%"}} >

          <Card sx={{ p: 4, borderRadius: "24px", border: `1px solid ${theme.palette.divider}`, bgcolor: "background.paper", boxShadow: "none", minHeight: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <Box>
              <Stack spacing={5}>
                {activeDay.items.map((ex, exIndex) => {
                  const setsCount = Math.max(0, parseInt(ex.sets, 10) || 0);

                  return (

                    <Box key={ex.id} sx={{ pb: exIndex !== activeDay.items.length - 1 ? 4 : 0, borderBottom: exIndex !== activeDay.items.length - 1 ? `1px solid ${theme.palette.divider}` : "none" }}>
                      
    {/* ترويسة اسم التمرين والتفاصيل للكرت الفردي */}
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                        <Box>


        <Typography variant="h5" sx={{ color: "text.text1", fontWeight: 800 }}>{ex.name}</Typography>


                  <Typography variant="caption" color="text.text3" sx={{ mt: 0.5, display: "block" }}>{t("targetRecommendedReps")}</Typography>
                        </Box>







                <Stack direction="row" spacing={1}>
                  <Chip label={t("strength")} size="small" sx={{ bgcolor: theme.palette.aprove === '#4CAF50' ? "#E8F5E9" : "rgba(52, 211, 153, 0.12)", color: theme.palette.aprove, fontWeight: "bold" }} />
                  <Chip label={t("compound")} size="small" sx={{ bgcolor: theme.palette.primary.main === '#2d53eb' ? "#E8EAF6" : "rgba(59, 130, 246, 0.12)", color: theme.palette.primary.main, fontWeight: "bold" }} />
                </Stack>
            

               </Stack>






              {/* رؤوس أعمدة جدول الإدخال  */}
          <Box sx={{ display: "flex", width: "100%", py: 1.5, borderBottom: `2px solid ${theme.palette.divider}`, alignItems: "center", mb: 1 }}>
                <Box sx={{ width: "8%", textAlign: "center" }}><Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colSet")}</Typography></Box>
                <Box sx={{ width: "32%", textAlign: "left", pl: 1 }}><Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colTarget")}</Typography></Box>
                <Box sx={{ width: "25%", textAlign: "center" }}><Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colReps")}</Typography></Box>
                <Box sx={{ width: "25%", textAlign: "center" }}><Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colWeight")}</Typography></Box>
                <Box sx={{ width: "10%", textAlign: "center" }}><Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colStatus")}</Typography></Box>
              </Box>

              {/* صفوف المجموعات */}
              <Stack spacing={1}>
                {Array.from({ length: setsCount }).map((_, i) => {
          const setNum = i + 1;
const repsVal = inputs[ex.id]?.[setNum]?.reps || "";
const weightVal = inputs[ex.id]?.[setNum]?.weight || "";

                  //  فحص  تلقائي: يحدد السطر كمكتمل فور كتابة اللاعب للقيمتين 

           const isLineCompleted = repsVal.trim() !== "" && weightVal.trim() !== "";


                  return (
                    <Box key={setNum} sx={{ display: "flex", width: "100%", py: 1.5, borderBottom: `1px solid ${theme.palette.divider}`, alignItems: "center" }}>
                      {/* رقم المجموعة */}
                      <Box sx={{ width: "8%", textAlign: "center" }}>
                        <Typography sx={{ fontWeight: "bold", color: "text.text1" }}>{setNum}</Typography>
                      </Box>

                      {/* هدف  */}
                      <Box sx={{ width: "32%", textAlign: "left", pl: 1 }}>
                      <Typography variant="body2" sx={{ color: "text.text3", fontWeight: 600 }}>
  {t("repsAtWeight", { reps: ex.reps, weight: ex.weight })}
</Typography>
                      </Box>


                      {/* إدخال تكرار اللاعب مع شارة reps  */}
                  
                    <Box sx={{ width: "25%", display: "flex", alignItems: "center", justifyContent: "center", gap: 1 }}>

                        <LogInput
                          placeholder="--"
                          size="small"
                        value={repsVal}
                          onChange={(e) => handleInputChange( ex.id, setNum, "reps", e.target.value)}
                          
                      
                          
                          />

<Typography variant="caption" sx={{ color: "text.text3", fontWeight: "bold" }}>
                            {t("repsLabel")}
                          </Typography>
                           </Box>
                  




                      {/* إدخال وزن اللاعب مع شارة kg */}
                       <Box sx={{ width: "25%", display: "flex", alignItems: "center", justifyContent: "center", gap: 1 }}>
                        
                        
                          <LogInput
                          placeholder="--"
                          size="small"
                          value={weightVal}

                          onChange={(e) => handleInputChange(ex.id, setNum, "weight", e.target.value)}
                  
                  />
                     <Typography variant="caption" sx={{ color: "text.text3", fontWeight: "bold" }}>
                            kg
                          </Typography>
                          </Box>


                




                      {/* أيقونة الحالة تتبدل لعلامة صح زرقاء فور الكتابة  */}
                      <Box sx={{ width: "10%", display: "flex", justifyContent: "center", alignItems: "center" }}>
                      {isLineCompleted ? (
                          <CheckCircleIcon sx={{ fontSize: 24, color: "primary.main" }} />
                        ) : (
                          <RadioButtonUncheckedIcon sx={{ color: "divider", fontSize: 24, opacity: 0.6 }} />
                        )}


                     </Box>
                            </Box>
                          );
                        })}
                      </Stack>

                      {/* ملاحظة خاصة بهاد التمرين لحاله */}
                      <Box sx={{ mt: 3 }}>
                        <Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3", display: "block", mb: 1, letterSpacing: 0.5 }}>
                          {t("noteFor", { name: ex.name?.toUpperCase() || t("thisExercise") })}
                        </Typography>
                        <TextField
                          fullWidth
                          multiline
                          rows={2}
                          value={exerciseNotes[ex.id] || ""}
                          onChange={(e) => handleNoteChange(ex.id, e.target.value)}
                          placeholder={t("notePlaceholder")}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: "16px",
                              bgcolor: theme.palette.sidebar.itemActiveBg,
                              "& fieldset": { border: "none" }
                            }
                          }}
                        />
                      </Box>
                    </Box>
                  );
                })}
              </Stack>



            </Box>


  <Button
              variant="contained"
              fullWidth
              startIcon={<SaveIcon />}
              onClick={handleSave} 
              sx={{ 
                mt: 4,
                height: 50,
                borderRadius: "12px", 
                fontWeight: "bold", 
                textTransform: "none",
                bgcolor: theme.palette.button.background,
                color: "text.text5",
                "&:hover": {
                  bgcolor: theme.palette.button.hover,
                }
              }}
            >
              {t("finishWorkout")}
            </Button>





          </Card>
      
        </Box>
      </Box>







<Dialog
        open={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          onFinish(); // العودة للخارج بعد الإغلاق
        }}
        PaperProps={{
          sx: {
            borderRadius: "24px",
            p: 3,
            textAlign: "center",
            maxWidth: "400px",
            boxShadow: "0px 10px 40px rgba(0,0,0,0.15)"
          }
        }}
      >
        <DialogContent sx={{ pb: 1 }}>
          <Box sx={{ 
            width: "80px", 
            height: "80px", 
            bgcolor: alpha(theme.palette.aprove, 0.1), 
            borderRadius: "50%", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            mx: "auto",
            mb: 3
          }}>
            <EmojiEventsIcon sx={{ fontSize: 50, color: theme.palette.aprove }} />
          </Box>
          <Typography variant="h4" fontWeight="bold" sx={{ color: "text.text1", mb: 1.5 }}>
            {t("greatJob")}
          </Typography>
          <Typography variant="body1" sx={{ color: "text.text3", lineHeight: 1.6 }}>
          {t("completedAllSetsPrefix")} <b>{activeDay.title}</b> {t("completedAllSetsSuffix")}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: "center", px: 3, pb: 2 }}>
          <Button
            variant="contained"
            fullWidth
            onClick={() => {
              setShowSuccessModal(false);
              onFinish(); // العودة للخارج
            }}
            sx={{ borderRadius: "12px", height: "45px", fontWeight: "bold", textTransform: "none" }}
          >
            {t("awesomeGoBack")}
          </Button>
        </DialogActions>
      </Dialog>











    </Box>
  );
};


export default ActiveWorkoutSession;