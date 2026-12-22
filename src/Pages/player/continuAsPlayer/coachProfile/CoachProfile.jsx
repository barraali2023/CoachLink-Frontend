import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  Card,
  Typography,
  Stack,
  Chip,
  Grid,
  Rating,
  Paper,
  styled,
  Button,
  alpha,
 Avatar
} from "@mui/material";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import {
  fetchCoachDetailFromBackend,
  mapBackendCoachDetailToLegacyShape,
  checkPlayerAuth,
  createPaymentAndRedirectToStripe,
} from "./api-CoachProfile";

import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const PageWrapper = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.default,
  minHeight: "100vh",
  padding: theme.spacing(6, 0),
}));

const MainProfileCard = styled(Card)(({ theme }) => ({
  maxWidth: "none !important",
  margin: "0 !important",
  borderRadius: "24px",
  boxShadow: "0 10px 40px rgba(0,0,0,0.03)",
  border: "none",
  padding: theme.spacing(4),
}));

const SidebarCard = styled(Card)(({ theme }) => ({
  maxWidth: "none !important",
  margin: "0 !important",
  padding: theme.spacing(3),
  borderRadius: "24px",
  position: "sticky",
  top: "24px",
  boxShadow: "0 10px 40px rgba(0,0,0,0.04)",
  border: "none",
}));

const TransformationCard = styled(Card)(({ theme }) => ({
  maxWidth: "none !important",
  margin: "0 !important",
  borderRadius: "20px",
  overflow: "hidden",
  boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
  border: "none",
}));

const PackageOption = styled(Paper, {
  shouldForwardProp: (prop) => prop !== "active",
})(({ theme, active }) => ({
  padding: theme.spacing(2),
  borderRadius: "16px",
  cursor: "pointer",
  transition: "all 0.2s ease",
  border: `2px solid ${active ? theme.palette.primary.main : theme.palette.divider}`,
  backgroundColor: active
    ? alpha(theme.palette.primary.main, 0.05)
    : theme.palette.background.paper,
  position: "relative",
  "&:hover": {
    borderColor: theme.palette.primary.main,
  },
}));

