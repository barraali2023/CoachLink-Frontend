

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  styled,
  alpha,
  useTheme
} from "@mui/material";
import { useTranslation } from "react-i18next";






const CustomDialogTitle = styled(Typography)(({ theme }) => ({
  fontSize: "1.2rem",
  fontWeight: "bold",
  color: theme.palette.text.text1,
  padding: theme.spacing(3.5, 4, 1, 4),
}));

const CustomDialogContent = styled(DialogContent)(({ theme }) => ({
  padding: theme.spacing(1, 4, 3, 4),
}));





const StyledInputField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "14px",
    backgroundColor: alpha(theme.palette.divider, 0.05),
    "& fieldset": {
      border: "none", 
    },
    "& input": {
      padding: "14px 20px",
      fontSize: "0.95rem",
      fontWeight: 600,
      color: theme.palette.text.text1,
    }
  },
}));


const InvitePlayerModal = ({ open, onClose, onSend }) => {
  const theme = useTheme();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const { t } = useTranslation("translation", { keyPrefix: "invitePlayerModal" });
  // تصفير الحقل والخطأ تلقائياً عند فتح النافذة مجدداً
  useEffect(() => {
    if (open) {
      setEmail("");
      setError("");
    }
  }, [open]);

  const handleSend = () => {
    // التحقق من البريد الإلكتروني وصياغته برمجياً قبل الإرسال
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email.trim()) {
      setError(t("errorEmpty")); // البريد فارغ
      return;
    }
    
    if (!emailRegex.test(email.trim())) {
      setError(t("errorInvalid")); // البريد غير صحيح
      return;
    }

    onSend(email.trim()); 
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "24px",
          padding: theme.spacing(1),
          backgroundColor: theme.palette.background.paper,
          boxShadow: "0px 15px 40px rgba(0, 0, 0, 0.15)",
        }
      }}
    >
      <CustomDialogTitle>{t("title")}</CustomDialogTitle>
      
      <CustomDialogContent>
        <StyledInputField
          fullWidth
          placeholder={t("placeholder")}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(""); 
          }}
          error={Boolean(error)}
          helperText={error}
        />
      </CustomDialogContent>

      <DialogActions sx={{ p: 4, pt: 0, gap: 1.5, justifyContent: "flex-end" }}>
        <Button 
          variant="contained"
          disableElevation
          onClick={handleSend}
          sx={{ borderRadius: "10px", textTransform: "none", fontWeight: "bold", px: 3, py: 1 }}
        >
            {t("sendBtn")}
        </Button>
        <Button 
          onClick={onClose}
          sx={{ color: "text.text3", textTransform: "none", fontWeight: "bold" }}
        >
          {t("cancelBtn")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default InvitePlayerModal;
