import React, { useState } from "react";
import {
  Box,
  Card,
  Typography,
  Stack,
  Button,
  Checkbox,
  useTheme,
  
  alpha,
} from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import { sendMealCompletionToBackend } from "./api-NutiritionProgramPlayer";
import { useTranslation } from "react-i18next";

// شارة "يوم مقفول/غياب" - بنفس نمط ولون DayStatusBadge تبع التمارين
// (WorkoutsTab.jsx بملف profilePlayerShared) عشان يبقى نظام الألوان موحّد
// بكل التطبيق: أحمر (theme.palette.reject) لأي يوم فات بدون تنفيذ.
const DayClosedBadge = ({ theme }) => {
  const { t } = useTranslation("translation", { keyPrefix: "nutrition" });
  return (
    <Stack direction="row" spacing={0.6} alignItems="center" sx={{ bgcolor: alpha(theme.palette.reject, 0.12), px: 1.4, py: 0.6, borderRadius: "8px" }}>
      <CancelIcon sx={{ fontSize: 16, color: theme.palette.reject }} />
      <Typography variant="caption" fontWeight="bold" sx={{ color: theme.palette.reject }}>{t("dayClosedMissed")}</Typography>
    </Stack>
  );
};

const ActiveNutritionDay = ({ activeDay,
  savedDayProgress = {},
  isLocked = false,
  onBack,
  onMealSent
}) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "nutrition" });


 // حالة لتحديث الـ Checkboxes لحظياً بالواجهة
  const [localProgress, setLocalProgress] = useState({ ...savedDayProgress });

  // حالة محلية بس (مش محفوظة) لتتبع الوجبات يلي انبعتت للباك اند بهاي الجلسة
  const [sentMeals, setSentMeals] = useState({});



