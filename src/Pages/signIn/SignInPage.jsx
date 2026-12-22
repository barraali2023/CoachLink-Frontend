import { apiOrigin } from "./../../utils/origins";
// ===============================================================================
// الدوال
//  1 validateInputs تقوم بفحص الحقول للتأكد من أنها مطابقة للشروط قبل إرسال البيانات.
//  2  دالة للبحث عن المستخدم والتحقق من كلمة المرور
//  3  دالة لتحديد المسار الذي سيتوجه إليه المستخدم بناءً على دوره
// 4  دالة  يتم استدعاؤها عند الضغط على زر "Sign in"
// 5 عند تسجيل الدخول بحساب جوجل
//  ===============================================================================
// الكرت الرئيسي
// 1 قسم الصورة
// 2 قسم Sign in

//  ===============================================================================

// 1 Typography Sign in to CoachLink

// 2  Sign in with Google

//3 Divider OR SIGN IN WITH EMAIL

// 4  Email +Password + Remember me +   سطر Remember me و Forgot Password + Button Sign in  + Sign up

//  ===============================================================================

import React, { useContext } from "react";

import { LanguageContext } from "../../Theme/ThemeContext";
import ForgotPassword from "./ForgotPassword";

import ResetPasswordDialog from "./ResetPasswordDialog";
import VerificationCodeDialog from "../../component/componentFroSign/VerificationCodeDialog";
import { useState } from "react";
import { GoogleIcon } from "../../component/Icon";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  IconButton,
  Link,
  Stack,
  TextField,
  Typography,
  Card,
  styled,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import { useTranslation } from "react-i18next";
import axios from "axios";
import SignupWithGoogleDialog from "../signup/SignupWithGoogleDialog";
import { authHeader, getApiErrorMessage } from "../../utils/auth";
import { saveUserToStorage, navigateAfterSignUp } from "../../utils/mockProfileBridge";

const SignInContainer = styled(Stack)(({ theme }) => ({
  minHeight: "100vh",
  padding: theme.spacing(2),

  justifyContent: "center",
  alignItems: "center",
  backgroundColor: theme.palette.background.default,
}));

const StyledCard = styled(Card)(({ theme }) => ({
  display: "flex",
  flexDirection: "row",
  maxWidth: "1100px",
  width: "100%",
  borderRadius: "20px",
  padding: theme.spacing(2), // المسافة البيضاء حول الصورة كما في فيغما
  boxShadow: "0px 10px 30px rgba(0, 0, 0, 0.05)",
  [theme.breakpoints.down("md")]: {
    flexDirection: "column",
  },
}));

const ImageSection = styled(Box)(({ theme }) => ({
  flex: 1.1,
  display: "block",
  borderRadius: "15px",
  overflow: "hidden",
  [theme.breakpoints.down("md")]: {
    display: "none",
  },
}));

const FormSection = styled(Box)(({ theme }) => ({
  flex: 1,
  padding: theme.spacing(5),
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
}));

