import { apiOrigin } from "./../../../utils/origins";
import React, { useState  } from "react";

import { useTranslation } from "react-i18next";
import {
  Box,
  Card,
  Typography,

  Stack,
  Button,
  FormControl,
  MenuItem,
  Select,
  ListItemText,
} from "@mui/material";
import { TextField } from "@mui/material";
import { styled, useTheme } from "@mui/material/styles";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SuccessModalCard from "./SuccessModalCard";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../utils/auth";

const SurveyWrapper = styled(Box)(({ theme }) => ({
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  minHeight: "100vh",
  backgroundColor: theme.palette.background.default,
  padding: theme.spacing(2),
}));

const StepCard = styled(Card)(({ theme }) => ({
  width: "100%",
  maxWidth: "550px",
  padding: theme.spacing(4),
  borderRadius: "24px",
  boxShadow: theme.palette.boxShadow.MuiCard,
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
}));

const CustomLabel = styled(Typography)(({ theme }) => ({
  fontSize: "0.9rem",
  fontWeight: 500,
  color: theme.palette.text.text1,
  marginBottom: theme.spacing(0.5),
}));

const QuestionCoach = ({ onComplete }) => {
  const theme = useTheme();
const navigate = useNavigate();
    const [showSuccess, setShowSuccess] = useState(false);

    const { t } = useTranslation("translation", { keyPrefix: "questionCoach" });

  // 1. المنطق (Logic) - أسماء الحقول هون مطابقة تماماً لأسماء حقول
  // CoachProfessionalInformationSerializer بالباك اند
  const [surveyData, setSurveyData] = useState({
    experience_years: "",
    specialization: "",
    bio: "",
    instagram_url: "",
    youtube_url: "",
    facebook_url: "",
    whatsapp_url: "",
  });

  const updateData = (key, value) =>
    setSurveyData((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    const payload = {
      ...surveyData,
      experience_years: Number(surveyData.experience_years) || 0,
    };

    try {
      
      const response = await axios.patch(
        `${apiOrigin}/api/coach/profile/`,
        payload,
        { headers: authHeader() },
      );
      

      setShowSuccess(true);
      if (onComplete) onComplete(); // نخبر CoachLayout إنو الاستبيان خلص عشان يعيد جلب الحالة الحقيقية
    } catch (error) {
      
      alert(getApiErrorMessage(error, t("errorSave")));
    }
  };

  // مصفوفة إعدادات وسائل التواصل لتقليل التكرار

 
  const socialMediaConfigs = [
  { key: "instagram_url", placeholder: "instagram.com/username" },
  { key: "youtube_url", placeholder: "youtube.com/username" },
  { key: "facebook_url", placeholder: "facebook.com/username" },
  { key: "whatsapp_url", placeholder: "whatsapp.com/username" },
];

  return (
    <SurveyWrapper>
      <StepCard>
        <Stack spacing={2}>
          {/* العنوان مع أيقونة التحقق */}
          <Box sx={{ textAlign: "center", mb: 1 }}>
            <Box
              sx={{
                width: 50,
                height: 50,
                bgcolor: theme.palette.aprove,
                borderRadius: "50%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                mx: "auto",
                mb: 2,
              }}
            >
              <CheckCircleIcon sx={{ fontSize: 30 }} />
            </Box>
            <Typography
              variant="h5"
              fontWeight="900"
              sx={{ mb: 1, color: theme.palette.text.text1 }}
            >
             
              {t("congratsTitle")}
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: theme.palette.text.text3 }}
            >
            {t("congratsSub")}
              {/* Please complete your professional profile so athletes can find you
              in the marketplace. */}
            </Typography>
          </Box>

          {/* حقول الخبرة */}
          <Box>
            <CustomLabel>{t("yearsExperience")}
</CustomLabel>
            <TextField
              fullWidth
              type="number"
              placeholder="0"
              value={surveyData.experience_years}
              onChange={(e) => updateData("experience_years", e.target.value)}
            />
          </Box>

          {/* حقل التخصص */}
          <Box>
            <CustomLabel> {t("specialty")}</CustomLabel>
            <FormControl fullWidth>
              <Select
                displayEmpty
                value={surveyData.specialization}
                onChange={(e) => updateData("specialization", e.target.value)}
                renderValue={(selected) => {
                  if (!selected) {
                    return (
                      <Typography sx={{ color: "text.disabled", opacity: 0.6 }}>
                      {t("selectExpertise")}
                      </Typography>
                    );
                  }
                  return selected;
                }}
              >
                {/* القيم هون لازم تطابق تماماً خيارات CoachProfile.Specialization بالباك اند */}
                {["Bodybuilding", "PowerLifting", "Both"].map((spec) => (
                  <MenuItem key={spec} value={spec}>
                    <ListItemText primary={t(spec)}/>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>




          {/* Bio */}

          <Box>
            <CustomLabel>{t("bioLabel")}</CustomLabel>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder= {t("bioPlaceholder")}
              value={surveyData.bio}
             onChange={(e) => {
    const text = e.target.value;
    // يسمح بالتحديث فقط إذا كان طول النص 500 حرفاً أو أقل
    if (text.length <= 500) {
      updateData("bio", text);
    }
  }}




            />

            <Typography
              variant="caption"
              sx={{
                display: "block",
                textAlign: "right",
                mt: 0.5,
                opacity: 0.7,
              }}
            >
              {surveyData.bio.length} / 500 {t("characters")}

            </Typography>
          </Box>

          {/*Social Media */}

          <Box sx={{ pt: 1 }}>
            <CustomLabel sx={{ mb: 1.5 }}>
            {t("socialMedia")}
            </CustomLabel>
            <Stack spacing={1.5}>
              {socialMediaConfigs.map((social) => (
                <TextField
                  key={social.key}
                  fullWidth
                  placeholder={social.placeholder}
                  value={surveyData[social.key]}
                  onChange={(e) => updateData(social.key, e.target.value)}

                />
              ))}
            </Stack>
          </Box>

          {/* زر الحفظ */}

          <Button
            variant="contained"
            onClick={handleSubmit}
            fullWidth
            sx={{
              mt: 3,
              py: 1.8,
              borderRadius: "12px",
              fontSize: "1.05rem",
              fontWeight: "bold",
              textTransform: "none",
              display: "flex",
              gap: 1,
            }}
          >
            {t("saveAndContinue")}  <ArrowForwardIcon sx={{ fontSize: 20 }} />
          </Button>
        </Stack>
      </StepCard>



     <SuccessModalCard
        open={showSuccess}
        handleClose={() => setShowSuccess(false)}
        onCreatePlan={() => {
          setShowSuccess(false);
          navigate("/coachlayout/subscription-plans");
        }}
        onSkip={() => {
          setShowSuccess(false);
          navigate("/coachlayout/profile-coach-private");
        }}
      />

    </SurveyWrapper>
  );
};

export default QuestionCoach;
