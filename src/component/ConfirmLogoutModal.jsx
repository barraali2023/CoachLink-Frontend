 
 import React from "react";
import {
  Dialog,
  Box,
  Typography,
  Button,
  Stack,
  useTheme,
  alpha,
  styled,
} from "@mui/material";
import WarningRoundedIcon from "@mui/icons-material/WarningRounded";
import { useTranslation } from "react-i18next";


 const StyledDialogCard = styled(Box)(({ theme }) => ({
  borderRadius: "28px",
  padding: theme.spacing(4, 3),
  textAlign: "center",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  backgroundColor: theme.palette.background.paper,
}));
 
 const IconWrapper = styled(Box)(({ theme }) => ({
  width: "75px",
  height: "75px",
  borderRadius: "50%",
  backgroundColor: alpha(theme.palette.warningText || "#fbbf24", 0.12),
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: theme.spacing(2.5),
}));

const ConfirmLogoutModal = ({ open, onClose, onConfirm }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "confirmLogoutModal" });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          borderRadius: "28px",
          maxWidth: "380px",
          width: "100%",
          m: 2,
          boxShadow: theme.palette.boxShadow?.MuiCard || "0px 10px 30px rgba(0,0,0,0.1)",
          backgroundColor: "transparent",
        },
      }}
    >
      <StyledDialogCard>
 
 
 
 
 
 <IconWrapper>
          <WarningRoundedIcon
            sx={{
              fontSize: 45,
              color: theme.palette.warningText || "#f59e0b",
            }}
          />
        </IconWrapper>



 <Typography
          variant="h5"
          fontWeight="800"
          sx={{ color: "text.text1", mb: 1 }}
        >
          {t("title")}
        </Typography>



 <Typography
          variant="body2"
          sx={{
            color: "text.text3",
            mb: 3.5,
            px: 1,
            lineHeight: 1.5,
          }}
        >
          {t("message")}
        </Typography>
 
 
 
 
 
  <Stack spacing={1.5} sx={{ width: "100%" }}>
          {/* زر تسجيل الخروج الأحمر */}
          <Button
            variant="contained"
            fullWidth
            onClick={onConfirm}
            sx={{
              bgcolor: theme.palette.delete?.bgColor || "#dc2626",
              color: "theme.palette.text.text5",
              py: 1.4,
              borderRadius: "14px",
              fontWeight: "bold",
              fontSize: "0.95rem",
              textTransform: "none",
              boxShadow: "none",
              "&:hover": {
                bgcolor: theme.palette.delete?.hover || "#b91c1c",
                boxShadow: "none",
              },
            }}
          >
            {t("logOut")}
          </Button>

 
 
 
 
 
 
 
 
 <Button
            variant="text"
            fullWidth
            onClick={onClose}
            sx={{
              bgcolor: theme.palette.sidebar?.itemActiveBg || alpha(theme.palette.primary.main, 0.1),
              color: theme.palette.primary.main,
              py: 1.4,
              borderRadius: "14px",
              fontWeight: "bold",
              fontSize: "0.95rem",
              textTransform: "none",
              "&:hover": {
                bgcolor: alpha(theme.palette.primary.main, 0.15),
              },
            }}
          >
            {t("cancel")}
          </Button>
        </Stack>
      </StyledDialogCard>
    </Dialog>
  );
};

export default ConfirmLogoutModal;