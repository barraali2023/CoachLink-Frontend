import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { useTranslation } from "react-i18next";
import StarIcon from "@mui/icons-material/Star";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { fetchPlayerDashboardFromBackend, mapBackendDashboardToLegacyShape } from "./api-DashboardPlayer";


import RaitingAndReviews from "./componDashboardPlayer/raitingAndReviews/RaitingAndReviews";
import { sendCoachRatingToBackend } from "./componDashboardPlayer/raitingAndReviews/api-RaitingAndReviews";



import CalorieGauge from "../componPlayer/CalorieGaugeCircle.jsx";

import {
  Box,
  styled,
  Divider,
  Card,
  alpha,
  Typography,
  Avatar,
  Button,
  useTheme,
} from "@mui/material";

import WeightChart from "./componDashboardPlayer/WeightChart";

import { useNavigate } from "react-router-dom";


const PageContainer = styled(Box)(({ theme }) => ({
  width: "100%",
  paddingBottom: theme.spacing(4),
}));

const HeaderPaper = styled(Card)(({ theme }) => ({
  borderRadius: "20px",
  padding: theme.spacing(3, 4),
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: "none",
  boxSizing: "border-box",

  justifyContent: "space-between",
  alignItems: "center",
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

const StatCard = styled(Card)(({ theme }) => ({
  flex: 1,
  height: '30vh',
  minHeight: "300px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  padding: theme.spacing(3),
  background: theme.palette.background.paper,
  borderRadius: "24px",
  boxSizing: "border-box",
  boxShadow: theme.palette.boxShadow.MuiCard,
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
}));







const TaskItem = styled(Button)(({ theme }) => ({
  flex: 1,
  height: "20vh",

  display: "flex",
  flexDirection: "column",
  justifyContent: "center", 
  alignItems: "center",


  padding: theme.spacing(2),


  borderRadius: "24px",



  backgroundColor: theme.palette.background.paper,

  border: `1px solid ${theme.palette.divider}`,

  textTransform: "none",
  
  transition: "all 0.3s ease",

color: "inherit", 

  "&:hover": {
    transform: "translateY(-6px)",
    backgroundColor: theme.palette.background.paper,
    boxShadow: theme.palette.boxShadow.MuiCard,
  },
}));




const CoachSummaryBox = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(2),
  padding: theme.spacing(1.5, 2),
  borderRadius: "16px",
  backgroundColor: alpha(theme.palette.primary.main, 0.03),
  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
}));

const StatsContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "row",
  gap: theme.spacing(3),
  width: "100%",
  marginBottom: theme.spacing(4),

  [theme.breakpoints.down("md")]: {
    flexDirection: "column",
  },
}));

const DashboardPlayer = () => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "dashboardPlayer" });
  const { userData, userId } = useOutletContext();
  const [data, setData] = useState(null);
  const [openRate, setOpenRate] = useState(false);
  const navigate = useNavigate();

  // جلب داشبورد اللاعب الحقيقي من الباك اند - نداء واحد بيغطي: الكوتش
  // الحالي، الباقة، السعرات المستهلكة/المستهدفة لليوم الحالي، آخر وزن،
  // ومخطط الوزن كامل (كله موجود بنفس PlayerDashboardView بالباك اند)
  useEffect(() => {
    const loadDashboard = async () => {
      const apiResponse = await fetchPlayerDashboardFromBackend();
      setData(mapBackendDashboardToLegacyShape(apiResponse));
    };
    loadDashboard();
  }, [userId]);


  // إرسال التقييم - POST /api/player/rate-coach/ حقيقي
const handleReview = async (rating) => {
  const result = await sendCoachRatingToBackend({ coachId: data.currentCoach.id, rating });
  if (!result.ok) {
    alert(result.message);
    return;
  }
  setOpenRate(false);
  alert(t("thankYouFeedback"));
};





  if (!data) return null;


  // استخراج اسم الباقة والأيام المتبقية