const CoachProfile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const [selectedPackage, setSelectedPackage] = useState(null);



  // 1. جلب الـ coachId من الـ state
  const coachId = location.state?.coachId;







  // تنسيق عدد الأشهر (رقم من الباك اند) لنص عرض مقروء - "1 Month" / "3 Months"
  // (نفس الدالة المستخدمة بصفحة SubscriptionPlans.jsx تبع الكوتش)
  const formatDuration = (months) => {
    const n = Number(months) || 0;
    return `${n} ${n === 1 ? t("coachProfile.month") : t("coachProfile.months")}`;
  };

  // 1. جلب بيانات الكوتش والمستخدم الحقيقية من الباك اند
  const [coach, setCoach] = useState(null);
  const [user, setUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loadingCoach, setLoadingCoach] = useState(true);

  useEffect(() => {
    if (!coachId) {
      setLoadingCoach(false);
      return;
    }
    const loadCoach = async () => {
      const apiCoach = await fetchCoachDetailFromBackend(coachId);
      const mapped = mapBackendCoachDetailToLegacyShape(apiCoach);
      setCoach(mapped.coach);
      setUser(mapped.user);
      setReviews(mapped.reviews || []);
      setLoadingCoach(false);
    };
    loadCoach();
  }, [coachId]);




 const hasPackages = coach?.packages && coach.packages.length > 0;

  // لسا عم نستنى جواب الباك اند - ما منعرض "Coach Not Found" بالغلط قبل ما توصل الداتا
  if (loadingCoach) return null;

  // 3. حماية إضافية: إذا دخل المستخدم للرابط مباشرة بدون الـ state، أو
  // الكوتش مش موجود/مش موثّق (الباك اند بيرجع 404 بهالحالة)
  if (!coachId || !coach || !user) {
    return (
      <Typography sx={{ p: 5, textAlign: "center" }}>
        {t("coachProfile.notFound")}
      </Typography>
    );
  }

  // بدء الدفع الحقيقي عبر Stripe
  const handleSubscribe = async () => {

  // التحقق من هوية اللاعب وصلاحياته عبر الـ API
    const auth = checkPlayerAuth();



// لاعب ماعندو حساب
 if (!auth.isAuthorized ) {
    alert(t("coachProfile.pleaseSignUp"));
      navigate("/sign-up");
  return;
  }




  //  مسجل دخول بالفعل (عاد من الـ Sign up أو هو مسجل قديم)

    if (!selectedPackage) {
      alert(t("coachProfile.selectPackageFirst"));
      return;
    }

// نداء حقيقي للباك اند - بيرجع رابط Stripe Checkout وبيطلّع المستخدم
// بالكامل من الموقع (window.location.href جوا الدالة نفسها)
    await createPaymentAndRedirectToStripe(selectedPackage.id);
  };











































  return (
    <PageWrapper>
      <Container>
        <Grid container spacing={4}>
          {/* القسم الأيسر: بروفايل المدرب والتحولات */}
          <Grid sx={{ width: "700px" }}>
            {/* كرت تعريف المدرب */}
            <MainProfileCard>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={4}>
                <Avatar
                  variant="rounded"
                  src={user.image}
                  alt={user.full_name}
                  sx={{
                    width: { xs: "100%", sm: 260 },
                    height: 260,
                    borderRadius: "20px",
                    fontSize: "4rem",
                  }}
                >
                  {user.full_name?.[0]}
                </Avatar>

                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="h3"
                    fontWeight="900"
                    sx={{ color: "text.text2", mb: 1, textShadow: "none" }}
                  >
                    {t("common.coachName", { name: user.full_name })}
                  </Typography>

                  <Stack
                    direction="row"
                    alignItems="center" 
                    spacing={1}
                    sx={{ mb: 2 }}
                  >
                    <Rating
                      value={coach.rating}
                      readOnly
                      size="small"
                      precision={0.5}
                    />

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      fontWeight="bold"
                    >
                      {coach.rating} ({coach.Reviews} {t("coachProfile.reviewsSuffix")})
                    </Typography>
                  </Stack>

                  <Box
                    sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 3 }}
                  >
                    <Chip
                      label={coach.specialization || t("common.generalTrainer")}
                      sx={{
                        bgcolor: "background.default",
                        color: "primary.main",
                        fontWeight: "bold",
                        fontSize: "0.75rem",
                      }}
                    />
                  </Box>

                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.text4",
                      lineHeight: 1.8,
                      fontSize: "0.95rem",
                    }}
                  >
                {coach.bio || t("coachProfile.noBio")}
                  </Typography>
                </Box>
              </Stack>
            </MainProfileCard>

            {/* قسم التحولات */}
            <Typography
              variant="h5"
              fontWeight="900"
              sx={{ mt: 5, mb: 3, color: "text.text1" }}
            >
              {t("coachProfile.clientTransformations")}
            </Typography>



            <Grid container spacing={3}>
              {coach.mockTransformations?.map((item) => (
                <Grid item xs={12} sm={6} key={item.id}>
                  <TransformationCard>
                    <Box sx={{ display: "flex", height: 220 }}>
                      <Box sx={{ flex: 1, position: "relative" }}>
                        <Box
                          component="img"
                          src={item.before}
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />

                        <Typography
                          sx={{
                            position: "absolute",
                            bottom: 10,
                            left: 10,
                            bgcolor: "rgba(0,0,0,0.6)",
                            color: "white",
                            px: 1,
                            borderRadius: "4px",
                            fontSize: "10px",
                            fontWeight: "bold",
                          }}
                        >
                          {t("coachProfile.before")}
                        </Typography>
                      </Box>

                      <Box sx={{ flex: 1, position: "relative" }}>
                        <Box
                          component="img"
                          src={item.after}
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                        <Typography
                          sx={{
                            position: "absolute",
                            bottom: 10,
                            left: 10,
                            bgcolor: "verify",
                            color: "white",
                            px: 1,
                            borderRadius: "4px",
                            fontSize: "10px",
                            fontWeight: "bold",
                          }}
                        >
                          {t("coachProfile.after")}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ p: 2 }}>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {item.duration ? `${item.duration} ${t("coachProfile.transformation")}` : t("coachProfile.transformation")}
                      </Typography>






                      <Typography variant="caption" color="text.secondary">
                        {t("coachProfile.successAchieved", { name: user.full_name })}
                      </Typography>
                    </Box>
                  </TransformationCard>



                </Grid>
              ))|| <Typography sx={{ px: 3 }}>{t("coachProfile.noTransformations")}</Typography>}
            </Grid>




