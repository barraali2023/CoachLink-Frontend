import React, { useState } from "react";
import { Box, Card, Typography, Button, styled, alpha, useTheme } from "@mui/material";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useTranslation } from "react-i18next";




const WeekTab = styled(Button, { shouldForwardProp: (prop) => prop !== "active" })(({ theme, active }) => ({
  borderRadius: "12px",
  padding: "8px 24px",
  textTransform: "none",
  fontWeight: "bold",
  backgroundColor: active ? theme.palette.primary.main : alpha(theme.palette.primary.main, 0.08),
  color: active ? "#fff" : theme.palette.text.text1,
  "&:hover": { backgroundColor: theme.palette.primary.main, color: "#fff" },
}));

const DayCard = styled(Card, { shouldForwardProp: (prop) => prop !== "status" })(({ theme, status }) => {
  let border = `1px solid ${theme.palette.divider}`;
  if (status === "COMPLETED") {
    border = `2px solid ${theme.palette.aprove}`; 
  }
  return {
    padding: theme.spacing(3),
    borderRadius: "20px",
    flex: "1 1 calc(33.333% - 24px)",
    minWidth: "260px",
    maxWidth:"500px",
    backgroundColor: theme.palette.background.paper,
    border: border,
    boxShadow: "none",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    minHeight: "180px",
    boxSizing: "border-box",
  };
});

const NutritionOverview = ({ program, playerData, savedProgress = {}, onSelectDay }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "nutrition" });
  const [selectedWeek, setSelectedWeek] = useState(1);
  const daysInWeek = program?.schedule?.[selectedWeek] || [];


  return (

    <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 3 }}>
  
  
      {/* تبويبات الأسابيع */}
      <Box sx={{ display: "flex", gap: 2, overflowX: "auto", pb: 1 }}>
    {Object.keys(program?.schedule || {}).map((week) => (
          <WeekTab
            key={week}
            active={selectedWeek === Number(week)}
            onClick={() => setSelectedWeek(Number(week))}
          >
            {t("week", { num: week })}
          </WeekTab>
        ))}
      </Box>

      {/* كروت الأيام السبعة */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, width: "100%" }}>
          {daysInWeek.map((day) => {



const dayProgress = savedProgress?.[selectedWeek]?.[day.id] || {};

          let totalItems = 0;
          let checkedItems = 0;

          day.meals?.forEach((meal) => {
            meal.items?.forEach((item) => {
              totalItems++;
                          if (dayProgress[item.uniqueId] || dayProgress[String(item.uniqueId)]) {
                checkedItems++;
              }

            });
          });

// حساب عدد الوجبات النشطة فقط التي تحتوي على أصناف طعام
          const activeMealsCount = day.meals?.filter((meal) => meal.items && meal.items.length > 0).length || 0;



          // تحديد الحالة الزمنية واللونية لليوم
          let dayStatus = "PLANNED"; // (الافتراضي)
          if (totalItems > 0) {
            if (checkedItems === totalItems) dayStatus = "COMPLETED"; // مكتمل بالكامل
            else if (checkedItems > 0) dayStatus = "PARTIAL"; // مكتمل جزئياً
          }




          return (
            <DayCard key={day.id} status={dayStatus}>
              {dayStatus === "COMPLETED" ? (
                /*  تصميم اليوم المكتمل بالكامل ( Checked All بدائرة خضراء وتوسيط   ) */
                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1, py: 1 }}>
                  <Box sx={{ bgcolor: alpha(theme.palette.aprove, 0.08), p: 1.5, borderRadius: "50%", display: "flex", mb: 1.5 }}>
                    <CheckCircleIcon sx={{ color: theme.palette.aprove, fontSize: 32 }} />
                  </Box>
                  <Typography variant="h6" fontWeight="bold" color="text.text1" sx={{ mb: 1 }}>
                    {day.title}
                  </Typography>
                  <Button
                    onClick={() => onSelectDay(day, selectedWeek)}
                    sx={{ color: theme.palette.aprove, fontWeight: "900", fontSize: "0.85rem", textTransform: "uppercase", p: 0, "&:hover": { bgcolor: "transparent", opacity: 0.8 } }}
                  >
                    {t("checkedAll")}
                  </Button>
                </Box>
              ) : (
                /*  التصميم الافتراضي أو الجزئي (الزر الأزرق أو الأصفر) */
                <>
                  <Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                      <Typography variant="h6" fontWeight="bold" color="text.text1">
                        {day.title}
                      </Typography>
                      <RestaurantMenuIcon sx={{ color: "primary.main" }} />
                    </Box>

                    <Typography variant="body2" color="text.text3" sx={{ mb: 3 }}>
                    {t("mealsPlanned", { count: activeMealsCount })}
                    </Typography>
                  </Box>

                  {dayStatus === "PARTIAL" ? (
                    /* زر الاستكمال الأصفر في حال تسجيل نصف الوجبات */
                    <Button
                      variant="contained"
                      fullWidth
                      onClick={() => onSelectDay(day, selectedWeek)}
                      sx={{ 
                        borderRadius: "12px", 
                        height: "42px", 
                        fontWeight: "bold", 
                        textTransform: "none",
                        bgcolor: theme.palette.pending, // اللون الأصفر من الباليت
                        color: "#ffffff",
                        "&:hover": { bgcolor: theme.palette.pending, opacity: 0.9 }
                      }}
                    >
                      {t("continueArrow")}
                    </Button>
                  ) : (
                    /* الزر الأزرق الافتراضي للوجبات غير المسجلة بعد */
                    <Button
                      variant="contained"
                      fullWidth
                      onClick={() => onSelectDay(day, selectedWeek)}
                      sx={{ borderRadius: "12px", height: "42px", fontWeight: "bold", textTransform: "none" }}
                    >
                      {t("logMeals")}
                    </Button>
                  )}
                </>
              )}
            </DayCard>
          );
        })}



      </Box>
    </Box>
  );
};

export default NutritionOverview;