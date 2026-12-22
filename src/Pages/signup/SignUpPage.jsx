import { apiOrigin } from "./../../utils/origins";
// ===============================================================================
// الدوال
// 1 validateInputs تقوم بفحص الحقول للتأكد من أنها مطابقة للشروط قبل إرسال البيانات.
//  2  وظيفة للتحقق من وجود الإيميل مسبقاً
// 3 وظيفة لحفظ المستخدم الجديد في الـ LocalStorage
// . وظيفة خاصة بتهيئة بيانات المدرب الجديد
// 5 وظيفة التوجيه بناءً على الرتبة
// 6 يتم استدعاؤها عند الضغط على زر "Sign up"

// 7 الدالة التي ستُنفذ بعد إدخال كود التحقق الصحيح

//8   حدث قيمة الـ  role في الـ State بمجرد أن يختار المستخدم "Coach" أو "Player" من دوائر الخيارات (Radio Buttons).
//9 لاخذ المعلومات من جوجل
//  ===============================================================================
// الكرت الرئيسي مع عرض أقصى وتصميم مرن
// 1 قسم الصورة
// 2 قسم Sign up

//  ===============================================================================

// 1 Typography Sign up to CoachLink

// 2  Sign up with Google

//3 Divider OR SIGN UP WITH EMAIL

//4 Box Full name + Email +Password + role (I am coach + I am player) + Sign up

//  ===============================================================================

