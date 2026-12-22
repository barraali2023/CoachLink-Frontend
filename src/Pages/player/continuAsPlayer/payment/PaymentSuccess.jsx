import React from "react";
import { Box, Typography, Button, CircularProgress } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

// ============================================================================
// صفحة نجاح الدفع - Stripe بيحوّل المستخدم لهون تلقائياً بعد إتمام الدفع
// ============================================================================
// ⚠️ هاد الراوت (/payment/success) مكتوب حرفياً (hardcoded) بالباك اند
// بـ subscriptions/views.py، CreatePaymentAPIView (success_url) - لازم
// يضل مطابق تماماً وإلا Stripe ما رح يعرف لوين يرجّع المستخدم.
//
// TODO(backend real wiring): هاي الصفحة **ما بتفعّل الاشتراك بنفسها
// بأي طلب** - التفعيل الحقيقي (إنشاء SubscriptionPlayer) بيصير بالكامل
// عبر Stripe Webhook (سيرفر-لسيرفر، بعيد عن أي كود فرونت) لما Stripe
// يبعت حدث checkout.session.completed. يعني ممكن هاي الصفحة تفتح قبل
// ما التفعيل يخلص بأجزاء ثانية - لهيك هي رسالة تأكيد ودّية بس، مش
// شاشة "الاشتراك جاهز الآن مية بالمية". لو حبينا تجربة أدق لاحقاً ممكن
// نعمل polling خفيف على /api/player/profile-overview/ لحتى نتأكد إنو
// currentCoachId تحدّث فعلاً قبل ما نوجّه اللاعب لصفحة الاستبيان.
const PaymentSuccess = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("translation", { keyPrefix: "paymentSuccess" });
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id"); // Stripe بيرجعو بالرابط تلقائياً - للعرض/التتبع بس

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
      <CheckCircleOutlineIcon color="success" sx={{ fontSize: 72 }} />
      <Typography variant="h4" fontWeight="800">
        {t("title")}
      </Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 480 }}>
        {t("subtitle")}
      </Typography>
      {sessionId && (
        <Typography variant="caption" color="text.disabled">
          {t("session", { id: sessionId })}
        </Typography>
      )}
      <CircularProgress size={20} sx={{ mt: 1 }} />
      <Button
        variant="contained"
        sx={{ mt: 3, borderRadius: 3, px: 4 }}
        onClick={() => navigate("/question-player")}
      >
        {t("continueBtn")}
      </Button>
    </Box>
  );
};

export default PaymentSuccess;