const SignInPage = (props) => {
  const { t } = useTranslation();
  const { lang } = useContext(LanguageContext);
  // حالة لفتح/إغلاق نافذة الإيميل
  const [openForgotDialog, setOpenForgotDialog] = useState(false);

  // حالة لفتح/إغلاق نافذة الكود
  const [openVerifyDialog, setOpenVerifyDialog] = useState(false);
  const [openResetPasswordDialog, setOpenResetPasswordDialog] = useState(false);

  // حالة نافذة إكمال البيانات لأول مرة يسجل فيها المستخدم دخول بحساب غوغل جديد
  const [openGoogleCompleteDialog, setOpenGoogleCompleteDialog] = useState(false);
  const [googleData, setGoogleData] = useState(null);

  // كود الـ OTP يلي تم إدخاله بخطوة "نسيت كلمة السر"، لازم ننقله لنافذة كلمة السر الجديدة
  const [resetOtpCode, setResetOtpCode] = useState("");

  // const [faceError, setfaceError] = React.useState(false);
  const [emailError, setEmailError] = React.useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = React.useState("");
  const [passwordError, setPasswordError] = React.useState(false);
  const [passwordErrorMessage, setPasswordErrorMessage] = React.useState("");
  // حالة لفتح/إغلاق نافذة جوجل

  const navigate = useNavigate();

  // ===============================================================================
  //  1 validateInputs تقوم بفحص الحقول للتأكد من أنها مطابقة للشروط قبل إرسال البيانات.
  // ===============================================================================
  const validateInputs = () => {
    const email = document.getElementById("email");
    const password = document.getElementById("password");

    let isValid = true;

    if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) {
      setEmailError(true);
      setEmailErrorMessage(t("signIn.errors.invalidEmail"));
      isValid = false;
    } else {
      setEmailError(false);
      setEmailErrorMessage("");
    }

    if (!password.value || password.value.length < 8) {
      setPasswordError(true);
      setPasswordErrorMessage(t("signIn.errors.shortPassword"));
      isValid = false;
    } else {
      setPasswordError(false);
      setPasswordErrorMessage("");
    }

    return isValid;
  };

  // ===============================================================================
  //  2  دالة لإرسال بيانات الدخول للباك اند والتحقق من الرد
  // ===============================================================================

  const authenticateUser = async (email, password) => {
    try {
      
      const response = await axios.post(`${apiOrigin}/api/auth/local/login/`, {
        email,
        password,
      });
      
      return { data: response.data }; // response.data = { message, access, refresh, user }
    } catch (error) {
      // الباك اند بيرجع رسالة عامة بحقل error سواء الإيميل مش موجود أو كلمة السر غلط
      
      const message = error.response?.data?.error || t("signIn.errors.loginFailed");
      const errorField = message.toLowerCase().includes("email") ? "email" : "password";
      return { error: errorField, message };
    }
  };

  // ===============================================================================
  //  3  دالة لتحديد المسار الذي سيتوجه إليه المستخدم بناءً على دوره
  // ===============================================================================

  const handleUserRedirection = (user, navigate) => {
    //   التحقق هل كان المستخدم يحاول الوصول للاستبيان قبل تسجيل الدخول؟
    const savedRedirect = localStorage.getItem("redirectAfterLogin");

    if (savedRedirect && user.role === "player") {
      localStorage.removeItem("redirectAfterLogin"); // امسح الرابط لكي لا يتكرر التوجيه مستقبلاً
      navigate(savedRedirect);
      return; // اخرج من الدالة هنا ولا تكمل للأسفل
    }

    switch (user.role) {
      case "admin":
        navigate("/adminlayout");
        break;


      case "player":
       localStorage.setItem("currentUserId", JSON.stringify(user.id));
       navigate("/playerlayout", { state: { userId: user.id } });
        break;


        
    

      case "coach":
        localStorage.setItem("currentUserId", JSON.stringify(user.id));

        navigate("/coachlayout", { state: { userId: user.id } });

        break;

      default:
        alert(t("signIn.errors.unknownRole"));
    }
  };

  // ===============================================================================
  //  4  دالة  يتم استدعاؤها عند الضغط على زر "Sign in"
  // ===============================================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    // أولاً: التحقق من صحة المدخلات (الشكل)
    if (!validateInputs()) return;

    const data = new FormData(event.currentTarget);
    const email = data.get("email");
    const password = data.get("password");
    const rememberMe = data.get("remember") === "on"; // حالة تشيك بوكس "Remember me"

    // ثانياً: محاولة المصادقة مع الباك اند
    const auth = await authenticateUser(email, password);

    if (auth.error === "email") {
      setEmailError(true);
      setEmailErrorMessage(auth.message);
      setPasswordError(false);
      return;
    }

    if (auth.error === "password") {
      setPasswordError(true);
      setPasswordErrorMessage(auth.message);
      setEmailError(false);
      return;
    }

    // ثالثاً: في حال النجاح، خزّن التوكنات وبيانات المستخدم الحقيقية ووجّه المستخدم
    setEmailError(false);
    setPasswordError(false);

    // "Remember me" مفعّلة → localStorage (بيضل مسجل دخول حتى بعد إغلاق المتصفح بالكامل)
    // مش مفعّلة → sessionStorage (بينمسح تلقائياً لما تسكري المتصفح، بيرجع يطلب تسجيل دخول)
    const storage = rememberMe ? localStorage : sessionStorage;
    const otherStorage = rememberMe ? sessionStorage : localStorage;
    // لازم نمسح توكن أي حساب سابق من المكان التاني - وإلا authHeader()
    // بياخد أولوية localStorage دايماً وبيرسل توكن حساب قديم غلط (راجع Sidebar.jsx)
    otherStorage.removeItem("access_token");
    otherStorage.removeItem("refresh_token");
    otherStorage.removeItem("currentUser");
    storage.setItem("access_token", auth.data.access);
    storage.setItem("refresh_token", auth.data.refresh);
    storage.setItem("currentUser", JSON.stringify(auth.data.user));
    localStorage.setItem("currentUserId", JSON.stringify(auth.data.user.id));

    
    handleUserRedirection(auth.data.user, navigate);
  };

  // 5 عند تسجيل الدخول بحساب جوجل: نفس زر "Sign in" بيعمل تسجيل دخول لحساب موجود
  // أو ينشئ حساب جديد تلقائياً لو الإيميل مش مسجل (الباك اند نفسه بيقرر، مش الفروند)

  const googleSignIn = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        
        // نبعت التوكن للباك اند ليتحقق منه مع Google ويرجع لنا حساب المستخدم (موجود أو جديد)
        const backendResponse = await axios.post(`${apiOrigin}/api/auth/google/`, {
          access_token: tokenResponse.access_token,
        });
        

        const { access, refresh, user } = backendResponse.data;
        localStorage.setItem("access_token", access);
        localStorage.setItem("refresh_token", refresh);

        if (user.role) {
          // الحساب موجود ومكتمل البيانات (role معبّاة) → دخول مباشر
          localStorage.setItem("currentUser", JSON.stringify(user));
          localStorage.setItem("currentUserId", JSON.stringify(user.id));
          handleUserRedirection(user, navigate);
        } else {
          // أول مرة يدخل فيها بهاد الحساب (الباك اند أنشأه توّاً بدون role) → لازم يكمل بياناته
          setGoogleData({ id: user.id, full_name: user.full_name, email: user.email });
          setOpenGoogleCompleteDialog(true);
        }
      } catch (error) {
        
        alert(getApiErrorMessage(error, t("signIn.errors.googleAuthFailed")));
      }
    },

    onError: () => alert(t("signIn.errors.googleFailed")),
  });

  // يُنفَّذ بعد ما المستخدم يكمل بياناته (الرتبة + الجنس + تاريخ الميلاد) أول مرة يدخل فيها بغوغل
  // هاد فعلياً أول تسجيل حقيقي للحساب، فمنعامله متل "تسجيل جديد" (نفس مسارات الانتقال بعد Sign up)
  const handleGoogleCompleteProfile = async (finalInfo) => {
    const payload = {
      role: finalInfo.role,
      gender: finalInfo.gender,
      birth_date: finalInfo.birthDate,
    };

    try {
      
      await axios.patch(
        `${apiOrigin}/api/auth/google/complete-profile/`,
        payload,
        { headers: authHeader() },
      );
      

      const newUser = {
        id: googleData.id,
        full_name: googleData.full_name,
        email: googleData.email,
        role: payload.role,
        gender: payload.gender,
        birth_date: payload.birth_date,
      };

      // حفظ بالجسر المحلي (نفس منطق التسجيل العادي من SignUpPage.jsx)
      saveUserToStorage(newUser);

      setOpenGoogleCompleteDialog(false);
      navigateAfterSignUp(newUser, navigate);
    } catch (error) {
      
      alert(getApiErrorMessage(error, t("signIn.errors.completeProfileFailed")));
    }
  };

  return (
    <SignInContainer>
      {/* زر الرجوع للهوم - عشان الزائر يقدر يرجع بسهولة إذا ما حب يسجل دخول */}
      <Box sx={{ maxWidth: "1100px", width: "100%", mb: 1 }}>
        <IconButton
          onClick={() => navigate("/")}
          aria-label={t("common.backToHome")}
          sx={{
            color: "text.text3",
            transform: lang === "ar" ? "scaleX(-1)" : "none",
          }}
        >
          <ArrowBackIcon />
        </IconButton>
      </Box>
      <StyledCard>
        {/*1 قسم الصورة */}

        <ImageSection>
          <img
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070"
            alt="Fitness"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </ImageSection>

        {/* 2 قسم Sign in*/}

        <FormSection>
          {/* 1 Typography Sign in to CoachLink */}

          <Typography
            component="h1"
            variant="h2"
            sx={{
              fontSize: "clamp(2rem, 10vw, 2.15rem)",
              mb: 4,
              textAlign: "center",
            }}
          >
            {t("signIn.title")}
          </Typography>

          {/* 2  Sign in with Google */}

          <Button
            fullWidth
            variant="outlined"
            startIcon={<GoogleIcon />}
            onClick={() => googleSignIn()}
            sx={{ py: 1.5, mb: 3, color: "text.text4" }}
          >
            {t("signIn.googleButton")}
          </Button>

          {/* 3 Divider OR SIGN IN WITH EMAIL */}

          <Divider sx={{ my: 1 }}>
            <Typography variant="body2" sx={{ color: "text.secondary", px: 1 }}>
              {t("signIn.divider")}
            </Typography>
          </Divider>

          {/* 4  Email +Password + Remember me +   سطر Remember me و Forgot Password + Button Sign in  + Sign up*/}

          <Box
            component="form"
            onSubmit={handleSubmit}
            noValidate
            sx={{
              display: "flex",
              flexDirection: "column",

              gap: 2,
            }}
          >
            <Stack gap={1}>
              <FormControl variant="standard" fullWidth>
                <FormLabel htmlFor="email">{t("signIn.emailLabel")}</FormLabel>
                <TextField
                  error={emailError}
                  helperText={emailErrorMessage}
                  id="email"
                  type="email"
                  name="email"
                  placeholder="your@email.com"
                  fullWidth
                  required
                  sx={{ mb: "10px" }}
                />
              </FormControl>

              <FormControl>
                <FormLabel htmlFor="password">{t("signIn.passwordLabel")}</FormLabel>
                <TextField
                  error={passwordError}
                  helperText={passwordErrorMessage}
                  id="password"
                  type="password"
                  name="password"
                  placeholder="••••••"
                  fullWidth
                  required
                  sx={{ mb: "10px" }}
                />
              </FormControl>

              {/* سطر Remember me و Forgot Password */}

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mt: 1,
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox size="small" name="remember" color="primary" />
                  }
                  label={
                    <Typography
                      variant="h4"
                      sx={{ fontSize: "0.85rem", fontWeight: "600" }}
                    >
                      {t("signIn.rememberMe")}
                    </Typography>
                  }
                />

                <Link
                  component="button"
                  type="button"
                  onClick={() => setOpenForgotDialog(true)}
                  variant="body2"
                  sx={{ alignSelf: "center", color: "text.text4" }}
                >
                  {t("signIn.forgotPassword")}
                </Link>
              </Box>

              {/*  Button Sign in  */}

              <Button type="submit" fullWidth variant="contained">
                {t("signIn.submitButton")}
              </Button>

              {/*  Sign up */}

              <Typography sx={{ textAlign: "center", mt: 1 }}>
                {t("signIn.noAccount")}
                <Link
                  component={RouterLink}
                  to="/sign-up"
                  variant="body2"
                  sx={{ alignSelf: "center", color: "text.text4" }}
                >
                  {" "}
                  {t("signIn.signUpLink")}
                </Link>
              </Typography>
            </Stack>
          </Box>
        </FormSection>
      </StyledCard>

      {/* المكون الأول (نافذة الإيميل) */}
      <ForgotPassword
        open={openForgotDialog}
        handleClose={() => setOpenForgotDialog(false)}
        openVerificationDialog={() => setOpenVerifyDialog(true)}
      />

      {/* المكون الثاني (نافذة الكود) */}
      <VerificationCodeDialog
        open={openVerifyDialog}
        handleClose={() => setOpenVerifyDialog(false)}
        emailAddress={localStorage.getItem("reset_password_email")}
        mode="resetPassword"
        onSuccess={(code) => {
          setResetOtpCode(code);
          setOpenResetPasswordDialog(true);
        }}
      />

      {/* المكون الثالث (نافذة انشاء كبمة سر جديدة) */}
      <ResetPasswordDialog
        open={openResetPasswordDialog}
        handleClose={() => setOpenResetPasswordDialog(false)}
        otpCode={resetOtpCode}
      />

      {/* نافذة إكمال البيانات لأول دخول بحساب غوغل جديد */}
      <SignupWithGoogleDialog
        open={openGoogleCompleteDialog}
        handleClose={() => setOpenGoogleCompleteDialog(false)}
        googleData={googleData}
        onComplete={handleGoogleCompleteProfile}
      />
    </SignInContainer>
  );
};
export default SignInPage;
