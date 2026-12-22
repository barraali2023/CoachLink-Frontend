import React from "react";
import { Box, Typography, CircularProgress, useTheme, styled, alpha } from "@mui/material";
import { useTranslation } from "react-i18next";

const GaugeContainer = styled(Box)({
  position: "relative",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
});

const CalorieGaugeCircle = ({ consumedKcal = 0, targetKcal = 2000, size = 150, thickness =3 }) => {
const theme = useTheme();
const { t } = useTranslation("translation", { keyPrefix: "calorieGauge" });

  // حساب النسبة المئوية للسعرات
  const calPercent = targetKcal > 0 ? Math.min(100, Math.round((consumedKcal / targetKcal) * 100)) : 0;

  return (
    <GaugeContainer sx={{ width: size, height: size }}>
      {/* الدائرة الرمادية الخلفية */}
      <CircularProgress
        variant="determinate"
        value={100}
        size={size}
        thickness={thickness}
        sx={{ 
          color: theme.palette.mode === "light" ? "#f1f3f5" : alpha(theme.palette.divider, 0.2), 
          position: "absolute" 
        }}
      />



      {/* الدائرة الملونة المضيئة لنسبة السعرات */}
   <CircularProgress
        variant="determinate"
        value={calPercent}
        size={size}
        thickness={thickness}
        sx={{
          color: theme.palette.primary.main,
          position: "absolute",
          [`& .MuiCircularProgress-circle`]: {
            strokeLinecap: "round", // جعل أطراف الشريط دائرية 
          },
        }}
      />


      {/* النص بالمنتصف */}
      <Box 
          sx={{ 
          textAlign: "center", 
          position: "absolute", 
          display: "flex", 
          flexDirection: "column", 
          alignItems: "center",
          justifyContent: "center"
        }}
      >

        <Typography   sx={{ 
            fontSize: "1.6rem", 
            fontWeight: "800", 
            color: "text.text1", 
            lineHeight: 1 
          }}
        >
          {t("consumedOf", { value: consumedKcal })}
        </Typography>





        <Typography 
         sx={{ 
            fontSize: "0.85rem", 
            fontWeight: "500", 
            color: "text.text3", 
            mt: "6px", 
            lineHeight: 1 
          }}
        >
        
        
        
        
          {t("targetKcal", { value: targetKcal })}
        </Typography>
      </Box>
    </GaugeContainer>
  );
};

export default CalorieGaugeCircle;