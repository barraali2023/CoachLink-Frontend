// ما بدو api
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogActions,
  DialogTitle,
  TextField,
  Box ,
  Button,
  Stack,
  InputAdornment,
  styled,
Chip,
Typography,

} from "@mui/material";
import { useTranslation } from "react-i18next";
const CustomDialogTitle = styled(DialogTitle)(({ theme }) => ({
  fontWeight: "bold",
  fontSize: "1.3rem",
  padding: theme.spacing(3, 4, 1, 4),
  color: theme.palette.text.text1,
}));

const CustomDialogContent = styled(DialogContent)(({ theme }) => ({
    // height:"300px",
    // minHeight:"40vh"
  
  // padding: theme.spacing(2, 4, 3, 4),

}));


const StyledTextField = styled(TextField)(({ theme }) => ({

  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
  },
  "& input": {
    textAlign: "center", // لتوسيط النص أثناء الكتابة
  
  },


 // لتوسيط العنوان (Label) في المنتصف تماماً عند عدم الكتابة
  "& .MuiInputLabel-root": {
    left: 0,
    right: 0,
    width: "100%",
    maxWidth: "100%",
    textAlign: "center",
    // 2. ضبط نقطة الارتكاز في المركز (هذا هو السر في حل الانزياح)
    transformOrigin: "center",
    // 3. التوسيط العمودي الافتراضي (عندما يكون الحقل فارغاً)
    transform: "translate(0, 12px) scale(1)", 
    transition: "all 0.2s ease-out",

    // تنسيق العنوان عندما يرتفع للأعلى (Shrink)
    "&.MuiInputLabel-shrink": {
      transform: "translate(0, -9px) scale(0.75)", // يرتفع للمركز العلوي
      transformOrigin: "center",
    }
},
  // لتوسيط الفتحة في الإطار الخارجي (Notched Outline) لتتطابق مع العنوان الموسط
  "& .MuiOutlinedInput-notchedOutline": {
   textAlign: "center",
    "& legend": {
     float: "none",
      margin: "0 auto",
      padding: "0 4px",
    }
  }




}));






