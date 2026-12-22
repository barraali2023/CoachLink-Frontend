// مابدو api
import React from 'react';
import { Stack, Typography, Button, Paper, Container, useTheme, alpha } from '@mui/material';
// import ErrorOutlineIcon from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const RejectedPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "rejectedPage" });
  const userId = location.state?.userId; // استلام الـ ID لإعادة الرفع

  return (
    <Container maxWidth="sm">
      <Paper
        elevation={0}
        sx={{
          mt: 10,
          p: 5,
          textAlign: 'center',
          borderRadius: '24px',
          border: `1px solid ${alpha(theme.palette.reject, 0.4)}`,
          bgcolor: theme.palette.background.paper,
        }}
      >
        {/* <ErrorOutlineIcon sx={{ fontSize: 80, color: theme.palette.reject, mb: 2 }} /> */}
        <Typography variant="h4" fontWeight="bold" sx={{ color: theme.palette.reject }} gutterBottom>
          {t("title")}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.text3', mb: 4 }}>
          {t("description")}
        </Typography>
        <Stack spacing={2}>
          <Button
            variant="contained"
            color="error"
            fullWidth
            onClick={() => navigate('/coachlayout/profile-coach-private', { state: { userId } })}
            sx={{ borderRadius: '12px' }}
          >
            {t("reupload")}
          </Button>
          <Button variant="text" onClick={() => navigate('/sign-in')}>
            {t("backToSignIn")}
          </Button>
        </Stack>
      </Paper>
  
    </Container>
  );
};

export default RejectedPage;
