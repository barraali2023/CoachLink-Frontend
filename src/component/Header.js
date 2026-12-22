import React, { useContext } from "react";
import { Box, Typography, Stack, Button, Chip, styled } from "@mui/material";
import LanguageIcon from "@mui/icons-material/Language";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LanguageContext } from "../Theme/ThemeContext";
import logoIcon from "../assets/images/logo-icon.jpg";
const HeaderContainer = styled(Box)(({ theme }) => ({
  width: "100%",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: theme.spacing(2, 4),
  backgroundColor: theme.palette.background.paper,
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

const Header = () => {
 const navigate = useNavigate();
 const { t } = useTranslation();
 const { lang, toggleLanguage } = useContext(LanguageContext);
 // currentUser ممكن يكون بـ localStorage أو sessionStorage حسب حالة
 // "Remember me" وقت تسجيل الدخول (راجع SignInPage.jsx) - لازم نتحقق من
 // المكانين، وإلا بيطلع فاضي دايماً لمين ما فعّل "Remember me"
 const rawCurrentUser = localStorage.getItem("currentUser") || sessionStorage.getItem("currentUser");
 const currentUser = rawCurrentUser ? JSON.parse(rawCurrentUser) : null;

   const handleLogout = () => {
    // إخلاء بيانات المستخدم المسجل من المكانين (نفس منطق Sidebar.jsx) والتوجه للهوم
    localStorage.removeItem("currentUserId");
    localStorage.removeItem("currentUser");
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    sessionStorage.removeItem("currentUser");
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("refresh_token");
    navigate("/home");
  };



 return (
    <HeaderContainer>
      {/* شعار الموقع - نسخة الأيقونة بس (مقصوصة من الصورة الأصلية، بلا
          نص "COACHLINK ONLINE" لأنو ما كان بيقرأ بحجم صغير بالهيدر)،
          وجنبها اسم الموقع بخط الموقع نفسه حتى يضل واضح ومقروء */}
      <Stack
        direction="row"
        spacing={1.2}
        alignItems="center"
        onClick={() => navigate("/")}
        sx={{ cursor: "pointer" }}
      >
        <Box
          component="img"
          src={logoIcon}
          alt="CoachLink"
          sx={{
            height: 40,
            width: 40,
            borderRadius: "8px",
            display: "block",
          }}
        />
        <Typography variant="h6" fontWeight="bold" color="primary">
          CoachLink
        </Typography>
      </Stack>
            {/* أدوات التحكم والترحيب وزر الخروج */}
      <Stack direction="row" spacing={2} alignItems="center">
        <Chip
          icon={<LanguageIcon />}
          label={lang === "ar" ? "عربي" : "En"}
          variant="outlined"
          size="small"
          clickable
          onClick={toggleLanguage}
          sx={{ borderRadius: "8px", fontWeight: "bold" }}
        />

        {/* الزائر (غير مسجل دخول) لازم يقدر يتصفح الموقع بحرية - نعرضلو
            أزرار تسجيل الدخول/إنشاء حساب بدل "Hello, ..." يلي بدها مستخدم
            فعلي. التسجيل الفعلي بيصير بس لما يحاول يشترك بباقة (checkPlayerAuth
            بصفحة CoachProfile.jsx بتوجهه لـ /sign-up تلقائياً بهيك الحالة) */}
        {currentUser ? (
          <>
            <Typography variant="body2" fontWeight="600">
              {t("common.hello", { name: currentUser?.full_name?.toLowerCase() })}
            </Typography>

            <Button
              variant="contained"
              size="small"
              onClick={handleLogout}
              sx={{ textTransform: "none", borderRadius: "8px", px: 2 }}
            >
              {t("common.logout")}
            </Button>
          </>
        ) : (
          <>
            <Button
              size="small"
              onClick={() => navigate("/sign-in")}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {t("common.signIn")}
            </Button>

            <Button
              variant="contained"
              size="small"
              onClick={() => navigate("/sign-up")}
              sx={{ textTransform: "none", borderRadius: "8px", px: 2, fontWeight: "bold" }}
            >
              {t("common.startNow")}
            </Button>
          </>
        )}
      </Stack>
    </HeaderContainer>
  );
};

export default Header;
