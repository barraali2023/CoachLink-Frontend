import React, { useState, useEffect , useMemo} from "react";
import {
  Box, Card, Typography,   Stack, Table, TableBody,
  TableCell, TableContainer, TableRow, TableHead, Paper, useTheme,
 alpha, Chip ,styled ,Button
} from "@mui/material";
import ScaleIcon from "@mui/icons-material/Scale";
import AddIcon from "@mui/icons-material/Add";
import TimelineIcon from "@mui/icons-material/Timeline";

import {
  sendWeightLogToBackend,
  fetchWeightProfileFromBackend,
  mapBackendWeightProfileToLegacyShape,
} from "./api-ProfilePlayerShared";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import LogWeightModal from "./LogWeightModal";
import BodyMeasurements from "./BodyMeasurements";
import { useTranslation } from "react-i18next";

// كرت منقط  للضغط وفتح الإدخال
const DashedButtonCard = styled(Box)(({ theme }) => ({
  border: `2px dashed ${theme.palette.divider}`,
  borderRadius: "20px",
  padding: "24px",
  flex: 1,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  backgroundColor: "transparent",
  transition: "all 0.2s ease-in-out",
  textAlign: "center",
  minHeight: "135px",
  boxSizing: "border-box",
  "&:hover": {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.01),
    "& .add-icon": { color: theme.palette.primary.main }
  }
}));





const WeightTab = ({ player, onRefresh, isCoach }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "weightTab" });

  const [logs, setLogs] = useState([]);
  const [weightGoalKg, setWeightGoalKg] = useState(0);
  const [openLogModal, setOpenInviteModal] = useState(false);


  const [showMeasurements, setShowMeasurements] = useState(false);

  // جلب بروفايل الوزن الحقيقي من الباك اند - GET /api/health-log/weight-tap/<player_profile_id>/
  // player.id هون هو PlayerProfile.id الحقيقي (راجع mapBackendProfileOverviewToLegacyShape
  // بـ api-ProfilePlayerShared.js) - نفس القيمة سواء كان اللاعب فاتح بروفايلو
  // لحاله أو الكوتش فاتح بروفايل لاعب تابع له.
  const loadWeightProfile = async () => {
    if (!player?.id) return;
    const apiResponse = await fetchWeightProfileFromBackend(player.id);
    const mapped = mapBackendWeightProfileToLegacyShape(apiResponse);
    setLogs(mapped.logs);
    setWeightGoalKg(mapped.weightGoalKg != null ? parseFloat(mapped.weightGoalKg) : 0);
  };

 useEffect(() => {
    loadWeightProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player?.id]);

//  حساب الفترات الزمنية المنقضية للاعب لتحديد الزر النشط 
  const activeRange = useMemo(() => {
    const completedWeeks = Number(player?.completedWeeksCount) || 0;
    const elapsedDays = completedWeeks * 7; // الأيام المنقضية تقريبياً

    if (elapsedDays <= 30) return "30D";
    if (elapsedDays <= 60) return "60D";
    return "90D";
  }, [player?.completedWeeksCount]);



  const currentWeight = logs.length > 0 ? parseFloat(logs[0].weight) : parseFloat(player.weight);
  const targetWeight = weightGoalKg;

  // حساب الفارق والتقدم ديناميكياً للهدف
  const weightRemaining = Math.max(0, currentWeight - targetWeight).toFixed(1);
  const progressPercent = Math.min(100, Math.round(((parseFloat(player.weight) - currentWeight) / (parseFloat(player.weight) - targetWeight)) * 100)) || 0;
  //  للتحكم بعرض السجل بالكامل أو أول 5 عناصر فقط
  const [showAllLogs, setShowAllLogs] = useState(false);



const chartData = useMemo(() => {
    if (logs.length === 0) {
      
      return [
        { date: "Start", weight: parseFloat(player.weight) },
        { date: "Current", weight: currentWeight }
      ];
    }
    // عكس المصفوفة لتسير زمنياً من الأقدم (اليسار) إلى الأحدث (اليمين)
    return [...logs].reverse().map(log => ({
      date: log.date.split(",")[0], // عرض اليوم والشهر 
      weight: parseFloat(log.weight)
    }));
  }, [logs, player.weight, currentWeight]);








