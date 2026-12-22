import React, { useState, useEffect } from "react";
import {
  Typography,
  Box,
  Paper,
  styled,
  Avatar,
  Divider,
  List,
  Button,
  
  Chip,
  ListItemAvatar,
  ListItem,
  ListItemText,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import InvitePlayerModal from "../componCoach/InvitePlayerModal";
import { fetchCoachDashboardFromBackend, mapBackendCoachDashboardToLegacyShape } from "./api-DashboardCoach";

import { sendPlayerInvitationToBackend } from "../componCoach/api-InvitePlayerModal";

import { useTranslation } from "react-i18next";

const PageContainer = styled(Box)(({ theme }) => ({
  width: "100%",
  
  "& .MuiPaper-root": {
    maxWidth: "none !important",
  },
}));
const HeaderPaper = styled(Paper)(({ theme }) => ({
  padding: "20px 32px",
  borderRadius: "16px",
  width: "100%",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "32px",
  boxShadow: theme.palette.boxShadow.MuiCard,
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
}));
const WelcomeText = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.text2,
  fontWeight: 700,
  fontSize: "1.5rem",
}));

const StatCard = styled(Box)(({ theme }) => ({

  height: "135px",

 display: "flex",         
   flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: theme.spacing(3),
  
   flex: 1,              
  maxWidth: "none !important",
  borderRadius: "16px",
  boxSizing: "border-box",   
  boxShadow: theme.palette.boxShadow.MuiCard,
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  
  "& .stat-label": {
    color: theme.palette.text.text4,
    fontSize: "0.85rem",
    fontStyle: "italic",
    marginBottom: "12px",
    display: "block",
    whiteSpace: "nowrap", 
  },
  "& .stat-value": {
    fontWeight: "900",
    fontSize: "2.2rem",
    color: theme.palette.primary.main,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },




}));

const DashboardCard = styled(Paper)(({ theme }) => ({
  padding: "28px",
  // width: "724px",
   width: "100%",
  borderRadius: "20px",
  boxShadow: theme.palette.boxShadow.MuiCard,
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  height: "100%",
}));



const StatusDot = styled(Box, {
  shouldForwardProp: (prop) => prop !== "colorType",
})(({ theme, colorType }) => ({
  display: "inline-block",
  width: "10px",
  height: "10px",
  borderRadius: "50%",
  marginLeft: "8px",
  backgroundColor:
    colorType === "aprove" ? theme.palette.aprove : theme.palette.pending,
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








const DashboardCoach = () => {
  const [coach, setCoach] = useState(null);
  const [stats, setStats] = useState({ total: 0, active: 0, expiringSoon: 0, revenue: 0 });

   const [recentActivity, setRecentActivity] = useState([]);

const [openInviteModal, setOpenInviteModal] = useState(false);


  const { t } = useTranslation("translation", { keyPrefix: "dashboardCoach" });

useEffect(() => {
    const loadDashboard = async () => {
      // الباك اند بياخد الكوتش من التوكن مباشرة، ما بده أي id يترسل بالطلب
      const apiResponse = await fetchCoachDashboardFromBackend();
      const dashboardData = mapBackendCoachDashboardToLegacyShape(apiResponse);

      if (dashboardData) {
        setCoach(dashboardData.fullCoach);
        setStats(dashboardData.stats);
        setRecentActivity(dashboardData.recentActivity);
      }
    };
    loadDashboard();
  }, []);















  // دالة معالجة إرسال الدعوة - الباك اند بيبعت إيميل حقيقي للاعب المدعو
const handleSendPlayerInvitation = async (playerEmail) => {
    const result = await sendPlayerInvitationToBackend(playerEmail);
    alert(result.message);

    // إذا نجح الأمر، أغلق النافذة
    if (result.success) {
      setOpenInviteModal(false);
    }
  };






















  if (!coach) return null; // الـ Layout سيتكفل بالتحويل إذا لم يوجد مستخدم




  return (
    <PageContainer>
      {/* 1. قسم الترحيب */}
      <HeaderPaper elevation={0}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <WelcomeText variant="h3">
           {t("welcomeText", { name: coach.full_name })}
          </WelcomeText>

          <Chip
            label={t("coachChip")}
            size="small"
            sx={{
              bgcolor: "sidebar.itemActiveBg",
              color: "sidebar.itemActiveText",
              fontWeight: "bold",
            }}
          />
          <Chip
            label={t("verifiedChip")}
            size="small"
            sx={{ bgcolor: "#E8F5E9", color: "aprove", fontWeight: "bold" }}
          />
        </Box>
        <Button
          variant="contained"
          startIcon={<PersonAddIcon/>}
          onClick={() => setOpenInviteModal(true)} 
          sx={{ borderRadius: "12px", px: 4, py: 1.2 }}
        >
           {t("inviteBtn")}
        </Button>
      </HeaderPaper>





      {/* 2. الإحصائيات  */}
      <StatsContainer>
      
          <StatCard elevation={0}>
            <span className="stat-label">{t("totalPlayers")}</span>
            <span className="stat-value">{stats.total}</span>
          </StatCard>
        

      
          <StatCard elevation={0}>
            <span className="stat-label">{t("activeSubs")}</span>
            <span className="stat-value">
              {stats.active} <StatusDot colorType="aprove" />
            </span>
          </StatCard>
    

    
          <StatCard elevation={0}>
            <span className="stat-label">{t("expiringSoon")}</span>
            <span className="stat-value">
              {stats.expiringSoon} <StatusDot colorType="pending" />
            </span>
          </StatCard>
  

    
          <StatCard elevation={0}>
            <span className="stat-label">↑ {t("monthlyRevenue")}</span>
            <span className="stat-value">${stats.revenue}</span>
          </StatCard>
    
      </StatsContainer>









      {/* 3. الأنشطة والتنبيهات */}

        <Box sx={{ width: "100%" }}>
          <DashboardCard elevation={0}>
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{ mb: 2, color: "text.text2" }}
            >
            {t("recentActivityTitle")}
            </Typography>
            <Divider sx={{ mb: 2 }} />
             {recentActivity.length === 0 ? (
            <Typography sx={{ py: 4, textAlign: 'center', color: 'text.text3', fontStyle: 'italic' }}>
              {t("noActivity")}
            </Typography>
          ) : (
            <List>
              {recentActivity.map((activity, index) => (
                <ListItem key={`${activity.type}-${activity.timestamp}-${index}`} sx={{ px: 0, py: 1.5 }}>
                  <ListItemAvatar>
                    <Avatar src={activity.image} sx={{ bgcolor: "#F0F2F5", width: 45, height: 45 }}>
                      {activity.name.charAt(0)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={activity.message || t("loggedWorkout", { name: activity.name })}
          secondary={activity.time || t("recently")}
           primaryTypographyProps={{ fontWeight: 700, fontSize: "0.95rem", color: "text.text1" }}
                    secondaryTypographyProps={{ fontSize: "0.8rem", mt: 0.5 }}
                  />
                </ListItem>
              ))}
            </List>
          )}

          </DashboardCard>
        </Box>






  <InvitePlayerModal 
        open={openInviteModal}
        onClose={() => setOpenInviteModal(false)}
        onSend={handleSendPlayerInvitation}
      />


    </PageContainer>
  );
};

export default DashboardCoach;