import React, { useContext } from "react";
import {
  Typography,
  Box,
  FormControl,
  FormLabel,
  TextField,
  FormControlLabel,
  Button,
  Divider,
  IconButton,
  Link,
  Card,
  styled,
  Stack,
  Radio,
  RadioGroup,

  FormHelperText,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { GoogleIcon } from "../../component/Icon";
import { useState } from "react";
import { Link as RouterLink, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LanguageContext } from "../../Theme/ThemeContext";

import backendData from "../../data/db-backend.json";
import SignupWithGoogleDialog from "./SignupWithGoogleDialog";
import VerificationCodeDialog from "../../component/componentFroSign/VerificationCodeDialog";

import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../utils/auth";
import { saveUserToStorage, navigateAfterSignUp } from "../../utils/mockProfileBridge";

import GenderAndBirth from "../../component/componentFroSign/GenderAndBirth";

const SignUpContainer = styled(Stack)(({ theme }) => ({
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

const SignUpPage = (props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { lang } = useContext(LanguageContext);
  const [role, setRole] = useState("");
  const [emailError, setEmailError] = useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [passwordErrorMessage, setPasswordErrorMessage] = useState("");
  const [nameError, setNameError] = useState(false);
  const [nameErrorMessage, setNameErrorMessage] = useState("");

  const [roleError, setRoleError] = useState(false);
  const [roleErrorMessage, setRoleErrorMessage] = useState("");

  const [genderError, setGenderError] = useState(false);
  const [genderErrorMessage, setGenderErrorMessage] = useState("");

  const [birthDateError, setBirthDateError] = useState(false);
  const [birthDateErrorMessage, setBirthDateErrorMessage] = useState("");

  const [gender, setGender] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [openGoogleSignup, setOpenGoogleSignup] = useState(false);
  const [googleData, setGoogleData] = useState(null);


  const [openVerifyDialog, setOpenVerifyDialog] = useState(false);
  const [pendingUser, setPendingUser] = useState(null); // لتخزين بيانات المستخدم قبل التحقق

  // ===============================================================================
  //  1 validateInputs تقوم بفحص الحقول للتأكد من أنها مطابقة للشروط قبل إرسال البيانات.
  // ===============================================================================
  const validateInputs = (emailValue, passwordValue, nameValue, role) => {
    setRoleError(false);
    setRoleErrorMessage("");
    setGenderError(false);
    setGenderErrorMessage("");
    setBirthDateError(false);
    setBirthDateErrorMessage("");

    let isValid = true;

    if (!emailValue || !/\S+@\S+\.\S+/.test(emailValue)) {
      setEmailError(true);
      setEmailErrorMessage(t("signUp.errors.invalidEmail"));
      isValid = false;
    } else {
      setEmailError(false);
      setEmailErrorMessage("");
    }

    if (!passwordValue || passwordValue.length < 8) {
      setPasswordError(true);
      setPasswordErrorMessage(t("signUp.errors.shortPassword"));
      isValid = false;
    } else {
      setPasswordError(false);
      setPasswordErrorMessage("");
    }

    if (!nameValue || nameValue.length < 1) {
      setNameError(true);
      setNameErrorMessage(t("signUp.errors.nameRequired"));
      isValid = false;
    } else {
      setNameError(false);
      setNameErrorMessage("");
    }
    if (!role) {
      setRoleError(true);
      setRoleErrorMessage(t("signUp.errors.roleRequired"));
      isValid = false;
    } else {
      setRoleError(false);
      setRoleErrorMessage("");
    }

    if (!gender) {
      setGenderError(true);
      setGenderErrorMessage(t("signUp.errors.genderRequired"));
      isValid = false;
    } else {
      setGenderError(false);
      setGenderErrorMessage("");
    }

    if (!birthDate) {
      setBirthDateError(true);
      setBirthDateErrorMessage(t("signUp.errors.birthDateRequired"));
      isValid = false;
    } else {
      setBirthDateError(false);
      setBirthDateErrorMessage("");
    }

    return isValid;
  };

  // ===============================================================================
  //  2  وظيفة للتحقق من وجود الإيميل مسبقاً (فحص شكلي سريع قبل ما نضيّع وقت المستخدم
  //  بخطوة الـ OTP - الباك اند بيرفض التكرار بكل الأحوال وقت التسجيل الحقيقي)
  // ===============================================================================
  const checkEmailExists = (email) => {
    const currentLocalUsers =
      JSON.parse(localStorage.getItem("users_storage")) || backendData.users;
    return currentLocalUsers.some((u) => u.email === email);
  };

  // ملاحظة: saveUserToStorage و navigateAfterSignUp مستوردات من
  // utils/mockProfileBridge.js (نفس الدوال يلي كانت هون، صارت مشتركة مع
  // SignInPage.jsx لأنو مسار "إكمال بروفايل غوغل الجديد" موجود بالصفحتين).

  // ===============================================================================
  //  6 يتم استدعاؤها عند الضغط على زر "Sign up" - تسجيل حقيقي عالباك اند
  // ===============================================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    // استخراج البيانات
    const data = new FormData(event.currentTarget);
    const email = data.get("email");
    const password = data.get("password");
    const fullname = data.get("name");
    const role = data.get("role");
    //  التحقق من صحة المدخلات (النموذج)
    if (!validateInputs(email, password, fullname, role)) return;

    // ثانياً: فحص شكلي سريع لتكرار الإيميل (الباك اند بيرفضو رسمياً بكل الأحوال)
    if (checkEmailExists(email)) {
      setEmailError(true);
      setEmailErrorMessage(t("signUp.errors.emailExists"));
      return;
    }

    // ثالثاً: التسجيل الحقيقي عالباك اند (بيرسل OTP فوراً لو نجح)
    const payload = {
      full_name: fullname,
      email: email,
      password: password,
      role: role,
      gender: gender,
      birth_date: birthDate,
    };

    try {
      
      const response = await axios.post(`${apiOrigin}/api/auth/local/register/`, payload);
      

      setPendingUser(payload); // حفظ البيانات مؤقتاً لحد ما نتحقق من الكود
      setOpenVerifyDialog(true); // فتح نافذة التحقق
    } catch (error) {
      
      setEmailError(true);
      setEmailErrorMessage(getApiErrorMessage(error, t("signUp.errors.registerFailed")));
    }
  };

  // 7 الدالة التي ستُنفذ بعد إدخال كود التحقق الصحيح (verifyResult = رد الباك اند الكامل: access, refresh, user)
  const handleVerificationSuccess = (verifyResult) => {
    if (verifyResult && verifyResult.user) {
      // تخزين توكنات الباك اند الحقيقية عشان نستخدمها لاحقاً بأي طلب محمي (Authorization: Bearer)
      localStorage.setItem("access_token", verifyResult.access);
      localStorage.setItem("refresh_token", verifyResult.refresh);

      const savedUser = saveUserToStorage(verifyResult.user);
      
      navigateAfterSignUp(savedUser, navigate);
    }
  };

  //8   حدث قيمة الـ  role في الـ State بمجرد أن يختار المستخدم "Coach" أو "Player" من دوائر الخيارات (Radio Buttons).

  const handleRoleChange = (event) => {
    setRole(event.target.value);
    setRoleError(false);
  };

  //9 لاخذ المعلومات من جوجل: نفس زر "Sign up" بيعمل تسجيل حساب جديد أو دخول
  // لحساب موجود مسبقاً (الباك اند نفسه بيقرر، مش الفروند)
  const googleSignUP = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        
        const backendResponse = await axios.post(`${apiOrigin}/api/auth/google/`, {
          access_token: tokenResponse.access_token,
        });
        

        const { access, refresh, user } = backendResponse.data;
        localStorage.setItem("access_token", access);
        localStorage.setItem("refresh_token", refresh);

        if (user.role) {
          // عندو حساب مكتمل مسبقاً (كان اشترك بغوغل قبل) - ما منفتحلوش نافذة "اختر دورك" من جديد
          alert(t("signUp.errors.emailAlreadyRegistered"));
          navigate("/sign-in");
          return;
        }

        // أول مرة يدخل فيها بهاد الحساب (الباك اند أنشأه توّاً بدون role) - لازم يكمل بياناته
        setGoogleData({ id: user.id, full_name: user.full_name, email: user.email });
        setOpenGoogleSignup(true);
      } catch (error) {
        
        alert(getApiErrorMessage(error, t("signUp.errors.googleAuthFailed")));
      }
    },
    onError: () => alert(t("signUp.errors.googleFailed")),
  });

  const handleGoogleRegistrationComplete = async (finalInfo) => {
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

      // حفظ بالجسر المحلي (نفس منطق التسجيل العادي)
      saveUserToStorage(newUser);

      setOpenGoogleSignup(false);
      navigateAfterSignUp(newUser, navigate);
    } catch (error) {
      
      alert(getApiErrorMessage(error, t("signUp.errors.completeProfileFailed")));
    }
  };

  return (
    <SignUpContainer>
      {/* زر الرجوع للهوم - عشان الزائر يقدر يرجع بسهولة إذا ما حب يسجل حساب */}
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

        {/* 2 قسم Sign up */}

        <FormSection>
          {/* 1 Typography Sign up to CoachLink */}

          <Typography
            component="h1"
            variant="h2"
            sx={{
              fontSize: "clamp(2rem, 10vw, 2.15rem)",
              mb: 4,
              textAlign: "center",
            }}
          >
            {t("signUp.title")}
          </Typography>

          {/* 2  Sign in with Google */}

          <Button
            fullWidth
            variant="outlined"
            startIcon={<GoogleIcon />}
            onClick={() => googleSignUP()}
            sx={{ py: 1.5, mb: 3, color: "text.text4" }}
          >
            {t("signUp.googleButton")}
          </Button>

          {/* 3 Divider OR SIGN IN WITH EMAIL */}

          <Divider sx={{ my: 1 }}>
            <Typography variant="body2" sx={{ color: "text.secondary", px: 1 }}>
              {t("signUp.divider")}
            </Typography>
          </Divider>

          {/* 4 Box Full name + Email +Password + role (I am coach + I am player) + Sign up*/}

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            <Stack gap={1}>
              <FormControl>
                <FormLabel htmlFor="name" sx={{ mb: "10px" }}>
                  {t("signUp.fullNameLabel")}
                </FormLabel>
                <TextField
                  autoComplete="name"
                  name="name"
                  required
                  fullWidth
                  id="name"
                  placeholder={t("signUp.fullNamePlaceholder")}
                  error={nameError}
                  helperText={nameErrorMessage}
                  color={nameError ? "error" : "primary"}
                />
              </FormControl>
              <FormControl>
                <FormLabel htmlFor="email" sx={{ mb: "10px" }}>
                  {t("signUp.emailLabel")}
                </FormLabel>
                <TextField
                  required
                  fullWidth
                  id="email"
                  placeholder={t("signUp.emailPlaceholder")}
                  name="email"
                  autoComplete="email"
                  defaultValue={location.state?.prefillEmail || ""}
                  variant="outlined"
                  error={emailError}
                  helperText={emailErrorMessage}
                  color={emailError ? "error" : "primary"}
                />
              </FormControl>
              <FormControl>
                <FormLabel htmlFor="password" sx={{ mb: "10px" }}>
                  {t("signUp.passwordLabel")}
                </FormLabel>
                <TextField
                  required
                  fullWidth
                  name="password"
                  placeholder="••••••"
                  type="password"
                  id="password"
                  autoComplete="new-password"
                  variant="outlined"
                  error={passwordError}
                  helperText={passwordErrorMessage}
                  color={passwordError ? "error" : "primary"}
                />
              </FormControl>

              <FormControl error={roleError}>
                <RadioGroup
                  row
                  sx={{ gap: 15 }}
                  name="role" // هذا الاسم سيستخدم في الـ FormData عند الإرسال
                  value={role}
                  onChange={handleRoleChange}
                >
                  <FormControlLabel
                    value="coach"
                    control={<Radio color="primary" />}
                    label={t("signUp.iAmCoach")}
                  />

                  <FormControlLabel
                    value="player"
                    control={<Radio color="primary" />}
                    label={t("signUp.iAmPlayer")}
                  />
                </RadioGroup>

                {roleError && (
                  <FormHelperText
                    sx={{ textAlign: "center", fontWeight: "bold" }}
                  >
                    {roleErrorMessage}
                  </FormHelperText>
                )}
              </FormControl>
              {/* حقول الميلاد والجنس  */}


<GenderAndBirth
                gender={gender}
                setGender={setGender}
                birthDate={birthDate}
                setBirthDate={setBirthDate}
                genderError={genderError}
                genderHelperText={genderErrorMessage}
                birthDateError={birthDateError}
                birthDateHelperText={birthDateErrorMessage}
                onGenderChange={(e) => {
                  setGender(e.target.value);
                  setGenderError(false);
                }}
                onBirthDateChange={(newValue) => {
                  // نبعت YYYY-MM-DD فقط لأن Django DateField ما بيقبل تاريخ+وقت
                  setBirthDate(newValue ? newValue.format("YYYY-MM-DD") : "");
                  setBirthDateError(false);
                }}
              />

              <Button type="submit" fullWidth variant="contained">
                {t("signUp.submitButton")}
              </Button>
            </Stack>
          </Box>

          <Typography sx={{ textAlign: "center", mt: 1 }}>
            {t("signUp.haveAccount")}{" "}
            <Link
              component={RouterLink}
              to="/sign-in"
              variant="body2"
              sx={{ alignSelf: "center", color: "text.text4" }}
            >
              {t("signUp.signInLink")}
            </Link>
          </Typography>
        </FormSection>
      </StyledCard>

      {/*  نافذة التحقق */}
      <VerificationCodeDialog
        open={openVerifyDialog}
        handleClose={() => setOpenVerifyDialog(false)}
        emailAddress={pendingUser?.email}
        onSuccess={handleVerificationSuccess}
        mode="register"
      />

      {/* انشاء حساب باستخدام غوغل */}

      <SignupWithGoogleDialog
        open={openGoogleSignup}
        handleClose={() => setOpenGoogleSignup(false)}
        googleData={googleData}
        onComplete={handleGoogleRegistrationComplete}
      />
    </SignUpContainer>
  );
};
export default SignUpPage;