// حساب السجلات المعروضة (أول5 فقط بالوضع الافتراضي، والكل عند التوسيع)
 const displayedLogs = showAllLogs ? logs : logs.slice(0, 5);

  const handleSaveWeight = async (weightValue) => {
    const result = await sendWeightLogToBackend({ weight_kg: parseFloat(weightValue) });
    if (!result.ok) {
      alert(result.message);
      return;
    }
    setOpenInviteModal(false);
    await loadWeightProfile(); // إعادة تحميل السجلات الحقيقية من الباك اند
    onRefresh(); //  تحديث بيانات الأب فوراً لتتغير الشارة والوزن بالهيدر في نفس اللحظة!
  };




  if (showMeasurements) {
    return <BodyMeasurements playerId={player.id} onBack={() => setShowMeasurements(false)} />;
  }







  return (
   <Stack spacing={4} sx={{ width: "100%" }}>
{/* صف المؤشرات الأربعة */}

 <Stack direction={{ xs: "column", md: "row" }} spacing={3} sx={{ width: "100%" }}>
        
        {/* كرت الوزن الحالي */}

        <Card sx={{ p: 3, flex: 2, borderRadius: "20px", border: `1px solid ${theme.palette.divider}`, bgcolor: "background.paper", display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: "135px", boxSizing: "border-box", boxShadow: "none" }}>
          <Box>
            <Typography variant="caption" sx={{ color: "text.text3", fontWeight: "bold", display: "block", mb: 1 }}>{t("currentWeight")}</Typography>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Typography variant="h4" fontWeight="bold" sx={{ color: "text.text1" }}>{currentWeight} <span style={{ fontSize: "1rem", color: theme.palette.text.text3 }}>kg</span></Typography>
              <Chip label={player.weightChange} size="small" sx={{ bgcolor: theme.palette.aprove === '#4CAF50' ? "#E8F5E9" : "rgba(52, 211, 153, 0.12)", color: theme.palette.aprove, fontWeight: "bold" }} />
            
            
            
            
            
            
            </Stack>
            <Typography variant="caption" color="text.text3" sx={{ mt: 1, display: "block" }}>{t("lastLogged", { date: logs[0]?.date || t("lastLoggedFallback") })}</Typography>
          </Box>
          <Box sx={{ bgcolor: theme.palette.sidebar.itemActiveBg, color: "primary.main", p: 1.5, borderRadius: "12px", display: "flex" }}>
            <ScaleIcon />
          </Box>
        </Card>



 {/* كرت التقدم نحو الهدف */}
         <Card sx={{ p: 3, flex: 2, borderRadius: "20px", border: `1px solid ${theme.palette.divider}`, bgcolor: "background.paper", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: "135px", boxSizing: "border-box", boxShadow: "none" }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ width: "100%" }}>

            <Typography variant="caption" sx={{ color: "text.text3", fontWeight: "bold" }}>{t("goalProgress")}</Typography>
            <Typography variant="caption" fontWeight="bold" color="primary.main">{progressPercent}%</Typography>
          </Stack>
          <Typography variant="h4" fontWeight="bold" sx={{ color: "text.text1" }}>{targetWeight} <span style={{ fontSize: "1rem", color: theme.palette.text.text3 }}>{t("kgTarget")}</span></Typography>
          {/* <LinearProgress variant="determinate" value={progressPercent} sx={{ height: 6, borderRadius: 5, my: 1, backgroundColor: theme.palette.sidebar.itemActiveBg, "& .MuiLinearProgress-bar": { backgroundColor: theme.palette.text.text2 } }} /> */}
          <Typography variant="caption" color="text.text3">{t("kgRemaining", { value: weightRemaining })}</Typography>
        </Card>





 {!isCoach && (
          /* أزرار اللاعب (إضافة وزن وقياسات) */
          <>

{/* كرت منقط لإضافة وزن جديد */}
        <DashedButtonCard onClick={() => setOpenInviteModal(true)}>
          <AddIcon className="add-icon" sx={{ fontSize: 32, color: "text.text3", mb: 0.5, transition: "0.2s" }} />
          <Typography className="add-icon" variant="subtitle2" fontWeight="bold" sx={{ color: "text.text3", transition: "0.2s" }}>{t("logWeight")}</Typography>
          <Typography variant="caption" color="text.text3">{t("dailyTrack")}</Typography>
        </DashedButtonCard>



  {/* كرت منقط للقياسات الاختيارية */}
      <DashedButtonCard onClick={() => setShowMeasurements(true)}>
          <TimelineIcon className="add-icon" sx={{ fontSize: 32, color: "text.text3", mb: 0.5, transition: "0.2s" }} />
          <Typography className="add-icon" variant="subtitle2" fontWeight="bold" sx={{ color: "text.text3", transition: "0.2s" }}>{t("logMeasurements")}</Typography>
          <Typography variant="caption" color="text.text3">{t("measurementsSub")}</Typography>
        </DashedButtonCard>


</>

)}
      </Stack>







