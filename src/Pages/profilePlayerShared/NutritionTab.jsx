import React, { useState, useEffect } from "react";
import {
  Box, Card, Typography, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Stack, useTheme, Button, styled, alpha
} from "@mui/material";
import { useOutletContext } from "react-router-dom";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import HorizontalRuleIcon from "@mui/icons-material/HorizontalRule";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
// استيراد الـ API
import {
  fetchNutritionProfileFromBackend,
  mapBackendNutritionAnalyticsToLegacyShape,
} from "./api-NutritionTab.js";

// استيراد العداد الدائري للاعب
import CalorieGaugeCircle from "../player/playerlayout/componPlayer/CalorieGaugeCircle.jsx";

// مكونات Styled مخصصة مطابقة للتصميم المرفق
const MetricBar = styled(Box)(({ theme }) => ({
  height: "6px",
  borderRadius: "3px",
  width: "100%",
  backgroundColor: theme.palette.divider,
  marginTop: theme.spacing(1),
  position: "relative",
  overflow: "hidden",
}));

const MetricProgress = styled(Box, { shouldForwardProp: (prop) => prop !== "percent" && prop !== "colorType" })(
  ({ theme, percent, colorType }) => ({
    height: "100%",
    borderRadius: "3px",
    width: `${percent}%`,
    backgroundColor: theme.palette[colorType]?.text || theme.palette.primary.main,
  })
);

const HeatmapSquare = styled(Box, { shouldForwardProp: (prop) => prop !== "status" })(({ theme, status }) => {
  let bg = alpha(theme.palette.divider, 0.4);
  let text = theme.palette.text.text3;
  let border = "none";
if (status === "COMPLETED") {
    bg = theme.palette.aprove;
    text = theme.palette.text.text5;
  } else if (status === "MISSED") {
    bg = theme.palette.reject;
    text = theme.palette.text.text5;
  } else if (status === "PARTIAL") { 
    bg = theme.palette.pending; 
    text = theme.palette.text.text5;
  } else if (status === "PLANNED") {
    bg = theme.palette.sidebar.itemActiveBg;
    text = theme.palette.primary.main;
    border = `1px solid ${alpha(theme.palette.primary.main, 0.3)}`;
  }
  return {
    width: "45px",
    height: "45px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: "0.85rem",
    backgroundColor: bg,
    color: text,
    border: border,
    transition: "transform 0.15s ease",
    "&:hover": {
      transform: "scale(1.08)",
    }
  };
});

const StatusBadge = styled(Box, { shouldForwardProp: (prop) => prop !== "status" })(({ theme, status }) => {
  
  let bg = alpha(theme.palette.divider, 0.4);
  let text = theme.palette.text.text3;

  if (status === "PERFECT") {
    bg = alpha(theme.palette.aprove, 0.15);
    text = theme.palette.aprove;
  } else if (status === "PARTIAL") {
    // اللون الأحمر في حال وجود أي صنف غير معلم عليه Unchecked
    bg = alpha(theme.palette.reject, 0.15); 
    text = theme.palette.reject;
  } else if (status === "EMPTY") {
    // اللون الرمادي الاحترافي للوجبات الفارغة من المدرب
    bg = theme.palette.mode === "light" ? "#f1f3f5" : alpha(theme.palette.divider, 0.12);
    text = theme.palette.text.text3;
  }

  return {
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "0.72rem",
    fontWeight: "bold",
    display: "inline-block",
    backgroundColor: bg,
    color: text,
    textAlign: "center"
  };
});


const LegendIndicator = styled(Box)(({ theme, color }) => ({
  width: "12px",
  height: "12px",
  borderRadius: "3px",
  backgroundColor: color,
}));
// زر تبديل الأشهر 
const MonthButton = styled(Button, { shouldForwardProp: (p) => p !== "active" })(({ theme, active }) => ({
  borderRadius: "12px",
  padding: theme.spacing(1, 3),
  fontWeight: "bold",
  fontSize: "0.85rem",
  textTransform: "none",
  border: `1px solid ${active ? theme.palette.primary.main : theme.palette.divider}`,
  backgroundColor: active ? alpha(theme.palette.primary.main, 0.08) : theme.palette.background.paper,
  color: active ? theme.palette.primary.main : theme.palette.text.text1,
  "&:hover": {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.04),
  },
}));