<Typography variant="h5" fontWeight="900" sx={{ mt: 6, mb: 3 }}>
  {t("coachProfile.clientReviews")} ({reviews.length})
</Typography>

<Stack spacing={3}>
  {reviews.length > 0 ? reviews.map((rev) => (
    <Paper key={rev.id} sx={{ p: 3, borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <Avatar src={rev.playerImage} />
        <Box>
          <Typography variant="subtitle2" fontWeight="bold">{rev.playerName}</Typography>
          <Rating value={rev.rating} readOnly size="small" />
        </Box>
        <Typography variant="caption" sx={{ ml: 'auto', color: 'text.secondary' }}>{rev.date}</Typography>
      </Stack>
    </Paper>
  )) : (
    <Typography color="text.secondary">{t("coachProfile.noReviews")}</Typography>
  )}
</Stack>




          </Grid>




          {/* القسم الأيمن: الباقات والاشتراك */}
          <Grid sx={{ width: "300px" }}>
            <SidebarCard>
              <Typography variant="h6" fontWeight="900" gutterBottom>
                {t("coachProfile.subscriptionPackages")}
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                {t("coachProfile.packagesSubtitle")}
              </Typography>

              <Stack spacing={2}>
                {coach.packages?.map((pkg) => (



                  <PackageOption
                    key={pkg.id}
                    active={selectedPackage?.id === pkg.id}
                    onClick={() => setSelectedPackage(pkg)}
                  >
                    {pkg.price > 120 && (
                      <Chip
                        label={t("coachProfile.popular")}
                        size="small"
                        sx={{
                          position: "absolute",
                          top: -10,
                          right: 20,
                          bgcolor: "primary.main",
                          color: "white",
                          fontWeight: "900",
                          height: 20,
                        }}
                      />
                    )}

                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Box>
                        <Typography variant="subtitle1" fontWeight="900">
                          {pkg.name}
                        </Typography>

                        <Stack spacing={0.5} sx={{ mt: 1 }}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                          >
                            <CheckCircleIcon
                              sx={{
                                fontSize: 16,
                                color:
                                  selectedPackage?.id === pkg.id
                                    ? "primary.main"
                                    : "divider",
                              }}
                            />

                            <Typography variant="caption" fontWeight="bold">
                              ${pkg.name}
                            </Typography>
                          </Stack>
                        </Stack>
                      </Box>

                      <Box sx={{ textAlign: "right" }}>
                        <Typography
                          variant="h6"
                          fontWeight="800"
                          color="primary.main"
                        >
                          ${pkg.price}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          / {formatDuration(pkg.duration)}
                        </Typography>
                      </Box>
                    </Stack>
                  </PackageOption>
                )) || <Typography color="text.secondary">{t("coachProfile.noPackages")}</Typography>}
              </Stack>

              <Button
                fullWidth
                variant="contained"
                onClick={handleSubscribe}
                  disabled={!hasPackages}
                sx={{
                  mt: 4,
                  py: 1.5,
                  borderRadius: "14px",
                  fontWeight: "bold",
                  textTransform: "none",
                }}
              >
                {t("coachProfile.subscribeNow")}
              </Button>
            </SidebarCard>
          </Grid>
        </Grid>
      </Container>
    </PageWrapper>
  );
};

export default CoachProfile;
