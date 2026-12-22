import React  from "react";
import {
  Box,
  Card,
  Typography,
  Stack,
  LinearProgress,
  styled,Button ,
  useTheme,alpha
} from "@mui/material";
import WarningIcon from "@mui/icons-material/Warning";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
// import { getPlayerProfileDetails } from "./api-ProfilePlayerPrivate";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
const StatBox = styled(Box)(({ theme }) => ({
  flex: 1,
  padding: "24px",
  borderRadius: "16px",
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,

  boxShadow: "none",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
}));

const ProfileTab =({ player, isCoach }) => {
  const theme = useTheme();
   const navigate = useNavigate();
   const { t } = useTranslation("translation", { keyPrefix: "profileTab" });
 
  

 if (!player) return null;

  return (
    <Stack spacing={4} sx={{ width: "100%" }}>
      {/* 1. صف المؤشرات الرياضية  */}
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={3}
        sx={{ width: "100%" }}
      >
        {/* العمر */}
        <StatBox>
          <Typography
            variant="h6"
            sx={{
              color:  theme.palette.text.text3,
            
              display: "block",
              mb: 1,
            }}
          >
            {t("age")}
          </Typography>
          <Typography
            variant="h2"
            fontWeight="bold"
            sx={{ color:theme.palette.text.text1 }}
          >
            {player.age}{" "}
            <Typography
              component="span"
              sx={{ color: (theme) => theme.palette.text.text3 }}
              variant="body2"
            >
              {t("yearsOld")}
            </Typography>
          </Typography>
        </StatBox>
        {/* الطول */}
        <StatBox>
          <Typography
          variant="h6"
            sx={{
              color: (theme) => theme.palette.text.text3,
          
              display: "block",
              mb: 1,
            }}
          >
            {t("height")}
          </Typography>
          <Typography
            variant="h2"
            fontWeight="bold"
            sx={{ color: (theme) => theme.palette.text.text1 }}
          >
            {player.height}{" "}
            <Typography
              component="span"
              sx={{ color: (theme) => theme.palette.text.text3 }}
              variant="body2"
            >
              cm
            </Typography>
          </Typography>
        </StatBox>

        {/* الوزن  */}

        <StatBox>
          <Typography
            variant="h6"
            sx={{
              color: (theme) => theme.palette.text.text3,
            
              display: "block",
              mb: 1,
            }}
          >
            {t("weight")}
          </Typography>

          <Typography
            variant="h2"
            fontWeight="bold"
            sx={{ color: (theme) => theme.palette.text.text1, mb: 0.5 }}
          >
            {/*  عرض الوزن الفعلي الأخير إن وجد باليوميات، وإلا الوزن المبدئيةمن ملف ال api  */}
            {player.weight}{" "}
            <Typography
              component="span"
              sx={{ color: (theme) => theme.palette.text.text3 }}
              variant="body2"
            >
              kg
            </Typography>
          </Typography>
          {/* الشارة الحمرا  */}
          <Typography
            variant="caption"
            sx={{ color: theme.palette.reject, fontWeight: "bold" }}
          >
            {t("weightChangeThisMonth", { change: player.weightChange })}
          </Typography>
        </StatBox>

        {/* مدة التدريب */}
        <StatBox>
          <Typography
          variant="h6"
            sx={{
              color:  theme.palette.text.text3,
            
              display: "block",
              mb: 1,
            }}
          >
            {t("trainingAge")}
          </Typography>
          <Typography
            variant="h2"
            fontWeight="bold"
            sx={{ color:  theme.palette.text.text1 }}
          >
            {player.trainingAge}{" "}
            <Typography
              component="span"
              sx={{ color:theme.palette.text.text3 }}
              variant="body2"
            >
              {t("years")}
            </Typography>
          </Typography>
        </StatBox>

        {/*    الهدف    */}
        <StatBox
          sx={{
            border: "2px solid",
        
          }}
        >
          <Typography
       variant="h6"
            sx={{
              color:  theme.palette.text.text3,
            
              display: "block",
              mb: 1,
            }}
          >
            {t("goal")}
          </Typography>
          <Typography
            variant="h5"
            fontWeight="bold"
            sx={{ color: (theme) => theme.palette.text.text2, mb: 0.5,
              textAlign: "center" }}
          >
            {player.goal}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: (theme) => theme.palette.text.text3 }}
          >
            {t("targetIdealBody")}
          </Typography>
        </StatBox>
      </Stack>

      {/* 2. قسم الحالة الطبية والتقرير عن الإصابات */}
      <Card
        sx={{
          p: 4,
          borderRadius: "24px",
          bgcolor: "background.paper",
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography
          variant="h6"
          fontWeight="bold"
          sx={{ color: "text.text1", mb: 3 }}
        >
          {t("medicalProfile")}
        </Typography>

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 4,
            width: "100%",
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: "bold",
                color: "text.text3",
                display: "block",
                mb: 1,
              }}
            >
              {t("healthStatusConditions")}
            </Typography>
            <Typography
              variant="body1"
              sx={{ color: "text.text1", lineHeight: 1.6 }}
            >
              {player.healthStatus} 
            </Typography>
          </Box>

          <Box sx={{ flex: 1 }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: "bold",
                color: "text.text3",
                display: "block",
                mb: 1,
              }}
            >
              {t("injuryReport")}
            </Typography>
            {player.hasInjuries ? (
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  p: 2,
                  borderRadius: "12px",
                  bgcolor: theme.palette.warningBanner,
                  border: "1px solid",
                  borderColor: theme.palette.warningText,
                  color: theme.palette.warningText,
                }}
              >
                <WarningIcon />
                <Box>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {t("currentInjury")}
                  </Typography>
                  <Typography variant="caption">
                    {player.injuryDetails}
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Typography
                variant="body2"
                color="success.main"
                fontWeight="bold"
              >
                {t("noInjuries")}
              </Typography>
            )}
          </Box>
        </Box>
      </Card>

      {/* 3. كروت الخطط الفعالة الحالية بالأسفل */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 4, width: "100%" }}>
        
        {/* كارت خطة التمرين */}
        <Box sx={{ flex: 1, display: "flex" }}>
          <Card
            sx={{
              p: 3,
              borderRadius: "20px",
              border: `1px solid ${theme.palette.divider}`,
              bgcolor: "background.paper",
              width: "100%",
              minHeight: "180px", 
                height:"26vh",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxSizing: "border-box"
            }}
          >
            <Box sx={{ width: "100%" }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 3 }}>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3", display: "block", mb: 1 }}>
                    {t("activeWorkoutPlan")}
                  </Typography>
                  <Typography variant="h5" fontWeight="bold" sx={{ color: "text.text1" }}>
                    {player.activeWorkoutName}
                  </Typography>
                </Box>

                <Box sx={{ bgcolor: (theme) => theme.palette.sidebar.itemActiveBg, color: "primary.main", p: 2, borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <FitnessCenterIcon sx={{ fontSize: 24 }} />
                </Box>
              </Box>

              <LinearProgress
                variant="determinate"
                value={player.workoutProgressPercent}
                sx={{ height: 8, borderRadius: 5, mb: 1.5, bgcolor: (theme) => alpha(theme.palette.primary.main, 0.3) }}
              />
            </Box>

            {/* الجزء السفلي: النص والزر  */}
            <Box sx={{ mt: 2, pt: 2, borderTop: `1px solid ${theme.palette.divider}`, display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
              <Typography variant="caption" color="text.text3" fontWeight="bold">
                {t("weeksCompleted", { completed: player.completedWeeksCount, total: player.totalWeeksCount })}
              </Typography>

              {isCoach && (
                <Button
                  variant="contained"
                  size="small"
                  sx={{ borderRadius: "10px", textTransform: "none", fontWeight: "bold", px: 3, flexShrink: 0 }}
                  onClick={() => navigate("/coachlayout/create-program", { state: { selectedPlayerId: player.userId } })}
                >
                  {t("editWorkout")}
                </Button>
              )}
            </Box>
          </Card>
        </Box>

        {/* كارت خطة التغذية */}
        <Box sx={{ flex: 1, display: "flex" }}>
          <Card
            sx={{
              p: 3,
              borderRadius: "20px",
              border: `1px solid ${theme.palette.divider}`,
              bgcolor: "background.paper",
              width: "100%",
              minHeight: "180px",
              height:"26vh",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxSizing: "border-box"
            }}
          >
            <Box sx={{ width: "100%" }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: "bold", color: "text.text3", display: "block", mb: 1 }}>
                    {t("activeNutritionPlan")}
                  </Typography>
                  <Typography variant="h5" fontWeight="bold" sx={{ color: "text.text1" , mb :2}}>
                    {player.activeNutritionName}
                  </Typography>
                </Box>

                <Box sx={{ bgcolor: theme.palette.kcal.bg, color: theme.palette.kcal.text, p: 2, borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <RestaurantIcon sx={{ fontSize: 24 }} />
                </Box>
              </Box>
            </Box>

            {/* الجزء السفلي: الماكروز والزر  */}
            <Box sx={{ mt: 2, pt: 2, borderTop: `1px solid ${theme.palette.divider}`, display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
              <Stack direction="row" spacing={3}>
                <Box>
                  <Typography variant="caption" color="text.text3" fontWeight="bold" display="block">{t("carbs")}</Typography>
                  <Typography variant="body1" fontWeight="bold" color="text.text1">{player.carbsPercent}%</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.text3" fontWeight="bold" display="block">{t("protein")}</Typography>
                  <Typography variant="body1" fontWeight="bold" color="text.text1">{player.proteinPercent}%</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.text3" fontWeight="bold" display="block">{t("fats")}</Typography>
                  <Typography variant="body1" fontWeight="bold" color="text.text1">{player.fatPercent}%</Typography>
                </Box>
              </Stack>

              {isCoach && (
                <Button
                  variant="contained"
                  size="small"
                  sx={{ borderRadius: "10px", textTransform: "none", fontWeight: "bold", px: 3, flexShrink: 0 }}
                  onClick={() => navigate("/coachlayout/nutirition-program-coach", { state: { selectedPlayerId: player.userId } })}
                >
                  {t("editDiet")}
                </Button>
              )}
            </Box>
          </Card>
        </Box>

      </Box>
    </Stack>
  );
};

export default ProfileTab;
