import React from "react";
import {
  styled,
  Paper,
  Box,
  LinearProgress,
  Typography,
  Button,
  Grid,
  Avatar,
  Stack,
  useTheme,
  alpha,Chip
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { fetchMyPlayersFromBackend, mapBackendMyPlayersToLegacyShape } from "./api-Player";

import { sendPlayerInvitationToBackend } from "../componCoach/api-InvitePlayerModal";

import InvitePlayerModal from "../componCoach/InvitePlayerModal";
import { useTranslation } from "react-i18next";

const PageContainer = styled(Box)(({ theme }) => ({
  width: "100%",
  padding: "20px",
}));

const HeaderSection = styled(Box)(({ theme }) => ({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  marginBottom: "40px",
}));


const StatsContainer = styled(Box)(({ theme }) => ({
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





const StatCard = styled(Box)(({ theme }) => ({
  padding: theme.spacing(3),

  height: "135px",
   flex: 1,   
  borderRadius: "12px",
  textAlign: "center",

  boxShadow: theme.palette.boxShadow.MuiCard,
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  

  "& .stat-label": {
    color: theme.palette.text.text4,
    fontSize: "0.85rem",
    marginBottom: "8px",
    display: "block",
  },
  "& .stat-value": {
    fontWeight: "800",
    fontSize: "1.8rem",
    color: theme.palette.text.text2,
  },
  "& .stat-sub": {
    fontSize: "0.75rem",
    color: theme.palette.sidebar.itemActiveText,
    fontWeight: 600,
  },
}));

const PlayerCard = styled(Paper)(({ theme }) => ({
  padding: "30px 20px",
  borderRadius: "20px",
  width:"20rem",
  height:"25rem",
  textAlign: "center",
  boxShadow: theme.palette.boxShadow.MuiCard,
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  transition: "transform 0.2s",
  "&:hover": {
    transform: "translateY(-5px)",
    boxShadow: "0px 15px 30px rgba(0,0,0,0.1)",
  },
}));

const EmptyStateCard = styled(Paper)(({ theme }) => ({
  padding: "60px",
  borderRadius: "24px",
  textAlign: "center",
  maxWidth: "600px",
  margin: "40px auto",
  boxShadow: theme.palette.boxShadow.MuiCard,
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
}));

const StyledProgressBar = styled(LinearProgress)(({ theme, status }) => ({
  height: 8,
  borderRadius: 5,
  margin: "15px 0",
  backgroundColor: theme.palette.divider,
  "& .MuiLinearProgress-bar": {
    backgroundColor:
      status === "active" ? theme.palette.verify : theme.palette.reject,
  },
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

const Player = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("translation", { keyPrefix: "player" });
  const [playersList, setPlayersList] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, expired: 0 });
  const [coachId, setCoachId] = useState(null);
 const theme = useTheme();

const [openInviteModal, setOpenInviteModal] = useState(false);


useEffect(() => {
    const loadPlayers = async () => {
      // الباك اند بياخد الكوتش من التوكن مباشرة (request.user.coach_profile)،
      // ما بده أي id يترسل بالطلب
      const apiResponse = await fetchMyPlayersFromBackend();
      const result = mapBackendMyPlayersToLegacyShape(apiResponse);
      setPlayersList(result.detailedPlayers);
      setStats(result.stats);
      setCoachId(result.coachId);
    };
    loadPlayers();
  }, []);






  // دالة الانتقال لبروفايل اللاعب - playerProfileId هو PlayerProfile.id
  // الحقيقي (مش User.id)، نفس الـ id يلي /api/player/profile-overview/ بتتوقعه
    const handleViewProfile = (player) => {
    navigate("/coachlayout/profile-player-view", {  state: { targetUserId: player.playerProfileId } } );
  };

  const subscriptionPlans = (player) => {
    navigate(`/coachlayout/subscription-plans`, {
      state: { playerId: player?.playerProfileId,
         coachId: coachId },
    });
  };




  // دالة معالجة إرسال الدعوة - الباك اند بيبعت إيميل حقيقي للاعب المدعو
const handleSendPlayerInvitation = async (playerEmail) => {
    const result = await sendPlayerInvitationToBackend(playerEmail);
    alert(result.message);
    if (result.success) {
      setOpenInviteModal(false);
    }
  };






  return (
    <PageContainer>
      {/* قسم العنوان */}
      <HeaderSection>
        <Box>
          <Typography
            variant="h4"
            fontWeight="bold"
            sx={{ color: "text.text2", mb: 1 }}
          >
            {t("title")}
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: "text.text4", opacity: 0.7 }}
          >
            {t("subtitle")}
          </Typography>
        </Box>


  <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={() => setOpenInviteModal(true)}
          sx={{ borderRadius: "12px", px: 4, py: 1.2 }}
        >
          {t("inviteNewPlayer")}
        </Button>



      </HeaderSection>

      {/* قسم الإحصائيات */}

      <StatsContainer >
      
          <StatCard elevation={0}>
            <span className="stat-label">{t("totalPlayer")}</span>
            <span className="stat-value">
              {stats.total}
              <span className="stat-sub">{t("thisMonth")}</span>
            </span>
          </StatCard>

          <StatCard elevation={0}>
            <span className="stat-label">{t("activeSubscriptions")}</span>
            <span className="stat-value">
              {stats.active} <StatusDot colorType="aprove" />
            </span>
          </StatCard>

          <StatCard elevation={0}>
            <span className="stat-label">{t("expiredPending")}</span>
            <span className="stat-value">
              {stats.expired} <StatusDot colorType="pending" />
            </span>
          </StatCard>
      
      </StatsContainer>

      {/* عرض المحتوى بناءً على عدد اللاعبين */}
      {playersList.length === 0 ? (
        <EmptyStateCard>
          <Box sx={{ mb: 3 }}>
            <AssignmentIcon
              sx={{
                fontSize: 60,
                color: "sidebar.itemActiveText",
                opacity: 0.5,
              }}
            />
          </Box>

          <Typography
            variant="h6"
            fontWeight="bold"
            sx={{ color: "text.text2", mb: 1 }}
          >
            {t("noPlayersYet")}
          </Typography>

          <Typography
            variant="body2"
            sx={{ color: "text.text4", mb: 4, px: 5 }}
          >
            {t("noPlayersDesc")}
          </Typography>
          <Button
            variant="contained"
            onClick={subscriptionPlans}
            sx={{ px: 4, borderRadius: "12px" }}
          >
            {t("manageSubscriptionPlans")}
          </Button>
        </EmptyStateCard>
      ) : (
        <Grid container spacing={3}>
          {playersList.map((player) =>  {
            const isActive = player.status === "active";
            return (

            <Grid item xs={12} sm={6} md={4} key={player.playerProfileId}>
              <PlayerCard>
                <Avatar
                  src={player.image}
                  alt={player.name}

                  sx={{
                    width: 85,
                    height: 85,
                    mx: "auto",
                    mb: 2,
                    border: "4px solid",
                    borderColor: "background.default",
                  }}
                />

                <Typography
                  variant="h6"
                  fontWeight="700"
                  sx={{ color: "text.text2" }}
                >
                  {player.name}
                </Typography>

                <Typography variant="body2" color="text.text4" sx={{ mb: 3 }}>
                  {t("goal", { goal: player.goal })}
                </Typography>














                <Box sx={{ textAlign: "left", px: 0, mb: 3 }}>


                  <Stack direction="row" justifyContent="space-between" alignItems="center"  sx={{ width: "100%" }} >
                    <Typography
                      variant="caption"
                      fontWeight="700"

                     sx={{ color: isActive ? "text.text1" : "error.main", 
                  
                      flexGrow: 1,   
                      textAlign: "left"
                     }}
                    >

   {isActive ? t("subscriptionDaysLeft", { count: player.daysLeft }) : t("subscriptionExpired")}
                      </Typography>




                      
                      {isActive ? (
                        <Typography variant="caption" fontWeight="bold" sx={{ color: "success.main" ,  textAlign: "right",  whiteSpace: "nowrap" }}>
                          {t("active")}
                        </Typography>

                      )
                      : (
                        <Chip
                          label={t("actionRequired")}
                          size="small" 
                          sx={{ 
                            height: 18, 
                            fontSize: "0.6rem", 
                            fontWeight: "bold", 
                            bgcolor: alpha(theme.palette.error.main, 0.08), 
                            color: "error.main" ,
                            ml: 1
                          }} 
                        />
                      )}





                  </Stack>








                  <StyledProgressBar
                    variant="determinate"
                    value={isActive ? (player.daysLeft / 30) * 100 : 100}
                    status={player.status}
                  />
                </Box>





















                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => handleViewProfile(player)}
                  sx={{ mt: 1, py: 1.3, borderRadius: "12px", fontWeight: "bold" }}
                >
                  {t("viewProfile")}
                </Button>
              </PlayerCard>
            </Grid>
                    );
          })}

        </Grid>
      )}

      

  <InvitePlayerModal 
        open={openInviteModal}
        onClose={() => setOpenInviteModal(false)}
        onSend={handleSendPlayerInvitation}
      />

    </PageContainer>
  );
};

export default Player;
