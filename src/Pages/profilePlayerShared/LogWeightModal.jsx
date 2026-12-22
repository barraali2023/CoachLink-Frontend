import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogActions,
  DialogTitle,
  TextField,
  Box,
  Button,
  Stack,
  styled,
  useTheme,
  alpha,Typography
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useTranslation } from "react-i18next";

const CustomDialogTitle = styled(DialogTitle)(({ theme }) => ({
  fontWeight: "bold",
  fontSize: "1.6rem",
  padding: theme.spacing(3, 4, 1, 4),
  color: theme.palette.text.text1,
}));

// حقل إدخال الوزن
const WeightInputField = styled(TextField)(({ theme }) => ({
  "& .MuiInputBase-root": {
    fontSize: "4rem",
    fontWeight: "900",
    
    color: theme.palette.primary.main,
    textAlign: "center",
  
    "&::before, &::after": {
      borderBottom: "none !important", 
    },
  },
  "& input": {
    textAlign: "center",
    padding: 0,
     width: "100%",

  },
  "& fieldset": { border: "none !important" }, // إلغاء البوردر الخارجي بالكامل
}));


//  شارة الـ KG 
const KgBadge = styled(Box)(({ theme }) => ({
  padding: "6px 14px",
  borderRadius: "8px",
  backgroundColor: theme.palette.sidebar.itemActiveBg,
  color: theme.palette.primary.main,
  fontWeight: "bold",
  fontSize: "0.85rem",
  height:"3vh",

  letterSpacing: "0.5px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}));

const LogWeightModal = ({ open, onClose, onSave }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "logWeightModal" });
  const [weight, setWeight] = useState("");

  useEffect(() => {
    if (open) {
      setWeight("");
    }
  }, [open]);


  // دالة تصفية المدخلات العشري ومنع للحروف والسوالب
  const handleWeightChange = (e) => {
    const val = e.target.value;
      if (val !== "" && !/^\d*\.?\d{0,2}$/.test(val)) {
      return; // منع الإدخال الخاطئ فوراً
    }
    setWeight(val);
  };

  const handleConfirm = () => {
    const weightNum = parseFloat(weight);
    if (!weight || isNaN(weightNum) || weightNum <= 0) {
      alert(t("invalidWeight"));
      return;
    }
    
    onSave(weight); // إرسال الوزن لحفظه 
  };
  // تنسيق تاريخ اليوم (Today, Oct 24)
  const getFormattedTodayDate = () => {
    return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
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
          p: 2,
          boxShadow: "0px 15px 40px rgba(0,0,0,0.12)",
        },
      }}
    >
      <CustomDialogTitle sx={{ pb: 0 }}>{t("title")}</CustomDialogTitle>

      <DialogContent sx={{ pb: 2 }}>
        <Typography variant="body2" color="text.text3" sx={{ fontWeight: "bold", pl: 2, mb: 4 }}>
          {t("todayDate", { date: getFormattedTodayDate() })}
        </Typography>

        <Stack alignItems="center" spacing={1} sx={{ width: "100%", position: "relative" }}>
          <Box sx={{ 
            display: "flex", 
            justifyContent: "center", 
            alignItems: "center", 
            position: "relative", 
            width: "100%",
            height: "120px" 
          }}>
            {/* حقل الوزن الضخم */}
            <WeightInputField
              placeholder="00.0"
              autoFocus
              value={weight}
               variant="standard"
               
              onChange={handleWeightChange}
               sx={{ width: "100%" }}
            />
            {/* شارة الـ KG */}
            <KgBadge
             sx={{ 
              position: "absolute", 
              right: "32px", 
              top: "50%", 
              transform: "translateY(-50%)" }}>KG</KgBadge>
          </Box>

{/* الخط الأفقي */}
 <Box sx={{ width: "90%", height: "2px", bgcolor: alpha(theme.palette.primary.main, 0.15), borderRadius: "10px" }} />
        </Stack>



      </DialogContent>

      <DialogActions sx={{ px: 4, pb: 2, justifyContent: "space-between" }}>
        <Button
          onClick={onClose}
          sx={{ textTransform: "none", fontWeight: "bold", color: "text.text3", fontSize: "1rem", px: 2 }}
        >
          {t("cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          startIcon={<CheckCircleIcon />}
          sx={{
            borderRadius: "14px",
            px: 4,
            py: 1.5,
            textTransform: "none",
            fontWeight: "bold",
            fontSize: "0.95rem",
            color:theme.palette.text.text5,
            bgcolor: theme.palette.button.background,
            "&:hover": { bgcolor: theme.palette.button.hover }
          }}
        >
          {t("saveEntry")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default LogWeightModal;