{/*   قسم الرسم البياني المنحني ا (Weight Progress) */}
  <Card sx={{ p: 4, borderRadius: "24px", border: `1px solid ${theme.palette.divider}`, bgcolor: "background.paper", boxShadow: "none" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", mb: 4 }}>


          <Box>
           <Typography variant="h6" fontWeight="bold" sx={{ color: "text.text1" }}>{t("weightProgress")}</Typography>
            <Typography variant="caption" color="text.text3">{t("thirtyDayOverview")}</Typography>
          </Box>



          <Box sx={{ display: "flex", gap: 1.5, marginLeft: "auto" }}>
         {["30D", "60D", "90D"].map((pill) => {
              const isActive = activeRange === pill;
              return (
                <Box
                  key={pill} 
                  size="small" 
                  variant={isActive ? "contained" : "text"} 
                  sx={{ 
                    borderRadius: "20px", 
                    textTransform: "none", 
                    fontWeight: "bold", 
                    px: 2.5, 
                    py: 0.5, 
                    fontSize: "0.75rem",
                    
                    bgcolor: isActive ? "primary.main" : "transparent",
                    color: isActive ? "text.text5" : "text.text3",
                    "&:hover": {
                      bgcolor: isActive ? "primary.dark" : alpha(theme.palette.divider, 0.05),
                    }
                  }}
                >
                  {pill}
                </Box>
              );
            })}
          </Box>
        </Box>






 {/* رسم بياني منحني  */}
     <Box sx={{ width: "100%", height: 220, mt: 2 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
              <XAxis 
                dataKey="date" 
                tickLine={false} 
                axisLine={false}
                tick={{ fill: theme.palette.text.text3, fontSize: 11, fontWeight: "bold" }} 
              />
              <YAxis 
                domain={["dataMin - 3", "dataMax + 3"]} //  لتوسيط المنحني بالمنتصف تماماً
                tickLine={false} 
                axisLine={false}
                tick={{ fill: theme.palette.text.text3, fontSize: 11, fontWeight: "bold" }} 
              />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: "12px", 
                  border: "none", 
                  boxShadow: theme.palette.boxShadow.MuiCard,
                  backgroundColor: theme.palette.background.paper,
                  color: theme.palette.text.text1
                }} 
              />
              <Area 
                type="monotone" 
                dataKey="weight" 
                stroke={theme.palette.primary.main} 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorWeight)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      </Card>



      {/*  جدول تاريخ تغيرات الوزن والفوارق الملونة */}
      <Card sx={{ borderRadius: "24px", bgcolor: "background.paper", border: `1px solid ${theme.palette.divider}`, boxShadow: "none", overflow: "hidden" }}>
        <TableContainer component={Paper} elevation={0}>
          <Table>
            <TableHead sx={{ bgcolor: theme.palette.sidebar.itemActiveBg }}>
              <TableRow>
                <TableCell sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colDate")}</TableCell>
                <TableCell sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colLoggedWeight")}</TableCell>
                <TableCell sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colChange")}</TableCell>
                <TableCell sx={{ fontWeight: "bold", color: "text.text3" }}>{t("colNotes")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {displayedLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 3, fontStyle: "italic", color: "text.text3" }}>
                    {t("noLogsYet")}
                  </TableCell>
                </TableRow>
              ) : (
                // تصفح السجلات المحددة بالـ slice
             displayedLogs.map((log) => (
                  <TableRow key={log.id} sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                    <TableCell sx={{ fontWeight: "bold", color: "text.text1" }}>{log.date}</TableCell>
                    <TableCell sx={{ fontWeight: "bold", color: "text.text1" }}>{log.weight} kg</TableCell>
                    <TableCell sx={{ fontWeight: "bold", color: log.isLoss ? "success.main" : "error.main" }}>
                      {log.change}
                    </TableCell>
                    <TableCell sx={{ color: "text.text3" }}>{log.notes}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>










 {logs.length > 3 && (
          <Box sx={{ p: 2, display: "flex", justifyContent: "center", borderTop: `1px solid ${theme.palette.divider}`, bgcolor: "background.paper" }}>
            <Button
              variant="text"
              onClick={() => setShowAllLogs(!showAllLogs)}
              sx={{ fontWeight: "bold", textTransform: "none", color: "primary.main", fontSize: "0.9rem" }}
            >
              {showAllLogs ? t("viewLess") : t("viewAll")}
            </Button>
          </Box>
        )}










      </Card>

  





{/* استدعاء المودال  ادخال الوزن */}

 <LogWeightModal
        open={openLogModal}
        onClose={() => setOpenInviteModal(false)}
        onSave={handleSaveWeight}
      />




   </Stack>


  );
};

export default WeightTab;