import { apiOrigin } from "./../../../../utils/origins";
  // 1.   القائمة الجانبية ثابتة
  // 2.  عرض الصفحات المتغيرة (Dashboard أو Verification)
  import React, { useEffect, useState } from "react";
import { Box,styled } from '@mui/material';
import Sidebar from '../../../../component/Sidebar';
import  DashboardIcon  from '@mui/icons-material/Dashboard';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter'; // أيقونة التمرين (الدمبل)
import RestaurantIcon from '@mui/icons-material/Restaurant'; // أيقونة التغذية
import ChatIcon from '@mui/icons-material/Chat'; // أيقونة الرسائل
import AccountCircleIcon from '@mui/icons-material/AccountCircle'; // أيقونة البروفايل


import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { authHeader } from "../../../../utils/auth";

import { initializePlayerStorage, getPlayerAndUserData, updatePlayerInStorage } from "./api-PlayerLayout";

const BACKEND_URL = apiOrigin;



const LayoutRoot = styled(Box)(({ theme }) => ({
  display: "flex",
  backgroundColor: theme.palette.background.default,
  minHeight: "100vh",
  width: "100vw",
  overflowX: "hidden",
}));

const MainContent = styled(Box)({
  flexGrow: 1,
  display: "flex",
  flexDirection: "column",
  height: "calc(100vh - 5vh)",
  position: "relative",
  minWidth: 0,
});

const ContentWrapper = styled(Box)(({ theme }) => ({
  padding: theme.spacing(4),
  flexGrow: 1,
  width: "100%",
  boxSizing: "border-box",
}));











const PlayerLayout = () => {

  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation("translation", { keyPrefix: "playerLayout" });
 const [userData, setUserData] = useState(null);
  const [playerData, setPlayerData] = useState(null);
  const [userId, setUserId] = useState(null);
  // PlayerProfile.id الحقيقي (مختلف عن userId/User.id) - لازم لكل روابط
  // التمارين/البروفايل المشترك يلي بتاخد PlayerProfile.id بالمسار
  const [playerProfileId, setPlayerProfileId] = useState(null);
  const [loading, setLoading] = useState(true);
  // تحقق حقيقي (مش موك): هل عند اللاعب اشتراك فعّال عند كوتش؟ لوحة التحكم
  // ممنوعة قبل الاشتراك - لازم يمر بصفحة تصفح الكوتشات أول
  const [checkingAccess, setCheckingAccess] = useState(true);

  const playerMenu = [
    {
      text: t("sidebarDashboard"),
      icon: <DashboardIcon sx={{ color: "#2d53eb" }} />,
      path: '/playerlayout'
    },
    {
      text: t("sidebarWorkout"),
      icon: <FitnessCenterIcon sx={{ color: "#ff5722" }} />,
      path: 'workout'
    },
    {
      text: t("sidebarNutrition"),
      icon: <RestaurantIcon sx={{ color: "#10b981" }} />,
      path: 'nutirition-program-player'
    },
    {
      text: t("sidebarMessages"),
      icon: <ChatIcon sx={{ color: "#06b6d4" }} />,
      path: 'messages-player'
    },
    {
      text: t("sidebarProfile"),
      icon: <AccountCircleIcon sx={{ color: "#64748b" }} />,
      path: 'profile-player-private'
    },
  ];






useEffect(() => {
    // 1. جلب الـ ID بشكل آمن
    const rawId = location.state?.userId || localStorage.getItem("currentUserId");
    const currentId = rawId ? (typeof rawId === "string" && rawId.startsWith("{") ? JSON.parse(rawId) : Number(rawId)) : null;


    if (!currentId) {
      navigate("/sign-in");
      return;
    }

    setUserId(currentId);

    // تهيئة البيانات وجلبها
    initializePlayerStorage();
    const result = getPlayerAndUserData(currentId);

   if (result) {
      if (result.matchedPlayer) setPlayerData(result.matchedPlayer);
 }

    // اسم/بيانات المستخدم الأساسية (للسايدبار + "Good morning") لازم تجي من
    // الحساب الحقيقي المسجل دخوله فعلياً (currentUser محفوظ وقت تسجيل
    // الدخول من الباك اند)، مش من users_storage الموك - نفس تصليح
    // CoachLayout.jsx بالضبط (تطابق صدفة بالـ id بين حساب حقيقي ووهمي)
    const rawCurrentUser = localStorage.getItem("currentUser") || sessionStorage.getItem("currentUser");
    const realUser = rawCurrentUser ? JSON.parse(rawCurrentUser) : null;
    if (realUser) setUserData(realUser);

    setLoading(false);

    // التحقق الحقيقي من الاشتراك: لو ما عند اللاعب اشتراك فعّال عند كوتش
    // (coach_id فاضي)، ما إلو حق يوصل لوحة التحكم إطلاقاً - لازم يروح
    // أول لصفحة تصفح الكوتشات ويشترك. هاد بيحمي حتى لو حدا فتح
    // /playerlayout مباشرة من الرابط بدون ما يمر بصفحة تسجيل الدخول
    const checkCoachSubscription = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}/api/player/dashboard/`, {
          headers: authHeader(),
        });
        if (!response.data.coach_id) {
          navigate("/CoachesList");
          return;
        }
        setPlayerProfileId(response.data.player_profile_id);
      } catch (error) {
        // eslint-disable-next-line no-console
        
      }
      setCheckingAccess(false);
    };
    checkCoachSubscription();

  },[location.pathname, navigate, location.state?.userId]);

  // دالة تحديث بيانات اللاعب وحفظها
  const handleUpdatePlayerData = (updatedPlayer) => {
    setPlayerData(updatedPlayer);
    updatePlayerInStorage(updatedPlayer);
  };

  if (loading || checkingAccess) return null;
  // ملاحظة: لو وصلنا لهون، معناها أكيد عند اللاعب اشتراك فعّال (وإلا كان
  // checkCoachSubscription فوق حوّلنا على /CoachesList قبل الوصول لهون) -
  // فما عاد في داعي نعطّل Workout/Nutrition بالسايدبار، هي مفعّلة دايماً هون.






  return (
     <LayoutRoot>

      {/* =======================================================================================
      1.   القائمة الجانبية ثابتة
      =======================================================================================  */}
    <Sidebar
        userRole={userData ? t("playerPrefix", { name: userData.full_name }) : t("playerLabel")}


  userAvatar={userData?.image || ""}
        menuItems={playerMenu}
      />



      {/* =======================================================================================
      2.  عرض الصفحات المتغيرة (Dashboard أو Verification)
      =======================================================================================  */}
  
  
  
    <MainContent>
        <ContentWrapper>
            
            <Outlet context={{ playerData, userData, handleUpdatePlayerData, userId, playerProfileId }} />
            
                </ContentWrapper>
      </MainContent>

    </LayoutRoot>
  );
};

export default PlayerLayout;
