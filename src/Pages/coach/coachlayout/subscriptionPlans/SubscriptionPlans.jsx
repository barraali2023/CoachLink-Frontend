import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  Typography,
  Grid,
  Button,
  TextField,
  Stack,
  IconButton,
  styled,
  alpha,
  useTheme,
  Chip,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutlined";
import WorkOutlineIcon from "@mui/icons-material/WorkOutlined"; // أيقونة الحقيبة للحالة الفارغة
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { useTranslation } from "react-i18next";
import {
  fetchSubscriptionPackagesFromBackend,
  mapBackendPackagesToLegacyShape,
  sendSubscriptionPackageToBackend,
  deleteSubscriptionPackageOnBackend,
} from "./api-SubscriptionPlans";

const PageWrapper = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(4),
  paddingBottom: theme.spacing(6),
}));

const SectionTitle = styled(Typography)(({ theme }) => ({
  fontSize: "1.8rem",
  fontWeight: 800,
  color: theme.palette.text.text1,
}));

const EmptyStateCard = styled(Card)(({ theme }) => ({
  padding: theme.spacing(8, 4),
  textAlign: "center",
  borderRadius: "24px",
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: "none",
}));

const IconContainer = styled(Box)(({ theme }) => ({
  width: "100px",
  height: "100px",
  backgroundColor: alpha(theme.palette.primary.main, 0.1),
  borderRadius: "24px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "0 auto 24px auto",
  color: theme.palette.primary.main,
}));
// صممت من اجل  isEditing: هل نحن في وضع التعديل الآن أم لا؟
const PlanCard = styled(Card, {
  shouldForwardProp: (p) => p !== "isEditing",
})(({ theme, isEditing }) => ({

  padding: theme.spacing(4),
  borderRadius: "24px",
  border: isEditing
    ? `2px solid ${theme.palette.primary.main}`
    : `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  position: "relative",


  width: "100%",

    // width:"rem",

  height:"30rem",
  display: "flex",
  flexDirection: "column",
  boxShadow: "none",
  overflow: "visible",
}));

const PlanPrice = styled(Typography)(({ theme }) => ({
  fontSize: "2.5rem",
  fontWeight: 900,
  color: theme.palette.primary.main,
  display: "inline-flex",
  alignItems: "center",
}));

const FormContainer = styled(Card, {
  shouldForwardProp: (prop) => prop !== "isEditMode",
})(({ theme, isEditMode }) => ({
  padding: theme.spacing(4),
  borderRadius: "24px",
  border: isEditMode
    ? `2px solid ${theme.palette.primary.main}`
    : `1px solid ${theme.palette.divider}`,
  boxShadow: "none",
  backgroundColor: theme.palette.background.paper,
}));

const CustomInput = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    backgroundColor: alpha(theme.palette.primary.main, 0.04),
    "& fieldset": { border: "none" },
    "&:hover": { backgroundColor: alpha(theme.palette.primary.main, 0.07) },
  },
}));

const LabelText = styled(Typography)(({ theme }) => ({
  fontSize: "0.75rem",
  fontWeight: "bold",
  color: theme.palette.text.text3,
  marginLeft: theme.spacing(1),
  marginBottom: theme.spacing(0.5),
  display: "block",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
}));

// الحاوية التي تجمع الحقول في سطر واحد

const InputsRow = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "row",      
  flexWrap: "wrap", // يسمح بنزول العناصر لسطر جديد في الشاشات الصغيرة
  gap: theme.spacing(3), // المسافة بين الحقول
  width: "100%",
  marginBottom: theme.spacing(3),

  [theme.breakpoints.down("md")]: {
    flexDirection: "column", }
}));



const SubscriptionPlans = () => {
  const theme = useTheme();

  const { t } = useTranslation("translation", { keyPrefix: "subscriptionPlans" });
  // مصفوفة الباقات - حقيقية من الباك اند
  const [packages, setPackages] = useState([]);

  // جلب باقات الاشتراك الحقيقية من الباك اند
  const loadPackages = async () => {
    const apiPackages = await fetchSubscriptionPackagesFromBackend();
    setPackages(mapBackendPackagesToLegacyShape(apiPackages));
  };

  useEffect(() => {
    loadPackages();
  }, []);

  // لتخزين id الباقة التي يتم تعديلها حالياً
  const [editId, setEditId] = useState(null);

  // حالة الفورم لإضافة باقة جديدة
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    duration: 1,
    description: "",
  });

  // تنسيق عدد الأشهر (رقم) لنص عرض مقروء - "1 Month" / "3 Months"
  const formatDuration = (months) => {
    const n = Number(months) || 0;
    return  t("monthCount", { count: n });
  };



  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // دالة النقر على القلم للبدء في التعديل
  const handleEditClick = (plan) => {
    setEditId(plan.id); // تخزين الـ id الذي يتم تعديله
    setFormData({
      name: plan.name,
      price: plan.price,
      duration: plan.duration,
      description: plan.description,
    });
    // تمرير الشاشة للأسفل للوصول للفورم
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setFormData({ name: "", price: "", duration: 1, description: "" });
  };
const handleSavePlan = async () => {
    if (!formData.name || !formData.price || !formData.duration) {
       alert(t("errorFillFields"));
      return;
    }

    const ok = await sendSubscriptionPackageToBackend(formData, editId);
    if (!ok) return alert(t("errorSave"));

  alert(editId ? t("successUpdate") : t("successCreate"));
  handleCancelEdit();
    await loadPackages();
  };














const handleDeletePlan = async (planId) => {
  if (!window.confirm(t("confirmDelete"))) return;

    const ok = await deleteSubscriptionPackageOnBackend(planId);
    if (!ok) return alert(t("errorDelete"));

    await loadPackages();
  };




  

  return (
    <PageWrapper>
      {/* هيدر الصفحة */}


  <Box 
  sx={{ 
    display: "flex", 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    width: "100%" 
  }}
>
  <SectionTitle>{t("pageTitle")}</SectionTitle>

  <Chip
    label={t("activePlansChip", { count: packages.length })}

    variant="outlined"
    color="primary"
    sx={{ 
      fontWeight: "bold", 
      borderRadius: "8px",
      px: 1.5,
      py: 0.5,
      fontSize: "0.85rem",
      backgroundColor: alpha(theme.palette.primary.main, 0.05),
    }}
  />
</Box>






      {/* الحالة 1: عرض الباقات أو الواجهة الفارغة */}
      {packages.length === 0 ? (
        <EmptyStateCard>
          <IconContainer>
            <WorkOutlineIcon sx={{ fontSize: 50 }} />
          </IconContainer>
          <Typography variant="h5" fontWeight="800" gutterBottom>
          {t("emptyTitle")}
          </Typography>
          <Typography
            variant="body1"
            color="text.text3"
            sx={{ maxWidth: 400, mx: "auto" }}
          >
          {t("emptyDesc")}
          </Typography>
        </EmptyStateCard>
      ) : (


        
        <Grid container spacing={3}>
          {packages.map((plan) => {
            return (
            <Grid item xs={12} md={6} key={plan.id}>
               <PlanCard isEditing={editId === plan.id}>








  <Box
  sx={{
    display: "flex",
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    width: "100%"
  }}
>

                  <Stack direction="row" spacing={1}>
                    <IconButton
                      onClick={() => handleEditClick(plan)}
                      size="small"
                      sx={{
                        bgcolor: alpha(theme.palette.primary.main, 0.05),
                        color: theme.palette.primary.main,
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>


                    <IconButton
                      onClick={() => handleDeletePlan(plan.id)}
                      size="small"
                      sx={{
                        bgcolor: alpha(theme.palette.reject, 0.05),
                        color: theme.palette.reject,
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
              
              
                  </Stack>
</Box>







 {/* اسم الباقة */}
                <Typography variant="h5" fontWeight="bold" sx={{ mb: 1 ,color:theme.palette.text.text1}}>
                  {plan.name}
                </Typography>
 {/* السعر والمدة */}
              
                    <Stack direction="row" alignItems="baseline" spacing={0.5} sx={{ mb: 3 }}>

                  <PlanPrice>${plan.price}</PlanPrice>

                      <Typography variant="body2" sx={{color:theme.palette.text.text3}}  >
                    / {formatDuration(plan.duration)}
                  </Typography>
                </Stack>

{/* المدة الزمنية مع الأيقونة  */}


               <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>


                 <CalendarTodayIcon sx={{ fontSize: 16 ,  color: theme.palette.aprove}} />
                      <Typography variant="body2" fontWeight="700">
                      
                      
{formatDuration(plan.duration)} {t("durationSuffix")}
                      
                       </Typography>
   </Stack>
 
{/* الوصف */}
 <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6, fontSize: "0.875rem" }}>
                 {plan.description || t("defaultDescription")}
                  </Typography>


                </PlanCard>
              </Grid>
       );
          })}
        </Grid>
      )}

            
        
      

    


      {/*  واجهة إنشاء باقة جديدة (موجودة دائماً في الأسفل) */}

      <FormContainer isEditMode={!!editId}>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 4 }}>
          <Box
            sx={{
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              p: 1,
              borderRadius: "50%",
              display: "flex",
            }}
          >
            {editId ? (
              <EditIcon color="primary" />
            ) : (
              <AddCircleOutlineIcon color="primary" />
            )}
          </Box>

          <Typography variant="h6" fontWeight="800">
            
         {editId ? t("editTitle", { name: formData.name }) : t("createTitle")}
          </Typography>
        </Stack>

        {/* السطر الأول: الاسم، السعر، المدة */}

        <InputsRow>
          <Box sx={{ flex: 2}}>
            <LabelText>{t("labelPlanName")}</LabelText>
            <CustomInput
              fullWidth
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder={t("placeholderName")}
              //  sx={{width:"600px"}}
            />
          </Box>

          <Box sx={{ flex: 1 }}>
            <LabelText>{t("labelPrice")}</LabelText>
            <CustomInput
              fullWidth
              type="number"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              placeholder="0.00"
              inputProps={{ step: "0.01", min: "0" }}
              // sx={{width:"300px"}}
            />
          </Box>

          <Box sx={{ flex: 1 }}>
            <LabelText>{t("labelDuration")}</LabelText>

            <CustomInput
              fullWidth
              type="number"
              name="duration"
              value={formData.duration}
              onChange={handleInputChange}
              placeholder="e.g. 3"
              inputProps={{ step: "1", min: "1", max: "12" }}
              sx={{ width: "300px" }}
            />
          </Box>
        </InputsRow>

        {/* السطر الثاني: الوصف  */}
        <Box sx={{ flex: 1 }}>
          <LabelText>{t("labelDescription")}</LabelText>
          <CustomInput
            fullWidth
            multiline
            rows={4}
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder={t("placeholderDescription")}
            sx={{ width: "100%" }}
          />
        </Box>

        {/* السطر الثالث: الأزرار */}

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 3, mt:"24px" }}>
          {editId && <Button onClick={() => setEditId(null)}>{t("cancelBtn")}</Button>}
        
        
          <Button
            variant="contained"
            onClick={handleSavePlan}
            sx={{ px: 6, py: 1.5, borderRadius: 3 }}
          >
            {editId ?  t("updateBtn") : t("saveBtn")}
          </Button>
        </Box>
      </FormContainer>
    </PageWrapper>
  );
};

export default SubscriptionPlans;