const planName = data.packageName;
const daysLeft = data.subscription?.daysLeft || 0;








 //  أحدث وزن + مخطط الوزن - جايين جاهزين من الباك اند الحقيقي (PlayerDashboardView)
  const latestWeight = data.latestWeight ?? "--";
  const dynamicChartData = data.dynamicChartData || [];









  const tasks = [
    {
      title: t("taskWorkoutTitle"),
      sub: t("taskWorkoutSub"),
      icon: <FitnessCenterIcon />,
      color: theme.palette.primary.main,
     path: "workout",
    },
    {
      title: t("taskMealTitle"),
      sub: t("taskMealSub"),
      icon: <RestaurantIcon />,
      color: theme.palette.pending,
       path: "nutirition-program-player",
    },
    {
      title: t("taskCheckInTitle"),
      sub: t("taskCheckInSub"),
      icon: <CheckCircleIcon />,
      color: theme.palette.aprove,
       path: "",
    },
  ];

  return (
    <PageContainer>
      {/* قسم الترحيب ومعلومات المدرب */}

      <HeaderPaper>
        <Box>
          <Typography
            variant="h3"
            fontWeight="900"
            sx={{ color: "text.text1" }}
          >
            {" "}
            {t("goodMorning", { name: userData?.full_name.split(" ")[0] })}
          </Typography>
          <Typography variant="body1" sx={{ color: "text.text3", mt: 0.5 }}>
            {t("motivationSub")}
          </Typography>
        </Box>

        {data.coachUser && (
          <CoachSummaryBox>
            <Avatar
              src={data.coachUser.image}
              sx={{
                width: 55,
                height: 55,
                border: `2px solid ${theme.palette.background.paper}`,
              }}
            />

            <Box>
              <Typography
                variant="caption"
                sx={{ color: "text.text3", fontWeight: 700, display: "block" }}
              >
                {t("currentCoach", { name: data.coachUser.full_name })}
              </Typography>



              <Typography variant="body2" display="block" fontWeight="900">
                  {t("planDaysLeft", { plan: planName, days: daysLeft })}
              </Typography>




              <Button
                startIcon={<StarIcon />}
                size="small"
                variant="outlined"
                onClick={() => setOpenRate(true)}
                sx={{
                  mt: 0.5,
                  borderRadius: "12px",
                  color: "rate",
borderColor:"rate",
                  fontSize: "0.7rem",
                }}
              >
                {" "}
                {t("rateCoach")}
              </Button>
            </Box>
          </CoachSummaryBox>
        )}
      </HeaderPaper>

      {/* الكروت الرئيسية (السعرات والوزن) */}

      <StatsContainer>
        <StatCard>
          <Typography
            variant="h6"
            fontWeight="800"
            alignSelf="flex-start"
            sx={{ mb: 2 }}
          >
            {t("dailyCalories")}
          </Typography>

          <CalorieGauge
  consumedKcal={data.nutritionStats?.consumedKcal || 0}
  targetKcal={data.nutritionStats?.targetKcal || 2000}
/>
        </StatCard>
{/* مخطط الاوزان   */}
        <StatCard>
          <Typography
            variant="h6"
            fontWeight="800"
            alignSelf="flex-start"
            sx={{ mb: 2 }}
          >
            {t("bodyWeight")}
          </Typography>
        
        {/* استدعاء الرسم البياني */}
  <WeightChart chartData={dynamicChartData}  />
  {/* عرض الوزن   */}
          <Box sx={{ flexGrow: 1, display: "flex", alignItems: "center" }}>
            <Typography variant="h2" fontWeight="900">
                 {latestWeight}{" "}
              <Typography component="span" variant="h5" color="text.text3">
                kg
              </Typography>
            </Typography>
          </Box>
        </StatCard>
      </StatsContainer>

      <Divider sx={{ mb: 4 }} />

      {/* قسم المهام  */}
      <Typography variant="h5" fontWeight="900" sx={{ mb: 3, mt: 3 }}>
        {t("todaysTasks")}
      </Typography>

      <StatsContainer>

        {tasks.map((task, index) => (
          <TaskItem key={index} 
          onClick={() => navigate(task.path)} 
          >
            <Avatar
              sx={{
                bgcolor: alpha(task.color, 0.1),
                color: task.color,
                width: 50,
                height: 50,
              
                 mb: 3,
                mt:2,

              }}

            >
              {task.icon}
            </Avatar>

            <Box sx={{ textAlign: "center"}}> 
               <Typography
          variant="subtitle1"
          fontWeight="800"
          sx={{ lineHeight: 1.2, color: "text.text1" ,  mb: 2}}
        >
                {task.title}
              </Typography>
            
        <Typography variant="caption" sx={{ color: "text.text3", display: "block" , mb :1 }}>
                {task.sub}
              </Typography>
            </Box>
          </TaskItem>
        ))}
      </StatsContainer>

      {/* نافذة التقييم  */}
      <RaitingAndReviews
        open={openRate}
        onClose={() => setOpenRate(false)}
        coachName={data.coachUser?.full_name}
        coachAvatar={data.coachUser?.image}
        onSubmit={handleReview}
      />
    </PageContainer>
  );
};

export default DashboardPlayer;
