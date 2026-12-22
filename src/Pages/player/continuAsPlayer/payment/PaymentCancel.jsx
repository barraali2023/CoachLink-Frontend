import React from "react";
import { Box, Typography, Button } from "@mui/material";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

// ============================================================================
// صفحة إلغاء الدفع - Stripe بيحوّل المستخدم لهون لو رجع/ألغى قبل الدفع
// ============================================================================
// ⚠️ هاد الراوت (/payment/cancel) مكتوب حرفياً (hardcoded) بالباك اند
// بـ subscriptions/views.py، CreatePaymentAPIView (cancel_url) - لازم
// يضل مطابق تماماً وإلا Stripe ما رح يعرف لوين يرجّع المستخدم.
// ما في ولا اتصال بالباك اند مطلوب هون - سجل الـ Payment أصلاً موجود
// بحالة "pending" بالقاعدة ولو ما اكتمل الدفع بيضل هيك (ما في تنظيف
// تلقائي مطلوب من الفرونت).
const PaymentCancel = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("translation", { keyPrefix: "paymentCancel" });

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        p: 4,
        textAlign: "center",
      }}
    >
      <HighlightOffIcon color="error" sx={{ fontSize: 72 }} />
      <Typography variant="h4" fontWeight="800">
        {t("title")}
      </Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 480 }}>
        {t("subtitle")}
      </Typography>
      <Button
        variant="contained"
        sx={{ mt: 3, borderRadius: 3, px: 4 }}
        onClick={() => navigate("/CoachesList")}
      >
        {t("backToCoaches")}
      </Button>
    </Box>
  );
};

export default PaymentCancel;
