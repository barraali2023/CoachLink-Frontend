// ضل api لهاد بس
import React from "react";
import { Card, Typography, Box, Stack, styled, alpha, useTheme } from "@mui/material";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useTranslation } from "react-i18next";

const SubCard = styled(Card)(({ theme }) => ({
  borderRadius: "20px",
  padding: theme.spacing(4),
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: "none",
  height: "100%",
  maxWidth: "100%", // إلغاء التقييد لتتناسب مع تقسيم الـ Grid
 boxSizing: "border-box", 
}));

const CertBox = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: theme.spacing(2.5),
  borderRadius: "16px",
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: alpha(theme.palette.divider, 0.02),
  marginTop: theme.spacing(3),
  marginBottom: theme.spacing(3),
}));

const StatusBadge = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: "6px",
  padding: "6px 14px",
  borderRadius: "20px",
  backgroundColor: alpha(theme.palette.success.main, 0.08),
  color: theme.palette.success.dark,
  fontSize: "0.8rem",
  fontWeight: "bold",
}));

const DetailRow = styled(Box)(({ theme }) => ({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  paddingBottom: theme.spacing(2),
  borderBottom: `1px solid ${theme.palette.divider}`,
  marginBottom: theme.spacing(2),
}));

const AccountDetails = ({ coachData }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "accountDetails" });

  return (
    <Box sx={{ display: "flex", flexDirection: "row", gap: 3, width: "100%", alignItems: "stretch" }}>
      {/* الكرت الأيسر: التوثيق والشهادة */}
    
        <Box sx={{ flex: 2, display: "flex" }}>
           <SubCard>
          <Typography variant="h6" fontWeight="bold" sx={{ color: "text.text1", mb: 1 }}>
            {t("accountVerification")}
          </Typography>

          <CertBox>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  p: 1.5,
                  borderRadius: "12px",
                  display: "flex",
                }}
              >
                <InsertDriveFileIcon sx={{ color: theme.palette.primary.main, fontSize: "28px" }} />
              </Box>
              <Box>
                <Typography variant="body2" fontWeight="bold" sx={{ color: "text.text1" }}>
                  {coachData.fileName || t("certificateFallback")}
                </Typography>
                <Typography variant="caption" sx={{ color: "text.text3" }}>
                  {t("professionalCredentials")}
                </Typography>
              </Box>
            </Stack>

            <StatusBadge sx={{ color: theme.palette.aprove, bgcolor: alpha(theme.palette.aprove, 0.1) }}>
              <CheckCircleIcon sx={{ fontSize: 16 }} />
              {t("approved")}
            </StatusBadge>
          </CertBox>

          <Typography variant="body2" sx={{ color: "text.text3", mt: 2, lineHeight: 1.6 }}>
            {t("identityVerified")}
          </Typography>
          </SubCard>
        </Box>
    









      {/* الكرت الأيمن: التفاصيل المهنية */}
    <Box sx={{ flex: 1, display: "flex" }}>
        <SubCard >
          <Typography variant="h6" fontWeight="bold" sx={{ color: "text.text1", mb: 3 }}>
            {t("professionalDetails")}
          </Typography>

          <DetailRow>
            <Typography variant="body2" sx={{ color: "text.text3" }} fontWeight="600">
              {t("age")}
            </Typography>
            <Typography variant="body2" fontWeight="bold" sx={{ color: "text.text2" }}>
             {coachData.age || t("unknownAge")}
            </Typography>
          </DetailRow>

          <DetailRow>
            <Typography variant="body2" sx={{ color: "text.text3" }} fontWeight="600">
              {t("specialty")}
            </Typography>
            <Typography variant="body2" fontWeight="bold" sx={{ color: "text.text2" }}>
               {coachData.specialization || t("generalTrainer")}
            </Typography>
          </DetailRow>




          <DetailRow>
            <Typography variant="body2" sx={{ color: "text.text3" }} fontWeight="600">
              {t("experience")}
            </Typography>
            <Typography variant="body2" fontWeight="bold" sx={{ color: "text.text2" }}>
              {coachData.experience_years || 0} {t("years")}
            </Typography>
          </DetailRow>

          <Box sx={{ mt: 3 }}>
            <Typography variant="caption" sx={{ color: "text.text3", display: "block", mb: 1 }} fontWeight="bold">
              {t("shortBio")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.text1", fontStyle: "italic", lineHeight: 1.6 }}>
              "{coachData.bio || t("noBio")}"
            </Typography>
          </Box>
        </SubCard>
  
</Box>




    </Box>
  );
};

export default AccountDetails;
