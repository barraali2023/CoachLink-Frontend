import { apiOrigin } from "./../../utils/origins";
import * as React from "react";
import PropTypes from "prop-types";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import OutlinedInput from "@mui/material/OutlinedInput";
import FormHelperText from "@mui/material/FormHelperText";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "../../utils/auth";

function ForgotPassword({ open, handleClose, openVerificationDialog }) {
  const { t } = useTranslation();
  const [emailError, setEmailError] = React.useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = React.useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const enteredEmail = data.get("email");

    try {
      
      // نستخدم نفس endpoint إعادة إرسال الـ OTP الموجود أصلاً (بيتحقق الإيميل مسجل + يبعت كود جديد)
      const response = await axios.post(`${apiOrigin}/api/auth/otp/resend/`, {
        email: enteredEmail,
      });
      

      // 1. حفظ الإيميل في LocalStorage عشان النوافذ الجاية تقدر تقرأه
      localStorage.setItem("reset_password_email", enteredEmail);
      setEmailError(false);

      // 2. إغلاق هذه النافذة
      handleClose();

      // 3. فتح نافذة إدخال الكود
      openVerificationDialog();
    } catch (error) {
      
      setEmailError(true);
      setEmailErrorMessage(getApiErrorMessage(error, t("auth.genericError")));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      PaperProps={{ sx: { backgroundImage: "none" } }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle>{t("auth.resetPasswordTitle")}</DialogTitle>
        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            width: "100%",
            minWidth: { sm: "400px" },
          }}
        >
          <DialogContentText>
            {t("auth.resetPasswordBody")}
          </DialogContentText>
          <OutlinedInput
            autoFocus
            required
            margin="dense"
            id="email"
            name="email"
            label={t("auth.emailAddressLabel")}
            placeholder={t("auth.emailAddressLabel")}
            type="email"
            fullWidth
            error={emailError}
            onChange={() => setEmailError(false)}
          />
          {emailError && (
            <FormHelperText error sx={{ fontSize: "0.85rem" }}>
              {emailErrorMessage}
            </FormHelperText>
          )}
        </DialogContent>
        <DialogActions sx={{ pb: 3, px: 3 }}>
          <Button onClick={handleClose}>{t("auth.cancel")}</Button>
          <Button variant="contained" type="submit">
            {t("auth.continueButton")}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

ForgotPassword.propTypes = {
  handleClose: PropTypes.func.isRequired,
  open: PropTypes.bool.isRequired,
  openVerificationDialog: PropTypes.func.isRequired,
};

export default ForgotPassword;
