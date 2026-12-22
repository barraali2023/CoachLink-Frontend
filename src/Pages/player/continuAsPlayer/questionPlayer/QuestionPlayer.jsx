
//  1. الشريط العلوي

import React, { useState, useEffect } from "react";
import {
  Avatar,
  Typography,
  Box,
  Divider,
  Grid,
  Stack,
  Button,
  styled,
  Card,
  TextField,
   Switch,

} from "@mui/material";
import { useTranslation } from "react-i18next"; // استيراد

import MonitorWeightIcon from "@mui/icons-material/MonitorWeight"; 
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter"; 
import FavoriteIcon from "@mui/icons-material/Favorite";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { sendPlayerFitnessProfileToBackend } from "./api-QuestionPlayer";
import {
  fetchPlayerDashboardFromBackend,
  mapBackendDashboardToLegacyShape,
} from "../../playerlayout/dashboardPlayer/api-DashboardPlayer";
import { useNavigate } from "react-router-dom";
import Header from "../../../../component/Header";


const PageWrapper = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.default,
  minHeight: "100vh",
  padding: theme.spacing(0, 0, 6, 0),
  display: "flex",
  flexDirection: "column",
  alignItems: "center",


}));


const CustomCard = styled(Card)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  borderRadius: "24px",
   padding: "40px",

  boxShadow: "0px 10px 30px rgba(0,0,0,0.05)",
  border: `1px solid ${theme.palette.divider}`,
width: "fit-content",
 boxSizing: "border-box",
   minWidth: "550px", 
}));


const SubscribeBar = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
borderRadius: "16px",
  padding: "12px 18px",
  display: "flex",
  alignItems: "center",
   justifyContent: "space-between",
  gap: "15px",
  border: `1px solid ${theme.palette.divider}`,
  marginBottom: theme.spacing(3.5),


}));











const CoachInfoWrapper = styled(Box)({
  display: "flex",
  alignItems: "center",
  gap: "16px",
  flex: 1,
  minWidth: 0,
});

const CoachTextWrapper = styled(Box)({
  minWidth: 0,
});

const EllipsisText = styled(Typography)({
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
  display: "block",
});


const SectionTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 700,
  marginBottom: theme.spacing(3),
}));