const ExerciseDetailsModal = ({ open, onClose, exerciseName, targetDayId, currentWeek, totalWeeks = 4, onSave }) => {
  const { t } = useTranslation("translation", { keyPrefix: "exerciseDetailsModal" });
  const [sets, setSets] = useState("0");
  const [reps, setReps] = useState("0");
  const [weight, setWeight] = useState("0");
  const [youtubeLink, setYoutubeLink] = useState("");
// الأيام المحددة للتكرار خلال الأسبوع
const [selectedDays, setSelectedDays] = useState([]);

const [selectedWeeks, setSelectedWeeks] = useState([]);



const [errors, setErrors] = useState({
    sets: "",
    reps: "",
    weight: "",
     days: "",
      weeks: "" 
  });

  // تصفير وتهيئة المدخلات بقيم افتراضية سليمة عند فتح النافذة
  useEffect(() => {
    if (open) {
      setSets("");
      setReps("");
      setWeight("");
      
      setYoutubeLink("");
        setSelectedDays([targetDayId || 1]);
          setSelectedWeeks([currentWeek || 1]); 
     setErrors({ sets: "", reps: "", weight: "", days: "" });
    }
  }, [open, targetDayId, currentWeek]);



// دالة إضافة / إلغاء تحديد يوم من أيام الأسبوع 


  const toggleDaySelection = (dayNum) => {
    if (selectedDays.includes(dayNum)) {
      if (selectedDays.length === 1) return; // يجب اختيار يوم واحد على الأقل
      setSelectedDays(selectedDays.filter((d) => d !== dayNum));
    } else {
      setSelectedDays([...selectedDays, dayNum].sort((a, b) => a - b));
    }
    setErrors((prev) => ({ ...prev, days: "" }));
  };






//  دالة تحديد الكل 
  const toggleAllWeeks = () => {
    if (selectedWeeks.length === totalWeeks) {
      setSelectedWeeks([currentWeek || 1]); // العودة للأسبوع النشط فقط
    } else {
      const allWeeksArr = Array.from({ length: totalWeeks }, (_, i) => i + 1);
      setSelectedWeeks(allWeeksArr); // اختيار كافة الأسابيع
    }
    setErrors((prev) => ({ ...prev, weeks: "" }));
  };


  //  دالة تحديد الأسابيع 
  const toggleWeekSelection = (weekNum) => {
    if (selectedWeeks.includes(weekNum)) {
      if (selectedWeeks.length === 1) return;
      setSelectedWeeks(selectedWeeks.filter((w) => w !== weekNum));
    } else {
      setSelectedWeeks([...selectedWeeks, weekNum].sort((a, b) => a - b));
    }
    setErrors((prev) => ({ ...prev, weeks: "" }));
  };


   //  دالة تحديد كل الأيام السبعة معاً
  const toggleAllDays = () => {
    if (selectedDays.length === 7) {
      setSelectedDays([targetDayId || 1]);
    } else {
      setSelectedDays([1, 2, 3, 4, 5, 6, 7]);
    }
    setErrors((prev) => ({ ...prev, days: "" }));
  };







// دالة تصفية المجموعات والتكرارات



  const handleIntegerChange = (value, setter, fieldName) => {
    if (value !== "" && !/^\d*$/.test(value)) {
      return; // يمنع كتابة أي حرف، سالب، أو نقطة عشرية
    }
    setter(value);
    setErrors((prev) => ({ ...prev, [fieldName]: "" }));
  };



// دالة تصفية الوزن
 const handleDecimalChange = (value, setter, fieldName) => {
    if (value !== "" && !/^\d*\.?\d*$/.test(value)) {
      return; // يمنع كتابة أي حرف، سالب، أو أكثر من نقطة عشرية
    }
    setter(value);
    setErrors((prev) => ({ ...prev, [fieldName]: "" }));
  };

//  دالة الحفظ والتحقق من أن القيم أكبر من 0

 const handleConfirm = () => {
    const setsNum = parseInt(sets, 10);
    const repsNum = parseInt(reps, 10);
    const weightNum = parseFloat(weight);

 const newErrors = { sets: "", reps: "", weight: "", days: "" };
    let hasError = false;

    // فحص المجموعات
    if (!sets || isNaN(setsNum) || setsNum <= 0) {
      newErrors.sets = t("mustBeGreaterThanZero");
      hasError = true;
    }

    // فحص التكرارات
    if (!reps || isNaN(repsNum) || repsNum <= 0) {
      newErrors.reps = t("mustBeGreaterThanZero");
      hasError = true;
    }




    // فحص الوزن
    if (!weight || isNaN(weightNum) || weightNum <= 0) {
      newErrors.weight = t("mustBeGreaterThanZero");
      hasError = true;
    }

 if (selectedDays.length === 0) {
      newErrors.days = t("selectAtLeastOneDay");
      hasError = true;
    }



    setErrors(newErrors);
    if (hasError) return;




    // إرسال البيانات
    onSave({
      sets: setsNum.toString(),
      reps: repsNum.toString(),
      weight: `${weightNum} kg`,
      selectedDays, // مصفوفة الأيام المختارة 
      selectedWeeks, //  إرسال مصفوفة الأسابيع 
      youtubeLink: youtubeLink.trim(),
    });
  };











 









  return (
   <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{ 
        sx: { 
          borderRadius: "24px", 
          p: 1,
          boxShadow: "0px 12px 40px rgba(0,0,0,0.12)"
        } 
      }}
    >
      <CustomDialogTitle>{t("title")}</CustomDialogTitle>
      
      <CustomDialogContent>
        <Stack spacing={3} sx={{ mt: 1  }}>
            <StyledTextField 
            label="" 
            fullWidth 
          
            value={exerciseName} 
            InputProps={{
    readOnly: true,
  }}

          />








          

 {/* حقول الأداء  المنسقة  */}
          <Stack direction="row" spacing={2} sx={{ width: "100%" }}>
            {/* حقل المجموعات (Sets) */}  
            <Box sx={{ flex: 1 }}>
              <StyledTextField
  label={t("sets")}
                fullWidth
                value={sets}
                onChange={(e) =>
                  handleIntegerChange(e.target.value, setSets, "sets")
                }
                error={Boolean(errors.sets)}
                helperText={errors.sets}

              />
            </Box>
               {/* حقل التكرارات (Reps) */}
            <Box sx={{ flex: 1 }}>
              <StyledTextField
  label={t("reps")}
                fullWidth
                value={reps}
                onChange={(e) =>
                  handleIntegerChange(e.target.value, setReps, "reps")
                }
                error={Boolean(errors.reps)}
                helperText={errors.reps}
       

              
              />
            </Box>

                 {/* حقل الوزن (Weight) */}
            <Box sx={{ flex: 1 }}>
              <StyledTextField
                label={t("weight")}
                fullWidth 
                
            
                value={weight} 
              
 onChange={(e) =>
                  handleDecimalChange(e.target.value, setWeight, "weight")
                }
 error={Boolean(errors.weight)}
 helperText={errors.weight}



 InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">kg</InputAdornment>
                  ),
                  }}
              />
            </Box>
          </Stack>






  {/*  تحديد الأيام المصاحبة للتكرار (1 - 7) */}


          <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
              <Typography variant="caption" fontWeight="bold" color="text.secondary">
                {t("repeatOnDays")}
              </Typography>
              <Button size="small" onClick={toggleAllDays} sx={{ fontSize: "0.7rem", py: 0, textTransform: "none", fontWeight: "bold" }}>
                {selectedDays.length === 7 ? t("currentDay") : t("selectAllDays")}
              </Button>
            </Stack>

            <Stack direction="row" spacing={0.8} justifyContent="space-between">
              {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => 
               {
                const isSelected = selectedDays.includes(dayNum);
                return (
                  <Chip
                    key={dayNum}
                    label={`D${dayNum}`}
                    color={isSelected ? "primary" : "default"}
                    variant={isSelected ? "filled" : "outlined"}
                    onClick={() => toggleDaySelection(dayNum)}
                    sx={{
                      fontWeight: "bold",
                      cursor: "pointer",
                      minWidth: "36px",
                    }}
                  />
                );
              })}
            </Stack>
            {errors.days && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5, display: "block", textAlign: "center" }}>
                {errors.days}
              </Typography>
            )}
          </Box>








          {/*  خيار تكرار التمرين عبر الأسابيع */}
                  <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
              <Typography variant="caption" fontWeight="bold" color="text.secondary">
                {t("repeatOnWeeks")}
              </Typography>
              <Button size="small" onClick={toggleAllWeeks} sx={{ fontSize: "0.7rem", py: 0, textTransform: "none", fontWeight: "bold" }}>
                {selectedWeeks.length === totalWeeks ? t("currentWeekOnly") : t("selectAllWeeks")}
              </Button>
            </Stack>

            <Stack direction="row" spacing={0.8} sx={{ overflowX: "auto", pb: 0.5 }}>
              {Array.from({ length: totalWeeks }, (_, i) => i + 1).map((weekNum) => {
                const isSelected = selectedWeeks.includes(weekNum);
                return (
                  <Chip
                    key={weekNum}
                    label={`W${weekNum}`}
                    color={isSelected ? "primary" : "default"}
                    variant={isSelected ? "filled" : "outlined"}
                    onClick={() => toggleWeekSelection(weekNum)}
                    sx={{ fontWeight: "bold", cursor: "pointer", minWidth: "36px" }}
                  />
                );
              })}
            </Stack>
            {errors.weeks && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5, display: "block", textAlign: "center" }}>
                {errors.weeks}
              </Typography>
            )}
          </Box>


   <Stack direction="row" spacing={2} sx={{ width: "100%" }}>



{/* رابط الفيديو */}

 <Box sx={{ flex: 1 }}>

 
          <StyledTextField
            label={t("youtubeVideoLink")}
            fullWidth
            placeholder={t("pasteYoutubeLink")}
            value={youtubeLink}
            onChange={(e) => setYoutubeLink(e.target.value)}
          />

          
</Box>
</Stack>

        </Stack>
      </CustomDialogContent>

    














      <DialogActions sx={{ p: 4, pt: 0, gap: 1.5 }}>
        <Button 
          onClick={onClose} 
          sx={{ color: "text.text3", textTransform: "none", fontWeight: "bold" }}
        >
          {t("cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          sx={{ borderRadius: "10px", textTransform: "none", fontWeight: "bold", px: 3 }}
        >
          {t("addToProgram")}
        </Button>
      </DialogActions>

    </Dialog>































    
  );
};


















export default ExerciseDetailsModal;
