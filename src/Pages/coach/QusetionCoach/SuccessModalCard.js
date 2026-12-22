// مابدو api


//  (  فينا استخدتم مكون النجاح مرى اخرى بشكل منفصل عن الاتسبيان)
import React from "react";
import { Box, Dialog , Typography, Button, Stack } from "@mui/material";
import { styled, useTheme, alpha } from "@mui/material/styles";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useTranslation } from "react-i18next";
const DialogContentWrapper = styled(Box)(({ theme }) => ({
  position: "relative",

  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
  padding: theme.spacing(4),
  backgroundColor: theme.palette.background.paper,
}));


//  الأخضر للتحقق (Identity & KYC)
const VerificationBadge = styled(Box)(({ theme }) => {
  const verifyColor = theme.palette.aprove ;
  return {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    backgroundColor: alpha(theme.palette.aprove, 0.12),
    color: verifyColor,
    padding: "6px 14px",
    borderRadius: "100px",
    fontSize: "0.75rem",
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  };
});

const SuccessModalCard = ({ open, handleClose, onCreatePlan, onSkip }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "successModalCard" });

  return (
     <Dialog
      open={open}
      onClose={handleClose}
      scroll="body"
      PaperProps={{
        style: {
          borderRadius: "24px",
          boxShadow: theme.palette.boxShadow?.MuiCard ,
          border: `1px solid ${theme.palette.divider}`,
          maxWidth: "500px",
          width: "100%",
          margin: theme.spacing(2),
        },
      }}
    >
      <DialogContentWrapper>
      {/* 3D Illustration Placeholder - */}
      <Box
        component="img"
        src="https://cdn3d.iconscout.com/3d/premium/thumb/business-bag-with-growing-arrow-9018448-7351652.png" // صورة تقريبية للياقة والعمل
        alt="Success Illustration"
        sx={{
          width: 150,
          height: 150,
          objectFit: "contain",
          mb: 2,
        }}
      />

      {/* العنوان */}
      <Typography
        variant="h5"
        fontWeight="800"
        sx={{
          color: theme.palette.text.text1,
          mb: 1.5,
          fontSize: "1.5rem",
        }}
      >
          {t("title")}
      </Typography>

      {/* الوصف */}
      <Typography
        variant="body2"
        sx={{
          color: theme.palette.text.text3,
          lineHeight: 1.6,
          px: 1,
          mb: 4,
        }}
      >
       
       {t("description")}
        </Typography>

      {/* الأزرار */}
      <Stack spacing={2} sx={{ width: "100%", mb: 3 }}>
        <Button
          variant="contained"
          fullWidth
          onClick={onCreatePlan}
          sx={{
            py: 1.6,
            borderRadius: "12px",
            fontSize: "0.95rem",
            fontWeight: "bold",
          }}
        >
         {t("createPlanBtn")}
        </Button>

        <Button
          variant="text"
          onClick={onSkip}
          sx={{
            color: theme.palette.text.text3,
            textTransform: "none",
            fontWeight: 500,
            fontSize: "0.9rem",
            "&:hover": {
              backgroundColor: "transparent",
              textDecoration: "underline",
            },
          }}
        >
          
          {t("skipBtn")}
        </Button>
      </Stack>

      {/* بادجات التحقق */}
      <Stack
        direction="row"
        spacing={1.5}
        justifyContent="center"
        sx={{ mt: 1, mb: 1 }}
      >
        <VerificationBadge>
          <CheckCircleIcon sx={{ fontSize: 14 }} />
         {t("identityVerified")}
        </VerificationBadge>

        <VerificationBadge>
          <CheckCircleIcon sx={{ fontSize: 14 }} />
        {t("kycComplete")}
        </VerificationBadge>
      </Stack>
        
      </DialogContentWrapper>
    </Dialog>
  );
};

export default SuccessModalCard;
