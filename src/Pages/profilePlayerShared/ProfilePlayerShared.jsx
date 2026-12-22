import React, { useState, useEffect } from "react";
import { Box, Card, Typography, Avatar, Chip, Stack,  Tabs, Tab, styled} from "@mui/material";
import {
  fetchPlayerProfileOverviewFromBackend,
  mapBackendProfileOverviewToLegacyShape,
} from "./api-ProfilePlayerShared";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import ProfileTab from "./ProfileTab";
import WeightTab from "./WeightTab";
import WorkoutsTab from "./WorkoutsTab";
import NutritionTab from "./NutritionTab";

const ProfileHeaderCard = styled(Card)(({ theme }) => ({
  borderRadius: "24px",
  padding: "32px",
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: theme.palette.boxShadow.MuiCard,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  width: "100%",
  boxSizing: "border-box",
  [theme.breakpoints.down("sm")]: {
    flexDirection: "column",
    gap: "20px",
    textAlign: "center",
  },
}));






const  ProfilePlayerShared = ({ targetUserId: propTargetUserId, selfPlayerProfileId })  => {
 const location = useLocation();
 const { t } = useTranslation("translation", { keyPrefix: "profilePlayerShared" });
  const [player, setPlayer] = useState(null);
  const [activeTab, setActiveTab] = useState(0);




 //  التحقق من دور المستخدم الحالي (هل هو مدرب أم لاعب؟) - من الحساب
 //  الحقيقي المسجل دخولو فعلياً (currentUser محفوظ وقت تسجيل الدخول من
 //  الباك اند)، مش من users_storage الموك
  const rawCurrentUser = localStorage.getItem("currentUser") || sessionStorage.getItem("currentUser");
  const currentUser = rawCurrentUser ? JSON.parse(rawCurrentUser) : null;
  const isCoach = currentUser?.role === "coach";


  // دمج الاحتمالات لمعرفة معرّف اللاعب المستهدف بدقة
  const targetUserId = propTargetUserId || location.state?.targetUserId || null;

// تحديد المعرف النهائي (لازم يكون PlayerProfile.id، مش User.id): لو مدرب
// فاتح بروفايل لاعب معيّن بيجي targetUserId (PlayerProfile.id حقيقي ممرر
// من Player.jsx)، وإلا (اللاعب عم يشوف بروفايلو الخاص) بنستخدم
// selfPlayerProfileId الممرر من PlayerLayout (player_profile_id الحقيقي من
// /api/player/dashboard/) - مش currentUserId متل قبل (كان باغ: User.id
// مش PlayerProfile.id، والاثنين ممكن يختلفوا)
const finalPlayerId = targetUserId || selfPlayerProfileId || null;


const handleRefresh = React.useCallback(async () => {
    if (!finalPlayerId) return;
    // نمرر الـ ID الخاص باللاعب لكي يعرض بياناته للمدرب
    const apiResponse = await fetchPlayerProfileOverviewFromBackend(finalPlayerId);
    setPlayer(mapBackendProfileOverviewToLegacyShape(apiResponse, finalPlayerId));
  }, [finalPlayerId]);

  
   useEffect(() => {
    handleRefresh();
  }, [activeTab ,  handleRefresh ]); // إعادة الجلب التلقائي عند تغيير التبويب


 if (!player) return null;


  
  return (
    <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 4 }}>
{/* هيدر البروفايل العلوي */}


<ProfileHeaderCard>
        <Box sx={{ display: "flex", alignItems: "center", gap: 3, flexGrow: 1, minWidth: 0 }}>
          <Avatar src={player.image} alt={player.name} sx={{ width: 100, height: 100, border: "4px solid", borderColor: "background.default" }} />
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 1 }}>
              <Typography variant="h4" fontWeight="bold" sx={{ color: "text.text1" }}>{player.name}</Typography>
          
          <Chip label={t("planWithCoach", { plan: player.planName, coach: player.coachName })} size="small" color="primary" sx={{ fontWeight: "bold" }} />
          
          
            </Stack>
            {/* بيو اللاعب - ما في واجهة إدخال بيو بالفرونت لهلق فهي غالباً
                null، فبنعرض نص افتراضي عام بدل نص هاردكود وكأنو حقيقي */}
            <Typography variant="body2" sx={{ color: "text.text3", lineHeight: 1.6, maxWidth: "600px" }}>
              {player.bio || t("noBio")}
            </Typography>
          </Box>
        </Box>
      
      </ProfileHeaderCard>



{/* تبويبات  الأربعة */}



   <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} sx={{ "& .MuiTab-root": { fontWeight: "bold", textTransform: "none" } }}>
          <Tab label={t("tabProfile")} />
          <Tab label={t("tabWeight")} />
          <Tab label={t("tabWorkouts")} />
          <Tab label={t("tabNutrition")} />
        </Tabs>
      </Box>
{/* عرض التبويب المحدد  */}


  <Box sx={{ width: "100%" }}> {activeTab === 0 && <ProfileTab player={player} isCoach={isCoach} />}
        {activeTab === 1 && <WeightTab player={player} onRefresh={handleRefresh} isCoach={isCoach} />}
        {activeTab === 2 && <WorkoutsTab player={player} isCoach={isCoach} />}
        {activeTab === 3 && <NutritionTab player={player} isCoach={isCoach} />}
      </Box>














    </Box>

  );
}

export default ProfilePlayerShared;
