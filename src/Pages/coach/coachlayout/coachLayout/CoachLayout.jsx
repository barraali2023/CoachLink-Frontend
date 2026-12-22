import { apiOrigin } from "./../../../../utils/origins";
// 1 قاءمة ال sidebar
// 2 جلب الـ ID +جلب بيانات المدرب ومعرفة حالته
// 3  هل يستطيع الوصول لكل الصفحات؟
// التحقق من المسار الحالي 4
// 5  الحالات المنطقية للعرض
//6 تحديث حالة الاستبيان بعد الإكمال
// 7 دالة تقوم باستقبال التغييرات من الصفحات الفرعية، وتحديث الـ state في الـ layout، ثم الحفظ التلقائي في الـ localStorage:


// ==================================حالات العرض==================================================
//  حالة 1: عرض الاستبيان فقط (بشكل كامل)
// حالة 2: العرض الرئيسي (السايدبار + المحتوى)
//  2.1 المحتوى الأصلي 
// 2.2 طبقة قبل رفع الشهادة
//  2.3 طبقة الانتظار بعد رفع الشهادة
// 2.4  طبقة الرفض 








//2.1   القائمة الجانبية ثابتة
//2.2  عرض الصفحات المتغيرة
import React, { useEffect, useState } from "react";
import { Box , styled} from "@mui/material";
import Sidebar from "../../../../component/Sidebar";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt"; // لقسم اللاعبين
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter"; // لقسم التمرين
import RestaurantIcon from "@mui/icons-material/Restaurant"; // لقسم التغذية
import CardMembershipIcon from "@mui/icons-material/CardMembership"; // لقسم الاشتراكات
import ChatIcon from "@mui/icons-material/Chat"; // لقسم الرسائل
import AccountCircleIcon from "@mui/icons-material/AccountCircle"; //

import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import WaitingPage from "../../certificate/WaitingPage";

import BeforeUpload  from "../../certificate/BeforeUpload";
import RejectedPage from "../../certificate/RejectedPage";

import QuestionCoach from "../../QusetionCoach/QuestionCoach";

import { initializeStorage, getCoachAndUserData, updateCoachInStorage } from "./api-CoachLayout";
import axios from "axios";
import { authHeader } from "../../../../utils/auth";


const BACKEND_URL = apiOrigin;


const LayoutRoot = styled(Box)(({ theme }) => ({
  display: "flex",
  backgroundColor: theme.palette.background.default,
  minHeight: "100vh",
   width: "100vw", 
  overflowX: "hidden", // يمنع السكرول الأفقي العشوائي
}));

const MainContent = styled(Box)({
  flexGrow: 1,
  display: "flex",
  flexDirection: "column",
    // width: "calc(100vw - 260px)",
      height:"calc(100vh - 5vh)", 

  position: "relative",
 minWidth: 0,


});

const ContentWrapper = styled(Box, {  shouldForwardProp: (prop) => prop !== "isBlurred",})(({ isBlurred , theme }) => ({
 padding: theme.spacing(4),// p: 4
  
  filter: isBlurred ? "blur(5px)" : "none",
  pointerEvents: isBlurred ? "none" : "auto",
  transition: "filter 0.3s ease",
  flexGrow: 1,
  width: "100%", 
  boxSizing: "border-box",
}));

const OverlayContainer = styled(Box)(({ theme }) => ({
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 10,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  backgroundColor:theme.palette.beforcert.bg ,
  backdropFilter: "blur(2px)",
}));

const FullPageCenter = styled(Box)(({ theme }) => ({
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: theme.palette.background.default,
  width: "100%",
}));





const CoachLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation("translation", { keyPrefix: "coachLayout" });


const [userData, setUserData] = useState(null);
const [coachData, setCoachData] = useState(null);
const [userId, setUserId] = useState(null);
const [loading, setLoading] = useState(true);

// الحالة الحقيقية (من الباك اند): هل رفع شهادة؟ شو حالتها؟ خلص الاستبيان المهني؟
const [coachStatus, setCoachStatus] = useState(null); // 'beforeupload' | 'pending' | 'rejected' | 'aprove'
const [isSurveyDone, setIsSurveyDone] = useState(false);
const [statusLoading, setStatusLoading] = useState(true);

// جلب شهادات الكوتش الحقيقية وتحديد حالته منها، وإذا كان موثّق (accepted) نجلب بروفايله كمان لمعرفة هل خلص الاستبيان
const loadCoachStatus = async () => {
  try {
    
    const certsResponse = await axios.get(`${BACKEND_URL}/api/coach/certificates/`, {
      headers: authHeader(),
    });
    
    const certificates = certsResponse.data;

    const hasAccepted = certificates.some((c) => c.verification_status === "accepted");
    const hasWaiting = certificates.some((c) => c.verification_status === "waiting");

    if (hasAccepted) {
      setCoachStatus("aprove");
      try {
        
        const profileResponse = await axios.get(`${BACKEND_URL}/api/coach/profile/`, {
          headers: authHeader(),
        });
        
        // نعتبر الاستبيان "خلص" إذا كان حقل specialization معبّى
        setIsSurveyDone(Boolean(profileResponse.data.specialization));
      } catch (profileError) {
        
        setIsSurveyDone(false);
      }
    } else if (hasWaiting) {
      setCoachStatus("pending");
    } else if (certificates.length > 0) {
      setCoachStatus("rejected");
    } else {
      setCoachStatus("beforeupload");
    }
  } catch (error) {
    
    setCoachStatus("beforeupload");
  } finally {
    setStatusLoading(false);
  }
};

