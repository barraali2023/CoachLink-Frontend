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
import { Box, Typography, FormHelperText } from "@mui/material";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "../../utils/auth";

function VerificationCodeDialog({
  open,
  handleClose,
  onSuccess, // دالة يتم تنفيذها عند نجاح الكود
  emailAddress, // نمرر الإيميل مباشرة بدلاً من جلبه من لوكال ستورج فقط
  mode, // "register" = تحقق فوري من /api/auth/otp/verify/ (Sign up)
        // "resetPassword" = ما منتحقق هون، منمرر الكود فقط للخطوة الجاية (كتابة كلمة سر جديدة) لأنو التحقق الحقيقي بيصير هناك مع new_password بنفس الطلب
}) {
  const { t } = useTranslation();
  const COOLDOWN_TIME = 60; // 60 ثانية (للتجربة). غيرها إلى 3600 لتصبح ساعة.
  const [timer, setTimer] = React.useState(0);
  const [email, setEmail] = React.useState("");

  const [errorMsg, setErrorMsg] = React.useState("");

  // تشغيل العداد وجلب الإيميل فقط عندما تفتح النافذة
  React.useEffect(() => {
    if (open) {
      setTimer(COOLDOWN_TIME);
      // جلب الإيميل المحفوظ
      const savedEmail =
        localStorage.getItem("reset_password_email") || "your email";
      setEmail(savedEmail);
      setErrorMsg("");
    }
  }, [open]);

  // دالة العداد التنازلي
  React.useEffect(() => {
    let interval;
    if (open && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer, open]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const code = data.get("code");

    if (mode === "resetPassword") {
      // ما منتحقق من الكود بهالخطوة (لأنو الباك اند بيتحقق منه لاحقاً مع new_password بنفس الطلب)
      // منتأكد بس شكلياً إنو 6 أرقام قبل ما نكمل
      if (!/^\d{6}$/.test(code)) {
        setErrorMsg(t("auth.invalidCode"));
        return;
      }
      
      handleClose();
      if (onSuccess) onSuccess(code); // مرر الكود للخطوة الجاية
      return;
    }

    // mode === "register": تحقق فوري وحقيقي من الباك اند
    try {
      
      const response = await axios.post(`${apiOrigin}/api/auth/otp/verify/`, {
        email: emailAddress,
        otp_code: code,
      });
      
      handleClose();
      if (onSuccess) onSuccess(response.data); // مرر رد الباك اند كامل (access, refresh, user)
    } catch (error) {
      
      setErrorMsg(getApiErrorMessage(error, t("auth.incorrectCode")));
    }
  };

  const handleResendCode = async () => {
    setTimer(COOLDOWN_TIME); // إعادة ضبط العداد
    setErrorMsg("");

    try {
      
      const response = await axios.post(`${apiOrigin}/api/auth/otp/resend/`, {
        email: emailAddress,
      });
      
    } catch (error) {
      
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      PaperProps={{
        sx: { backgroundImage: "none", minWidth: { sm: "400px" } },
      }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle>{t("auth.verifyTitle")}</DialogTitle>
        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            width: "100%",
          }}
        >
          <DialogContentText>
            {t("auth.verifyBodyPrefix")} <strong>{emailAddress || email}</strong>.{" "}
            {t("auth.verifyBodySuffix")}
          </DialogContentText>
          <OutlinedInput
            autoFocus
            required
            margin="dense"
            id="code"
            name="code"
            label={t("auth.verificationCodeLabel")}
            placeholder={t("auth.verificationCodePlaceholder")}
            type="text"
            fullWidth
            error={Boolean(errorMsg)} // تلوين الحقل بالأحمر إذا كان هناك خطأ
            onChange={() => setErrorMsg("")} // يختفي الخطأ بمجرد أن يبدأ المستخدم بالكتابة مجدداً
          />

          {/* عرض رسالة الخطأ إن وجدت */}
          {errorMsg && (
            <FormHelperText error sx={{ fontSize: "0.85rem" }}>
              {errorMsg}
            </FormHelperText>
          )}

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mt: 1,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              {t("auth.noCodeReceived")}
            </Typography>

            <Button
              variant="text"
              size="small"
              onClick={handleResendCode}
              disabled={timer > 0}
            >
              {timer > 0 ? t("auth.resendIn", { time: formatTime(timer) }) : t("auth.resendCode")}
            </Button>
          </Box>
        </DialogContent>

        <DialogActions sx={{ pb: 3, px: 3 }}>
          <Button onClick={handleClose}>{t("auth.cancel")}</Button>
          <Button variant="contained" type="submit">
            {t("auth.verify")}
          </Button>
        </DialogActions>
      </form>{" "}
    </Dialog>
  );
}

VerificationCodeDialog.propTypes = {
  handleClose: PropTypes.func.isRequired,
  open: PropTypes.bool.isRequired,
  mode: PropTypes.oneOf(["register", "resetPassword"]),
};

export default VerificationCodeDialog;
