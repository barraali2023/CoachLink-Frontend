import { apiOrigin } from "./../../utils/origins";
import * as React from "react";
import { useState } from "react";
import PropTypes from "prop-types";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  OutlinedInput,
  FormLabel,
  FormControl,
  FormHelperText,
  styled,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "../../utils/auth";

const StyledDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiPaper-root": {
    borderRadius: "20px",
    padding: theme.spacing(1),
    minWidth: "400px",
    backgroundImage: "none",
  },
}));

function ResetPasswordDialog({ open, handleClose, otpCode }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const newPassword = data.get("newPassword");

    // الإيميل يلي بدأنا فيه العملية (محفوظ من نافذة ForgotPassword)
    const email = localStorage.getItem("reset_password_email");

    try {
      
      // الباك اند بيتحقق من otp_code وبيغير كلمة السر بنفس الطلب (مفيش خطوة تحقق منفصلة)
      const response = await axios.post(`${apiOrigin}/api/auth/password-reset/confirm/`, {
        email,
        otp_code: otpCode,
        new_password: newPassword,
      });
      

      localStorage.removeItem("reset_password_email");
      setError("");
      handleClose();

      // ما في تعرف تلقائي (الباك اند ما بيرجع access/refresh هون) → نوجهها تسجل دخول من جديد
      alert(t("auth.passwordUpdatedSuccess"));
      navigate("/sign-in");
    } catch (error) {
      
      setError(getApiErrorMessage(error, t("auth.resetPasswordFailed")));
    }
  };

  return (
    <StyledDialog open={open} onClose={handleClose}>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: "900", fontSize: "1.5rem" }}>
          {t("auth.createNewPasswordTitle")}
        </DialogTitle>

        <DialogContent
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          <DialogContentText>
            {t("auth.createNewPasswordBody")}
          </DialogContentText>

          <FormControl fullWidth>
            <FormLabel sx={{ mb: 1, fontWeight: "bold" }}>
              {t("auth.newPasswordLabel")}
            </FormLabel>
            <OutlinedInput
              required
              name="newPassword"
              type="password"
              placeholder="••••••"
              autoFocus
              fullWidth
              error={Boolean(error)}
              onChange={() => setError("")}
            />
            {error && (
              <FormHelperText error sx={{ fontSize: "0.85rem" }}>
                {error}
              </FormHelperText>
            )}
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleClose}>{t("auth.cancel")}</Button>
          <Button variant="contained" type="submit" sx={{ px: 4 }}>
            {t("auth.savePassword")}
          </Button>
        </DialogActions>
      </form>
    </StyledDialog>
  );
}
ResetPasswordDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  otpCode: PropTypes.string,
};

export default ResetPasswordDialog;
