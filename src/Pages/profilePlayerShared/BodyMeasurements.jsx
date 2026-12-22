import React, { useState, useEffect } from "react";
import { Box, Card, Typography, Button,  Stack, styled ,useTheme } from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import AddIcon from "@mui/icons-material/Add";
import StraightenIcon from "@mui/icons-material/Straighten";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import {
  fetchBodyMeasurementsProfileFromBackend,
  mapBackendBodyMeasurementsToLegacyShape,
  sendBodyMeasurementsToBackend,
} from "./api-ProfilePlayerShared";
import LogMeasurementsModal from "./LogMeasurementsModal";
import { useTranslation } from "react-i18next";








//  الشبكة  الموزعة لكروت التمارين 
const MeasurementsGrid = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "1fr", // عمود واحد على الموبايل
  gap: theme.spacing(3),
  width: "100%",
  [theme.breakpoints.up("sm")]: {
    gridTemplateColumns: "repeat(2, 1fr)", // عمودين على التابلت
  },
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "repeat(3, 1fr)", // 3 أعمدة متساوية تماماً  على الشاشات الكبيرة
  },
}));


// كرت قياس العضلة الفردي المطور بالكامل
const CustomMeasurementCard = styled(Card)(({ theme, status }) => ({
  padding: theme.spacing(3),
  borderRadius: "24px",
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
   alignItems: "stretch",
  minHeight: "180px",
  position: "relative",
  boxShadow: "none",
  width: "100%",
}));

















const MeasurementCard = ({ title, value, status, colorType }) => {
  const theme = useTheme();
  const isBlue = colorType === "blue";

  return (
    <CustomMeasurementCard>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", mb: 1.5 }}>
        {/* أيقونة شارة القياس الدائرية */}
        <Box sx={{ 
          bgcolor: isBlue ? theme.palette.sidebar.itemActiveBg : theme.palette.kcal.bg, 
          color: isBlue ? "primary.main" : theme.palette.kcal.text, 
          p: 1.2, 
          borderRadius: "10px", 
          display: "flex" 
        }}>
          <StraightenIcon sx={{ fontSize: 18 }} />
        </Box>
        <MoreVertIcon sx={{ color: "text.text3", cursor: "pointer" }} />
      </Box>




 {/* اسم العضلة ومقاسها */}
      <Box sx={{ textAlign: "left", pl: 0.5 }}>
        <Typography variant="caption" sx={{ color: "text.text3", fontWeight: "bold", display: "block" }}>{title}</Typography>
        <Typography variant="h3" fontWeight="900" sx={{ color: "text.text1", mt: 0.5 }}>
          {value} <span style={{ fontSize: "1rem", color: theme.palette.text.text3, fontWeight: "bold" }}>cm</span>
        </Typography>
      </Box>







      {/* شارة النقاط السفلية الملونة */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 2, pt: 1, borderTop: `1px solid ${theme.palette.divider}`, width: "100%" }}>
        <Typography variant="caption" fontWeight="bold" sx={{ color: isBlue ? "primary.main" : "success.main" }}>{status}</Typography>
        <Stack direction="row" spacing={0.4}>
          {[1, 2, 3].map((dot, i) => (
            <Box key={dot} sx={{ 
              width: 6, 
              height: 6, 
              borderRadius: "50%", 
              bgcolor: isBlue 
                ? (i === 2 ? theme.palette.divider : "primary.main") 
                : (i === 0 ? theme.palette.divider : "success.main") 
            }} />
          ))}
        </Stack>
      </Stack>
    </CustomMeasurementCard>
  );
};



const BodyMeasurements = ({ playerId, onBack }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "bodyMeasurements" });
  const [measurements, setMeasurements] = useState(null);
  const [openLogModal, setOpenLogModal] = useState(false);

  // جلب آخر قياسات الجسم الحقيقية من الباك اند - GET /api/health-log/measurements-tap/<player_profile_id>/
  const fetchLatest = async () => {
    if (!playerId) return;
    const apiResponse = await fetchBodyMeasurementsProfileFromBackend(playerId);
    setMeasurements(mapBackendBodyMeasurementsToLegacyShape(apiResponse));
  };

  useEffect(() => {
    fetchLatest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerId]);

  const handleSaveMeasurements = async (formData) => {
    const result = await sendBodyMeasurementsToBackend(formData);
    if (!result.ok) {
      alert(result.message);
      return;
    }
    await fetchLatest(); // إعادة جلب القياسات الحقيقية لتحديث الكروت فوراً
    setOpenLogModal(false);
    alert(t("logSuccess"));
  };

  if (!measurements) return null;

  return (
    <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 4 }}>
      
      {/* هيدر القياسات */}
       <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", mb: 3 }}>
          <Box>

          <Button startIcon={<ArrowBackIosIcon />} onClick={onBack} sx={{ color: "text.text1", fontWeight: "bold", mb: 2, textTransform: "none" }}>
            {t("backToProgress")}
          </Button>
          <Typography variant="h4" fontWeight="bold" sx={{ color: "text.text1", mb: 1 }}>{t("title")}</Typography>
          <Typography variant="body2" color="text.text3">{t("subtitle")}</Typography>
        </Box>


        <Button variant="contained" onClick={() => setOpenLogModal(true)} startIcon={<AddIcon />} sx={{             borderRadius: "12px",
            px: 4,
            py: 1.5,
            textTransform: "none",
            fontWeight: "bold",

            marginLeft: "auto" ,
        color:"text.text5"
 }}>
          {t("logNew")}
        </Button>
      </Box>

      {/* بطاقات البيانات الإجمالية  */}
      <Stack direction="row" spacing={3}>
        <Card sx={{ p: 3, borderRadius: "16px", border: `1px solid ${theme.palette.divider}`, bgcolor: "background.paper", boxShadow: "none", minWidth: "180px" }}>
          <Typography variant="caption" sx={{ color: "text.text3", fontWeight: "bold", display: "block", mb: 1 }}>{t("lastUpdate")}</Typography>
          <Typography variant="h5" fontWeight="bold" sx={{ color: "text.text1" }}>{measurements.date}</Typography>
        </Card>
        <Card sx={{ p: 3, borderRadius: "16px", border: `1px solid ${theme.palette.divider}`, bgcolor: "background.paper", boxShadow: "none", minWidth: "180px" }}>
          <Typography variant="caption" sx={{ color: "text.text3", fontWeight: "bold", display: "block", mb: 1 }}>{t("unitSystem")}</Typography>
          <Typography variant="h5" fontWeight="bold" sx={{ color: "text.text1" }}>{t("metricCm")}</Typography>
        </Card>
      </Stack>

      {/* شبكة كروت القياسات الخمسةا */}
     <MeasurementsGrid>
        <MeasurementCard title={t("chest")} value={measurements.chest} status={t("healthyRange")} colorType="green" />
        <MeasurementCard title={t("waist")} value={measurements.waist} status={t("withinTarget")} colorType="green" />
        <MeasurementCard title={t("hips")} value={measurements.hips} status={t("stable")} colorType="green" />
        <MeasurementCard title={t("biceps")} value={measurements.biceps} status={t("growthTrend")} colorType="blue" />
        <MeasurementCard title={t("thighs")} value={measurements.thighs} status={t("maintenance")} colorType="green" />
      </MeasurementsGrid>




      {/* المودال  لتسجيل القياسات */}
      <LogMeasurementsModal open={openLogModal} onClose={() => setOpenLogModal(false)} onSave={handleSaveMeasurements} />
    </Box>
  );
};

export default BodyMeasurements;