const GoalCard = styled(Card)(({ theme, selected }) => ({
  position: "relative",
  padding: theme.spacing(3),

  borderRadius: "16px",
  cursor: "pointer",
  textAlign: "center",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  height:"125px",
 width: "100%",     
  
overflow: "visible",
  
  border: selected
    ? `2px solid ${theme.palette.primary.main}`
    : `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  transition: "all 0.2s ease",
  boxShadow: selected ? "0px 4px 15px rgba(45, 83, 235, 0.15)" : "none",
  "&:hover": {
    transform: "translateY(-3px)",
    borderColor: theme.palette.primary.main,
  },
}));





const CheckIconWrapper = styled(Box)(({ theme }) => ({
position: "absolute",
bottom: 0,
left: "50%",
transform: "translate(-50%, 50%)",
backgroundColor: theme.palette.background.paper,
borderRadius: "50%",
display: "flex",
alignItems: "center",
justifyContent: "center",
color: theme.palette.primary.main,
zIndex: 1,
}));








const CustomLabel = styled(Typography)(({ theme }) => ({
  fontSize: "0.85rem",
  fontWeight: 600,
  color: theme.palette.text.text4,
  marginBottom: theme.spacing(0.5),
}));


const StyledTextField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    backgroundColor: theme.palette.background.paper,
    "& fieldset": {
      borderColor: theme.palette.divider,
    },
    "&:hover fieldset": {
      borderColor: theme.palette.primary.main,
    },
  },
}));






const InjuriesWrapper = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  padding: "16px",
  borderRadius: "12px",
  border: "1px solid rgba(0, 0, 0, 0.08)",

  transition: "all 0.3s ease",
}));




const InjuriesHeader = styled(Box , Typography)(({ theme }) => ({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
}));

const SubmitButton = styled(Button)(({ theme }) => ({
  marginTop: theme.spacing(2),
  padding: "14.4px", 
  borderRadius: "12px",
  textTransform: "none",
  fontSize: "1rem",
  fontWeight: "bold",
}));



const TypoInjuriesHeader = styled(Typography)(({ theme }) => ({
    fontSize: "0.85rem",
  fontWeight: 600,
  color:theme.palette.text.text4
}));




// مكون الحقل المشترك لمنع تكرار الأسطر 
const FormField = ({ label, error, helperText,  ...props }) => (
  <Box sx={{ width: "100%" }}>
    <CustomLabel>{label}</CustomLabel>
    <StyledTextField fullWidth
      error={Boolean(error)}
       helperText={helperText}
       {...props} />
  </Box>
);









const QuestionPlayer = () => {
  const navigate = useNavigate();
const [errors, setErrors] = useState({});

  const { t } = useTranslation("translation", { keyPrefix: "questionPlayer" });

  // json
  // القيم هون لازم تطابق حرفياً PlayerProfile.Goal.choices بالباك اند (3 خيارات
  // بس: Muscle Building, Weight Loss, General Health) - أي id زيادة هون رح
  // يترفض بـ400 لما ينربط بالباك اند فعلياً
  const goals = [
    {
      id: "Weight Loss",
      label: t("weightLoss"),
      icon: <MonitorWeightIcon sx={{ fontSize: 50 }} />,
    },
    {
      id: "Muscle Building",
      label:t("muscleBuilding"),
      icon: <FitnessCenterIcon sx={{ fontSize: 50 }} />,
    },
    {
      id: "General Health",
      label:  t("generalHealth"),
      icon: <FavoriteIcon sx={{ fontSize: 50 }} />,
    },
  ];




  // جلب اسم/صورة الكوتش الحقيقي + اسم الباقة (للشريط العلوي بس، عرض
  // معلوماتي - الاستبيان نفسو ما بده كوتش حتى يشتغل ويترسل)
  const [coachUser, setCoachUser] = useState(null);
  const [packageName, setPackageName] = useState(null);

  useEffect(() => {
    const loadDashboard = async () => {
      const apiResponse = await fetchPlayerDashboardFromBackend();
      const mapped = mapBackendDashboardToLegacyShape(apiResponse);
      if (mapped) {
        setCoachUser(mapped.coachUser);
        setPackageName(mapped.packageName);
      }
    };
    loadDashboard();
  }, []);





 const [formData, setFormData] = useState({
    mainGoal: "Weight Loss", // القيمة الافتراضية
    weight: "",
    height: "",
    trainingExperience: "",
    healthStatus: "",
    hasInjuries: false,
     injuryDetails: "",
  });



  const handleInputChange = (e) => {
    const { name, value } = e.target;
    


    if (name === "weight" || name === "height" || name === "trainingExperience") {
      // يسمح بالأرقام فقط ونقطة عشرية واحدة فقط، وينفي الأحرف وعلامة السالب (-)
      if (value !== "" && !/^\d*\.?\d*$/.test(value)) {
        return; // تجاهل الإدخال الخاطئ فوراً وعدم تحديث الـ state
      }
    }
    // حفظ القيمة
     setFormData((prev) => ({ ...prev, [name]: value }));

    // مسح الخطأ بمجرد تعديل الحقل
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };










 const handleSwitchChange = (e) => {
     setFormData((prev) => ({ ...prev, hasInjuries: e.target.checked }));
  };


//  زر الحفظ 

  const handleSubmit = async () => {
  // إرسال البي

   const newErrors = {};
  

// 1. فحص الوزن (ممنوع الصفر والسالب والفراغ)
    const weightNum = parseFloat(formData.weight);
    if (!formData.weight || isNaN(weightNum) || weightNum <= 0) {
      newErrors.weight =  t("errorWeight");
    }

    // 2. فحص الطول (ممنوع الصفر والسالب والفراغ)
    const heightNum = parseFloat(formData.height);
    if (!formData.height || isNaN(heightNum) || heightNum <= 0) {
      newErrors.height = t("errorHeight");
    }

 // 3. فحص سنوات الخبرة (مسموح بالصفر لكن ممنوع السالب أو الفراغ)
    const expNum = parseFloat(formData.trainingExperience);
    if (
      formData.trainingExperience === "" ||
      isNaN(expNum) ||
      expNum < 0
    ) {
      newErrors.trainingExperience =t("errorExperience");
    }

    // إذا وُجدت أخطاء، نمنع الإرسال ونعرض الأخطاء للمستخدم
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }





// / إرسال البيانات الحقيقية للباك اند واستكمال العملية
    const ok = await sendPlayerFitnessProfileToBackend(formData);
    if (!ok) return alert(t("errorSave"));

    navigate("/playerlayout");
  };




















  
  return (
    <PageWrapper>
       <Header />
         <CustomCard>

        {/*=======================================================================================
       1. الشريط العلوي - بيظهر بس لو وصلت بيانات الكوتش الحقيقية (مش شرط
       لعمل الاستبيان نفسو، عرض معلوماتي بس)
       =======================================================================================*/}
        {coachUser && (
        <SubscribeBar>
          <CoachInfoWrapper>
            <Avatar src={coachUser.image || ""} sx={{ width: 45, height: 45 }} />

            <CoachTextWrapper>
         <EllipsisText variant="subtitle2" fontWeight="700">
            {t("subscribeToCoach", { name: coachUser.full_name })}
          </EllipsisText>
              <EllipsisText variant="caption" color="text.secondary">
                {packageName || t("defaultPackageName")}
     </EllipsisText>
            </CoachTextWrapper>
          </CoachInfoWrapper>
        </SubscribeBar>
        )}

        {/*=======================================================================================
      2. عنوان الأهداف 
       =======================================================================================*/}

      <SectionTitle variant="h5">{t("goalTitle")}</SectionTitle>


        {/*=======================================================================================
      3. شبكة اختيار الأهداف 
       =======================================================================================*/}
        







 <Grid container spacing={2.5} sx={{ mb: 4, width: "100%" }}>
            {goals.map((goal) => (
              <Grid item xs={6} key={goal.id}>
                <GoalCard
                  selected={formData.mainGoal === goal.id}
                  onClick={() => setFormData({ ...formData, mainGoal: goal.id })}
                >


                  {formData.mainGoal === goal.id && (
                  <CheckIconWrapper>
                    <CheckCircleIcon fontSize="small" />
                  </CheckIconWrapper>
                )}

                  <Box
                    sx={{
                      color: formData.mainGoal === goal.id ? "primary.main" : "divider",
                      transition: "color 0.2s",
                    }}
                  >
                    {goal.icon}
                  </Box>
                  <Typography fontWeight="700" variant="body2">
                   {goal.label} 
                  </Typography>
                </GoalCard>
                
              </Grid>
            ))}
          </Grid>


 <Divider sx={{ my: 3 }} />








        {/*=======================================================================================
  4. قسم المعلومات الأساسية 
       =======================================================================================*/}
<SectionTitle variant="h5">{t("basicInfoTitle")}</SectionTitle>


<Stack spacing={2.5}>
            {/* الطول والوزن باستخدام الحقل الموحد الجاهز */}
            <Stack direction="row" spacing={2}>
              <FormField
                label={t("weightLabel")}
                placeholder={t("weightPlaceholder")}
                name="weight"
                value={formData.weight}
                onChange={handleInputChange}
                 error={errors.weight}
              helperText={errors.weight}
              />




              <FormField
                label={t("heightLabel")}
                placeholder={t("heightPlaceholder")}
                name="height"
                value={formData.height}
                onChange={handleInputChange}
                   error={errors.height}
              helperText={errors.height}
              />
            </Stack>

            {/* حقل سنوات الخبرة المختصر */}
            <FormField
              label={t("experienceLabel")}
              placeholder={t("experiencePlaceholder")}
              name="trainingExperience"
              value={formData.trainingExperience}
              onChange={handleInputChange}
               error={errors.trainingExperience}
            helperText={errors.trainingExperience}

            />





            {/* حقل الحالة الصحية والطبية المختصر مع إمكانية تمرير الأسطر والـ multiline */}
            <FormField
              label={t("healthStatusLabel")}
              placeholder={t("healthStatusPlaceholder")}
              name="healthStatus"
              multiline
              rows={3}
              value={formData.healthStatus}
              onChange={handleInputChange}
            />

            {/* قسم الإصابات */}
          



  <InjuriesWrapper>
            <InjuriesHeader>





<Stack direction="row" spacing={1.5} alignItems="center">
                <Typography>❌</Typography>
                <TypoInjuriesHeader variant="body2" fontWeight="600" >
               {t("injuriesQuestion")}
                </TypoInjuriesHeader>
              </Stack>
              


              <Switch
                checked={formData.hasInjuries}
                onChange={handleSwitchChange}
                color="primary"
              />
                </InjuriesHeader>
              

  {formData.hasInjuries && (
                <Box sx={{ mt: 2 }}> 
                  <FormField
                    label={t("injuryDetailsLabel")}
                    placeholder={t("injuryDetailsPlaceholder")}
                    name="injuryDetails"
                    value={formData.injuryDetails}
                    onChange={handleInputChange}
                    multiline
                    rows={2} 
                  />
                </Box>
              )}
              
              
              </InjuriesWrapper>



















            {/* زر المتابعة */}
        <SubmitButton variant="contained" fullWidth size="large" onClick={handleSubmit}>
            {t("submitBtn")}
          </SubmitButton>
          </Stack>
        
      </CustomCard>
    
    </PageWrapper>
  );
};

export default QuestionPlayer;
