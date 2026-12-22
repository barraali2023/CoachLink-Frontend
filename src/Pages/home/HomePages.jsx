/* {content HomePage 


// 1 header call
// 2 Typography+ Typography
// 3 Typography COACHLINK





}*/

import React, { useState } from "react";

import HeaderPublic from "./compoentHeader/HeaderPublic";
import { Box, Typography, TextField, Button, useTheme, alpha } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import backgroundHome from "../../assets/images/backgroundHome.jpg";

const HomePage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [email, setEmail] = useState("");

  const handleStartNow = () => {
    navigate("/sign-up", { state: { prefillEmail: email } });
  };

  // نفس لون background.default الحقيقي تبع الثيم - هيك التدرّج فوق صورة
  // الـ hero بينمزج بسلاسة بلون خلفية باقي الصفحة (بدل تدرّج ثابت أبيض/أزرق
  // ما كان بيتغيّر أبداً بين اللايت والدارك مود)
  const heroOverlay = isDark
    ? `linear-gradient(180deg, ${alpha(theme.palette.background.default, 0.25)} 0%, ${alpha(theme.palette.background.default, 0.85)} 55%, ${alpha(theme.palette.background.default, 0.97)} 100%)`
    : `linear-gradient(180deg, rgba(255,255,255,0.15) 0%, rgba(225,232,247,0.75) 55%, rgba(210,220,245,0.95) 100%)`;

  return (
<Box 
  sx={{ 
    bgcolor: 'background.default', // لون الخلفية التي ستظهر على الجوانب (مثل صورتك الأولى)
    minHeight: "100vh",
    width: "100%" 
  }}
>


    <Box
      sx={{
        
        maxWidth: "100%",
        margin: "0 auto",
         borderLeft: "1px solid rgba(255, 255, 255, 0.1)", 
        borderRight: "1px solid rgba(255, 255, 255, 0.1)",

        
      width: "100%",
        minHeight: "100vh",
        backgroundImage: `${heroOverlay}, url(${backgroundHome})`,
        backgroundSize: "cover",

        backgroundPosition: "top  center",
        position: "relative",
        display: "flex",
        flexDirection: "column",

      }}
    >
{/* =======================================================================================
1 header call
======================================================================================= */}
      <HeaderPublic />







{/* =======================================================================================
2 Typography+ Box(Typography)
======================================================================================= */}


      <Box
        className=""
        sx={{

          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          px: { xs: 4, md: 8 },
          maxWidth: "1300px",
          mt:"200px",
          mb:"50px"
        }}
      >
        <Typography
          variant="h1"
          sx={{ color: isDark ? "text.text1" : "#181818", fontWeight: 800 }}
        >
          {t("home.heroTitle")}
        </Typography>

        <Box
          sx={{
            borderLeft: isDark ? "3px solid rgba(248,250,252,0.4)" : "3px solid rgba(24,24,24,0.4)",
            pl: 2,
            mt: 3,
          }}
        >
          <Typography
          variant="h3"
          sx={{ color: isDark ? "text.text3" : "#3a3a3a" }}
          >
            {t("home.heroSubtitle")}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            gap: 2,
            mt: 5,
            width: "100%",
            maxWidth: "520px",
            flexWrap: "wrap",
          }}
        >
          <TextField
            placeholder={t("home.emailPlaceholder")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            variant="outlined"
            sx={{
              flex: 1,
              minWidth: "240px",
              bgcolor: isDark ? alpha("#ffffff", 0.06) : "rgba(255,255,255,0.55)",
              borderRadius: "10px",
              "& .MuiOutlinedInput-root": { borderRadius: "10px" },
              "& .MuiOutlinedInput-input": { color: isDark ? theme.palette.text.text1 : "#181818" },
            }}
          />
          <Button
            variant="contained"
            onClick={handleStartNow}
            sx={{
              bgcolor: isDark ? "primary.main" : "#ffffff",
              color: isDark ? "text.text5" : "#181818",
              fontWeight: "bold",
              borderRadius: "10px",
              px: 4,
              "&:hover": { bgcolor: isDark ? "button.hover" : "#f0f0f0" },
            }}
          >
            {t("common.startNow")}
          </Button>
        </Box>
      </Box>





    


    </Box>
</Box>
    
  );
};

export default HomePage;