const NutritionTab = ({ player, isCoach }) => {
 const outlet = useOutletContext() || {};
 const playerData = player || outlet.playerData; 

  const theme = useTheme();
   const navigate = useNavigate();
  const { t } = useTranslation("translation", { keyPrefix: "nutritionTab" });
  const [program, setProgram] = useState(null);
  const [stats, setStats] = useState(null);
  const [heatmap, setHeatmap] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
const [activeMonth, setActiveMonth] = useState(1);
const [filterMonth, setFilterMonth] = useState("All");
const [filterWeek, setFilterWeek] = useState("All");


const [filterDay, setFilterDay] = useState("All");

// حساب عدد الأشهر الكلي بناء على عدد أسابيع الخطة الحقيقية (كل 4 أسابيع = شهر)
const totalMonths = Math.max(1, Math.ceil((program?.weeksCount || 4) / 4));


  useEffect(() => {
    const playerId = playerData?.id;
    if (!playerId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const raw = await fetchNutritionProfileFromBackend(playerId);
      const mapped = mapBackendNutritionAnalyticsToLegacyShape(raw);
      if (!cancelled) {
        setProgram(mapped.program);
        setStats(mapped.stats);
        setHeatmap(mapped.heatmap);
        setHistory(mapped.history);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [playerData?.id]);


useEffect(() => {
  setFilterWeek("All");
}, [filterMonth]);



// تصفية السجل التاريخي بناء على خيارات الأشهر والأسابيع والأيام المحددة
const filteredHistory = history.filter((row) => {
  // استخراج رقم الأسبوع من النص "Week X - Day Y"
  const weekMatch = row.date.match(/Week (\d+)/);
  const weekNum = weekMatch ? parseInt(weekMatch[1], 10) : 1;
  
  // حساب الشهر الذي ينتمي له هذا الأسبوع (كل 4 أسابيع تمثل شهراً)
  const rowMonth = Math.ceil(weekNum / 4);

  const matchMonth = filterMonth === "All" || rowMonth === Number(filterMonth);
  const matchWeek = filterWeek === "All" || row.date.includes(`Week ${filterWeek}`);
  const matchDay = filterDay === "All" || row.date.includes(`Day ${filterDay}`);

  return matchMonth && matchWeek && matchDay;
});


  if (loading) return null;

  if (!program) {
    return (
      <Card sx={{ p: 6, textAlign: "center", borderRadius: "24px", boxShadow: theme.palette.boxShadow.MuiCard }}>    





          <Typography variant="h5" color="text.text1" fontWeight="bold">
          {isCoach ? t("noPlanCoach") : t("noPlanPlayer")}
        </Typography>
        <Typography color="text.text3" sx={{ mt: 1, mb: isCoach ? 3 : 0 }}>
          {isCoach
            ? t("noPlanCoachSub")
            : t("noPlanPlayerSub")}
        </Typography>

        {/* إذا كان المستخدم مدرباً، يظهر له زر مباشر لإنشاء الخطة التغذوية */}
        {isCoach && (
          <Button
            variant="contained"
            onClick={() => navigate("/coachlayout/nutirition-program-coach", { state: { selectedPlayerId: playerData?.userId || playerData?.id } })}
            sx={{ borderRadius: "12px", px: 4, py: 1.2, fontWeight: "bold", textTransform: "none" }}
          >
            {t("createPlan")}
          </Button>
        )}
      </Card>




      
    );
  }

  return (
    <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 4 }}>
      
      {/* 1. قسم الإحصائيات والأداء الدائري */}
      <Card sx={{ p: 4, borderRadius: "24px", bgcolor: "background.paper", border: `1px solid ${theme.palette.divider}`, boxShadow: theme.palette.boxShadow.MuiCard }}>
        <Box sx={{ 
          display: "flex", 
          flexDirection: "row", 
          alignItems: "center", 
          gap: 4, 
          width: "100%" 
        }}>
      
         {/* قسم الدائرة الأيسر */}
          <Box sx={{ 
            display: "flex", 
            flexDirection: "column", 
            alignItems: "center", 
            justifyContent: "center",
            width: { xs: "100%", md: "25%" }, 
            borderRight: { md: `1px solid ${theme.palette.divider}` },
            pr: { md: 4 }
          }}>
          <Stack alignItems="center" spacing={1}>
              <CalorieGaugeCircle
                consumedKcal={stats?.avgCalories || 0}
 targetKcal={stats?.targetCalories || 2000} 

                size={160}
              />
              <Typography variant="subtitle2" color="text.text1" fontWeight="bold" sx={{ mt: 2 }}>
                {stats?.compliancePercent || 0}% {t("compliance")}
              </Typography>
                    </Stack>
          </Box>
{/* قسم المؤشرات الأيمن */}



   <Box sx={{ flex: 1, width: "100%" }}>
            <Box sx={{ 
              display: "flex", 
              flexDirection: { xs: "column", sm: "row" }, 
              flexWrap: "wrap", 
              gap: 3, 
              width: "100%" 
            }}>


              {/* Avg. Calories */}
        
              <Box sx={{ flex: { xs: "1 1 100%", sm: "1 1 calc(50% - 12px)", md: "1 1 0px" }, minWidth: 0 }}>
                  <Typography variant="body2" color="text.text3" fontWeight="bold">{t("avgCalories")}</Typography>
                <Typography variant="h5" color="text.text1" fontWeight="900" sx={{ mt: 0.5 }}>{t("kcal", { value: stats?.avgCalories })}</Typography>
                <MetricBar><MetricProgress percent={75} colorType="primary" /></MetricBar>
              </Box>

              {/* Protein Goal Met */}
             <Box sx={{ flex: { xs: "1 1 100%", sm: "1 1 calc(50% - 12px)", md: "1 1 0px" }, minWidth: 0 }}>
                <Typography variant="body2" color="text.text3" fontWeight="bold">{t("proteinGoalMet")}</Typography>
                <Typography variant="h5" color="text.text1" fontWeight="900" sx={{ mt: 0.5 }}>{t("daysCount", { met: stats?.proteinGoalMetDays, total: stats?.totalDays })}</Typography>
                <MetricBar><MetricProgress percent={(stats?.proteinGoalMetDays / stats?.totalDays) * 100} colorType="protein" /></MetricBar>
          </Box>

              {/* Fiber Intake */}
           <Box sx={{ flex: { xs: "1 1 100%", sm: "1 1 calc(50% - 12px)", md: "1 1 0px" }, minWidth: 0 }}>
                <Typography variant="body2" color="text.text3" fontWeight="bold">{t("fiberIntake")}</Typography>
                <Typography variant="h5" color="text.text1" fontWeight="900" sx={{ mt: 0.5 }}>{t("gAvg", { value: stats?.fiberAvg })}</Typography>
                <MetricBar><MetricProgress percent={80} colorType="carb" /></MetricBar>
        </Box>



              </Box>
          </Box>
        </Box>
      </Card>
      
      {/* 2. قسم لوحة الالتزام الأسبوعية Heatmap */}
  <Card sx={{ p: 4, borderRadius: "24px", bgcolor: "background.paper", border: `1px solid ${theme.palette.divider}`, boxShadow: theme.palette.boxShadow.MuiCard }}>
        

        {/* ترويسة اللوحة  */}
         <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} spacing={2} sx={{ mb: 4 }}>
              <Box>
            <Typography variant="h6" fontWeight="bold" color="text.text1">{t("weeklyHeatmap")}</Typography>
          </Box>
          <Stack direction="row" spacing={3} flexWrap="wrap">
            <Stack direction="row" spacing={1} alignItems="center">
              <LegendIndicator color={theme.palette.aprove} />
              <Typography variant="caption" fontWeight="bold" color="text.text3">{t("completed")}</Typography>
            </Stack>
<Stack direction="row" spacing={1} alignItems="center">
              <LegendIndicator color={theme.palette.pending} />
              <Typography variant="caption" fontWeight="bold" color="text.text3">{t("partial")}</Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <LegendIndicator color={theme.palette.reject} />
              <Typography variant="caption" fontWeight="bold" color="text.text3">{t("missed")}</Typography>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
              <LegendIndicator color={theme.palette.sidebar.itemActiveBg} sx={{ border: `1px solid ${theme.palette.primary.main}` }} />
              <Typography variant="caption" fontWeight="bold" color="text.text3">{t("planned")}</Typography>
            </Stack>
          </Stack>
        </Stack>

        <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 4, width: "100%" }}>
          {/* أزرار التنقل الجانبية بين الأشهر */}
          <Box sx={{ width: { xs: "100%", md: "15%"  }, flexShrink: 0 }}>
          <Stack direction={{ xs: "row", md: "column"  }} spacing={1.5} sx={{ overflowX: "auto", pb: { xs: 1, md: 0 } }}>

          
              {Array.from({ length: totalMonths }, (_, i) => i + 1).map((mNum) => (
                <MonthButton
                  key={mNum}
                  active={activeMonth === mNum}
                  onClick={() => setActiveMonth(mNum)}
                  fullWidth
                >
                  {t("month", { num: mNum })}
                </MonthButton>
              ))}
            </Stack>
          </Box>

          {/* عرض الأسابيع والأيام السبعة التابعة للشهر المحدد */}
          <Box sx={{ flex: 1, borderLeft: { md: `1px solid ${theme.palette.divider}` }, pl: { md: 4 }, width: "100%", boxSizing: "border-box" }}>
        <Stack spacing={4.5}>
              {heatmap
                // تصفية الأسابيع لتظهر فقط الـ 4 أسابيع التابعة للشهر المختار
                .filter((week) => {
                  const startWeek = (activeMonth - 1) * 4 + 1;
                  const endWeek = activeMonth * 4;
                  return week.weekNum >= startWeek && week.weekNum <= endWeek;
                })
                .map((week, wIdx) => (
                  <Box key={week.weekNum}>
                    {/* ترويسة الأسبوع */}
                    <Typography variant="subtitle2" fontWeight="800" color="text.text3" sx={{ mb: 1.5, letterSpacing: 0.5 }}>
                      {t("week", { num: week.weekNum })}
                    </Typography>
                    
                    {/* الأيام السبعة بجانب بعضها */}
             <Stack 
                      direction="row" 
                      justifyContent="space-between" 
                      alignItems="center" 
                      sx={{ width: "100%" }}
                    >
                      {week.days.map((day) => (
                        <HeatmapSquare 
                          key={day.dayNum} 
                          status={day.status}
                          sx={{ 
                            flex: 1,        
                            width: "100%", 
                            mx: 0.8        
                          }}
                        >
                          {String(day.dayNum).padStart(2, "0")}
                        </HeatmapSquare>
                      ))}
                    </Stack>
                  </Box>
                ))}
            </Stack>
          </Box>
        </Box>
      </Card>






      {/* 3. سجل متابعة وجبات اللاعب اليومية التاريخي */}
  <Card sx={{ p: 4, borderRadius: "24px", bgcolor: "background.paper", border: `1px solid ${theme.palette.divider}`, boxShadow: theme.palette.boxShadow.MuiCard }}>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} spacing={2} sx={{ mb: 3 }}>
          <Typography variant="h6" fontWeight="bold" color="text.text1">{t("dailyMealLogHistory")}</Typography>
          
          {/* أدوات فلترة الأسابيع والأيام */}
          <Stack direction="row" spacing={2} sx={{ width: { xs: "100%", sm: "auto" } }}>
            
            
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: "10px",
                border: `1px solid ${theme.palette.divider}`,
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.text1,
                fontWeight: "bold",
                outline: "none",
                cursor: "pointer"
              }}
            >
              <option value="All">{t("allMonths")}</option>
              {Array.from({ length: totalMonths }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>{t("month", { num: m })}</option>
              ))}
            </select>
            
            {/* فلتر الأسابيع */}
            <select
              value={filterWeek}
              onChange={(e) => setFilterWeek(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: "10px",
                border: `1px solid ${theme.palette.divider}`,
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.text1,
                fontWeight: "bold",
                outline: "none",
                cursor: "pointer"
              }}
            >
              <option value="All">{t("allWeeks")}</option>
              <option value="1">{t("weekOption", { num: 1 })}</option>
              <option value="2">{t("weekOption", { num: 2 })}</option>
              <option value="3">{t("weekOption", { num: 3 })}</option>
              <option value="4">{t("weekOption", { num: 4 })}</option>
            </select>

            {/* فلتر الأيام */}
            <select
              value={filterDay}
              onChange={(e) => setFilterDay(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: "10px",
                border: `1px solid ${theme.palette.divider}`,
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.text1,
                fontWeight: "bold",
                outline: "none",
                cursor: "pointer"
              }}
            >
              <option value="All">{t("allDays")}</option>
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <option key={d} value={d}>{t("dayOption", { num: d })}</option>
              ))}
            </select>
          </Stack>
        </Stack>

        <TableContainer component={Paper} elevation={0} sx={{ bgcolor: "transparent" }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ borderBottom: `2px solid ${theme.palette.divider}` }}>
                <TableCell sx={{ fontWeight: "bold", py: 2, color: "text.text3" }}>{t("colDate")}</TableCell>

                {/* تعديل مسميات الأعمدة مع أقواس صغيرة الحجم مخصصة */}
                <TableCell sx={{ fontWeight: "bold", py: 2, color: "text.text3" }}>
                  {t("meal1")} <span style={{ fontSize: "0.72rem", fontWeight: "normal", opacity: 0.8 }}>{t("breakfast")}</span>
                </TableCell>
                <TableCell sx={{ fontWeight: "bold", py: 2, color: "text.text3" }}>
                  {t("meal2")} <span style={{ fontSize: "0.72rem", fontWeight: "normal", opacity: 0.8 }}>{t("lunch")}</span>
                </TableCell>
                <TableCell sx={{ fontWeight: "bold", py: 2, color: "text.text3" }}>
                  {t("meal3")} <span style={{ fontSize: "0.72rem", fontWeight: "normal", opacity: 0.8 }}>{t("dinner")}</span>
                </TableCell>

                <TableCell sx={{ fontWeight: "bold", py: 2, color: "text.text3" }}>{t("colStatus")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredHistory.map((row, index) => {
                // دالة مساعدة لرسم شروط الحالات والأيقونات المطلوبة بدقة
                const renderMealCell = (statusValue) => {
                  if (statusValue === "Checked") {
                    return (
                      <Stack direction="row" spacing={0.8} alignItems="center">
                        <CheckCircleIcon sx={{ fontSize: 18, color: theme.palette.aprove }} />
                        <Typography variant="body2" fontWeight="bold" color="text.text1">{t("checked")}</Typography>
                      </Stack>
                    );
                  } else if (statusValue === "Missed" || statusValue === "Partial") {
                    return (
                      <Stack direction="row" spacing={0.8} alignItems="center">
                        <CancelIcon sx={{ fontSize: 18, color: theme.palette.reject }} />
                        <Typography variant="body2" fontWeight="bold" color="text.text1">{t("unchecked")}</Typography>
                      </Stack>
                    );
                  } else {
                    // في حال كانت "Planned" أي لم يضع المدرب طعاماً بهذه الوجبة
                    return (
                      <Stack direction="row" spacing={0.8} alignItems="center">
                        <HorizontalRuleIcon sx={{ fontSize: 18, color: "text.text3" }} />
                        </Stack>
                    );
                  }
                };

                return (
                  <TableRow key={index} sx={{ "&:last-child td": { border: 0 }, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}` }}>
                    <TableCell sx={{ py: 2.2, fontWeight: "bold", color: "text.text1" }}>{row.date}</TableCell>
                    
                    {/* Meal 1 */}
                    <TableCell sx={{ py: 2.2 }}>{renderMealCell(row.breakfast)}</TableCell>

                    {/* Meal 2 */}
                    <TableCell sx={{ py: 2.2 }}>{renderMealCell(row.lunch)}</TableCell>

                    {/* Meal 3 */}
                    <TableCell sx={{ py: 2.2 }}>{renderMealCell(row.dinner)}</TableCell>

                    {/* Status Badge */}
                    <TableCell sx={{ py: 2.2 }}>
                    <StatusBadge status={row.status}>
  {row.status === "PERFECT" ? t("perfect") : row.status === "EMPTY" ? t("empty") : t("partial")}
</StatusBadge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};



export default NutritionTab;