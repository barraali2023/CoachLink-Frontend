// مابدو api 
import React from 'react';
import { Typography, Card, Box, Stack, styled, alpha, Button } from '@mui/material';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// ===============================================================================
// المكونات المنسقة (Styled Components)
// ===============================================================================

const RootWrapper = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '85vh',
  padding: theme.spacing(3),
}));

const MainCard = styled(Card)(({ theme }) => ({
  textAlign: 'center',
  padding: theme.spacing(6, 4),
  borderRadius: '28px',
  boxShadow: theme.palette.boxShadow.MuiCard,
  maxWidth: '580px',
  width: '100%',
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
}));

const StatusIconCircle = styled(Box)(({ theme }) => ({
  width: '100px',
  height: '100px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: alpha(theme.palette.pending, 0.1),
  color: theme.palette.pending,
  margin: '0 auto 32px auto',
}));

const InstructionsBox = styled(Box)(({ theme }) => ({
  backgroundColor: alpha(theme.palette.primary.main, 0.04),
  padding: theme.spacing(3),
  borderRadius: '16px',
  marginBottom: theme.spacing(4),
  textAlign: 'left',
  border: `1px dashed ${alpha(theme.palette.primary.main, 0.2)}`,
}));

const StepItem = styled(Stack)(({ theme }) => ({
  flexDirection: 'row',
  alignItems: 'flex-start',
  gap: theme.spacing(1.5),
  marginBottom: theme.spacing(1.5),
  '&:last-child': { marginBottom: 0 },
}));

const StepNumber = styled(Box)(({ theme }) => ({
  width: '24px',
  height: '24px',
  borderRadius: '50%',
  backgroundColor: theme.palette.primary.main,
  
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '0.75rem',
  fontWeight: 'bold',
  flexShrink: 0,
  marginTop: '2px',
}));

const ActionButton = styled(Button)(({ theme }) => ({
  padding: theme.spacing(1.8, 5),
  borderRadius: '14px',
  textTransform: 'none',
  fontWeight: 'bold',
  fontSize: '1rem',
  boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.25)}`,
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: `0 12px 30px ${alpha(theme.palette.primary.main, 0.35)}`,
  },
}));

// ===============================================================================
// المكون الأساسي (Component)
// ===============================================================================

const BeforeUpload = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("translation", { keyPrefix: "beforeUpload" });

  const handleGoToProfile = () => {
    navigate('/coachlayout/profile-coach-private');
  };

  return (
    <RootWrapper>
      <MainCard elevation={0}>
        
        <StatusIconCircle>
          <HourglassEmptyIcon sx={{ fontSize: 48 }} />
        </StatusIconCircle>

        <Typography variant="h5" fontWeight="900" sx={{ mb: 2, color: 'text.text1' }}>
          {t("title")}
        </Typography>

        <Typography variant="body1" sx={{ color: 'text.text3', mb: 4, lineHeight: 1.8 }}>
          {t("description")}
        </Typography>

        <InstructionsBox>
          <Typography variant="subtitle1" fontWeight="800" sx={{ mb: 2, color: 'text.text2' }}>
            {t("followSteps")}
          </Typography>

          <StepItem>
            <StepNumber>1</StepNumber>
            <Typography variant="body2" sx={{ color: 'text.text4' }}>
              {t("step1")}
            </Typography>
          </StepItem>

          <StepItem>
            <StepNumber>2</StepNumber>
            <Typography variant="body2" sx={{ color: 'text.text4' }}>
              {t("step2")}
            </Typography>
          </StepItem>

          <StepItem>
            <StepNumber>3</StepNumber>
            <Typography variant="body2" sx={{ color: 'text.text4' }}>
              {t("step3")}
            </Typography>
          </StepItem>
        </InstructionsBox>

        <ActionButton
          variant="contained"
          startIcon={<CloudUploadIcon />}
          onClick={handleGoToProfile}
        >
          {t("completeProfileBtn")}
        </ActionButton>

        <Typography variant="caption" sx={{ display: 'block', mt: 4, color: 'text.text3', opacity: 0.7 }}>
          {t("reviewTime")}
        </Typography>

      </MainCard>
    </RootWrapper>
  );
};
export default BeforeUpload;