useEffect(() => {
  loadCoachStatus();
}, []);

  // 1 قاءمة ال sidebar
  const coachMenu = [
    { text: t("sidebarDashboard"), icon: <DashboardIcon sx={{ color: "#4466eed0" }} />,  path: "/coachlayout" },
    { text: t("sidebarPlayer"),    icon: <PeopleAltIcon sx={{ color: "#10b981" }} />,  path: "player" },
    { text: t("sidebarCreateProgram"),   icon: <FitnessCenterIcon sx={{ color: "#f59e0b" }} />,  path: "create-program" },
    {
      text: t("sidebarNutritionProgram"),
       icon: <RestaurantIcon sx={{ color: "#ef4444" }} />,
      path: "nutirition-program-coach",
    },
    {
      text: t("sidebarSubscriptionPlans"),
      icon:  <CardMembershipIcon sx={{ color: "#8b5cf6" }} />,
      path: "subscription-plans",
    },

    { text: t("sidebarMessages"), icon:  <ChatIcon sx={{ color: "#06b6d4" }} />,  path: "messages-coach" },
    { text: t("sidebarProfile"), icon:<AccountCircleIcon sx={{ color: "#64748b" }} />,   path: "profile-coach-private" },
  ];

  // 2 جلب الـ ID +جلب بيانات المدرب ومعرفة حالته
useEffect(() => {
    let currentId = location.state?.userId || JSON.parse(localStorage.getItem("currentUserId"));

    if (!currentId) {
      navigate("/sign-in");
      return;
    }

    setUserId(currentId);

    // --- استخدام الدوال المفصولة ---
    initializeStorage(); // تهيئة التخزين
    const { matchedCoach } = getCoachAndUserData(currentId); // جلب بيانات الكوتش الإضافية (لسا موك - راجع الملاحظة تحت)

    // اسم/بيانات المستخدم الأساسية (للسايدبار) لازم تجي من الحساب الحقيقي المسجل
    // دخوله فعلياً (currentUser محفوظ وقت تسجيل الدخول من الباك اند الحقيقي)، مش
    // من users_storage الموك - لأنو ممكن يصير تطابق صدفة بالـ id بين حساب حقيقي
    // وحساب وهمي بالموك (متل ما صار هون: id=2 حقيقي تطابق مع "Ahmed" الوهمي)
    const rawCurrentUser = localStorage.getItem("currentUser") || sessionStorage.getItem("currentUser");
    const realUser = rawCurrentUser ? JSON.parse(rawCurrentUser) : null;

    if (realUser) setUserData(realUser);
    if (matchedCoach) setCoachData(matchedCoach);

    setLoading(false);
  }, [location.pathname, navigate, location.state?.userId]);



















  // 3  هل يستطيع الوصول لكل الصفحات؟
  const canAccessAll = coachStatus === "aprove" && isSurveyDone;

  // التحقق من المسار الحالي 4
  const isProfilePage = location.pathname.includes("profile");

  // 5  الحالات المنطقية للعرض
  const beforeupload = coachStatus === "beforeupload" && !isProfilePage;
  const showWaiting = coachStatus === "pending" && !isProfilePage;
  const showRejected = coachStatus === "rejected" && !isProfilePage;
  const showSurvey =
    coachStatus === "aprove" && !isSurveyDone && !isProfilePage;

  //6 تحديث حالة الاستبيان بعد الإكمال: نعيد جلب الحالة الحقيقية من الباك اند
  const handleSurveyComplete = () => {
    loadCoachStatus();
  };


// 7 دالة تقوم باستقبال التغييرات من الصفحات الفرعية، وتحديث الـ state في الـ layout، ثم الحفظ التلقائي في الـ localStorage:
const handleUpdateCoachData = (updatedCoach) => {
    setCoachData(updatedCoach);
    updateCoachInStorage(updatedCoach); // استخدام الدالة من الملف المنفصل
  };









if (loading || statusLoading) return null; // تمنع الرندرة حتى تكتمل قراءة البيانات (المحلية + الحقيقية من الباك اند)



// ==================================حالات العرض==================================================




  return (

    <LayoutRoot>


{/*   حالة 1: عرض الاستبيان فقط (بشكل كامل) */}
{showSurvey ? (

  <FullPageCenter>
        <QuestionCoach userId={userId} onComplete={handleSurveyComplete} />
      </FullPageCenter>


  ) : (
  
  
// حالة 2: العرض الرئيسي (السايدبار + المحتوى)

<LayoutRoot>
     <Sidebar
     userRole={userData ? t("coachPrefix", { name: userData.full_name }) : t("coachLabel")}
  userAvatar={userData?.image || ""} 
  menuItems={coachMenu.map((item) => ({
    ...item,
    disabled: !canAccessAll && item.path !== "profile",
  }))}
      />

        <MainContent>
        {/* 2.1 المحتوى الأصلي */}
        <ContentWrapper isBlurred={showWaiting || showRejected || beforeupload}>
          <Outlet  context={{ coachData, userData, handleUpdateCoachData, coachStatus, isSurveyDone, refreshCoachStatus: loadCoachStatus }} />
        </ContentWrapper>

{/* 2.2 طبقة قبل رفع الشهادة*/}
{beforeupload  && (
          <OverlayContainer >
            <BeforeUpload  userId={userId} />
          </OverlayContainer>
        )}




 {/*  2.3 طبقة الانتظار بعد رفع الشهادة*/}
       {showWaiting && (
          <OverlayContainer >
            <WaitingPage userId={userId} />
          </OverlayContainer>
        )}
         {/*2.4  طبقة الرفض */}
        {showRejected && (
          <OverlayContainer >
            <RejectedPage userId={userId} />
          </OverlayContainer>
        )}
        
      </MainContent>

      </LayoutRoot>
    


    )}
            
    </ LayoutRoot>
  );
};

export default CoachLayout;