// تشييك صنف طعام هلق محلي بس بهاي الشاشة (مش محفوظ) - الباك اند ما عندو
// مفهوم "صنف متشيّك لحاله"، هو بس بيسجل "الوجبة كاملة انبعتت" (راجع
// handleSendMeal تحت) - التشييك هون بس تحضير قبل الإرسال.
 const handleToggleFood = (itemUniqueId) => {
    if (isLocked) return; // اليوم فات وانقفل - ما بينسمح تعديل التشييك (حماية إضافية، الـ Checkbox أصلاً معطّل)

    setLocalProgress((prev) => ({
      ...prev,
      [itemUniqueId]: !prev[itemUniqueId],
    }));
  };

  // بعد ما اللاعب يخلص تشييك كل أصناف وجبة معينة، هاد الزر بيبعتها فعلياً
  // للباك اند - POST /api/nutritions-log/meal/ (LogMealCompletionView).
  // الباك اند بده بس meal_id، وهو نفسو بيحسب السعرات/الماكروز من مجموع
  // أصناف الوجبة سيرفر-سايد، وبيرفض (403) لو اليوم مش "اليوم الحالي" بالخطة.
  const handleSendMeal = async (meal) => {
    if (isLocked) return; // حماية إضافية - الزر أصلاً معطّل لما اليوم مقفول
    const result = await sendMealCompletionToBackend({ meal_id: meal.id });
    if (!result.ok) {
      alert(result.message);
      return;
    }
    setSentMeals((prev) => ({ ...prev, [meal.id]: true }));
    if (onMealSent) {
      onMealSent();
    }
  };

  return (
    <Box sx={{ width: "100%", pb: 6 }}>
      {/* زر العودة */}
     <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIosIcon />}
          onClick={onBack}
          sx={{ color: "text.text1", fontWeight: "bold" }}
        >
          {t("backToOverview")}
        </Button>
        {isLocked && <DayClosedBadge theme={theme} />}
      </Stack>







 <Stack spacing={3}>
        {/* قائمة الوجبات الثلاث */}

         {activeDay?.meals
    ?.filter((meal) => meal.items && meal.items.length > 0)
    ?.map((meal) => {
      const mealTotalKcal = meal.items?.reduce(



            (acc, curr) => acc + (Number(curr.kcal) || 0),
            0
          );

      // الوجبة جاهزة للإرسال بس كل أصنافها متشيّكة
      const allItemsChecked = meal.items?.every((item) => Boolean(localProgress[String(item.uniqueId)]));
      const isSent = Boolean(sentMeals[meal.id]);

  return (
            <Card
              key={meal.id}
              sx={{
                p: 3,
                borderRadius: "20px",
                bgcolor: "background.paper",
                border: `1px solid ${theme.palette.divider}`,
                boxShadow: "none",
              }}
            >
              {/* ترويسة الوجبة */}
              <Box
  sx={{
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between", 
    alignItems: "center",
    width: "100%",
    pb: 2,
    borderBottom: `1px solid ${theme.palette.divider}`
  }}  >
                <Typography variant="h6" fontWeight="bold" color="text.text1">
                  {meal.name}:
                </Typography>
                <Typography variant="body1" fontWeight="bold" color="text.text3">
                  {mealTotalKcal} kcal
                </Typography>
              </Box>

              {/* أصناف الوجبة */}
              <Stack spacing={1} sx={{ mt: 1 }}>
                {meal.items?.map((item) => {
                  // القراءة المباشرة واللحظية من البيانات المسجلة
                const isChecked = Boolean(localProgress[String(item.uniqueId)]);

                  return (
                    <Box
                        key={item.uniqueId}
                        sx={{
                          display: "flex",
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                          width: "100%",
                          py: 1.5,
                          px: 1,
                          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                          "&:last-child": { borderBottom: "none" },
                        }}

                    >
                      <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 2 }}>
                        <Checkbox
                          checked={isChecked}
                          disabled={isLocked}
                          onChange={() => handleToggleFood(String(item.uniqueId))}  // حفظ وتحديث لحظي
                          icon={<CheckBoxOutlineBlankIcon sx={{ color: theme.palette.divider }} />}
                          checkedIcon={<CheckBoxIcon sx={{ color: theme.palette.primary.main }} />}
                        />
                        <Box>
                          <Typography
                            variant="body1"
                            fontWeight="bold"
                            sx={{
                              color: "text.text1",
                              textDecoration: isChecked ? "line-through" : "none",
                              opacity: isChecked ? 0.6 : 1,
                            }}
                          >
                            {item.name}
                          </Typography>
                          <Typography variant="caption" color="text.text3" display="block">
                            {item.size}
                          </Typography>
                        </Box>
                      </Box>

                      <Typography variant="body2" fontWeight="bold" color="text.text3">
                        {item.kcal} kcal
                      </Typography>
                    </Box>
                  );
                })}
              </Stack>

              {/* زر إرسال الوجبة للباك اند - بيصير فعّال بس كل الأصناف تنشيّك،
                  ومعطّل بشكل دائم لو اليوم فات وانقفل (isLocked) */}
              <Button
                fullWidth
                disabled={!allItemsChecked || isSent || isLocked}
                onClick={() => handleSendMeal(meal)}
                startIcon={isSent ? <CheckCircleIcon /> : isLocked ? <CancelIcon /> : <CloudUploadIcon />}
                sx={{
                  mt: 2,
                  borderRadius: "12px",
                  height: "42px",
                  fontWeight: "bold",
                  textTransform: "none",
                  bgcolor: isSent ? alpha(theme.palette.aprove, 0.12) : theme.palette.primary.main,
                  color: isSent ? theme.palette.aprove : "#fff",
                  "&:hover": {
                    bgcolor: isSent ? alpha(theme.palette.aprove, 0.12) : theme.palette.primary.main,
                    opacity: isSent ? 1 : 0.9,
                  },
                  "&.Mui-disabled": {
                    bgcolor: isLocked ? alpha(theme.palette.reject, 0.12) : alpha(theme.palette.divider, 0.4),
                    color: isLocked ? theme.palette.reject : theme.palette.text.text3,
                  },
                }}
              >
                {isSent ? t("mealSent") : isLocked ? t("missed") : t("sendMeal")}
              </Button>
            </Card>
          );
        })}
      </Stack>
    </Box>
  );
};







export default ActiveNutritionDay;