/*{ content header
=======================================================================================

 1. left_box 
      1.1 الايقونة بحالة الشاشات الكبيرة
      1.2 ايقونة الهمبرغر بحالة شاشات الموبايل
      1.3 txt_coachlink
      1.4 القائمة بتظهر بحالة الشاشات الصغيرة لما منضغط على الهامبرغر

=======================================================================================

2. المسافة بين ال left box و button_ signin في حالة الشاشات الموبايل 

=======================================================================================

3. center_box

=======================================================================================
 
4.className="button_sigin "
 
=======================================================================================
 }*/

import React, { useContext } from "react";
import { useTranslation } from "react-i18next";

import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuIcon from "@mui/icons-material/Menu";
import Container from "@mui/material/Container";
import Chip from "@mui/material/Chip";
import LanguageIcon from "@mui/icons-material/Language";

import MenuItem from "@mui/material/MenuItem";

import { useNavigate, NavLink } from "react-router-dom";
import { Button } from "@mui/material";

import { LanguageContext } from "../../../Theme/ThemeContext";
import logoIcon from "../../../assets/images/logo-icon.jpg";

// نفس روابط التنقل القديمة، بس هلق رابط واحد بس ("Coach") ظاهر بالهيدر
// مطابقةً للتصميم المرجعي - الباقي محفوظ هون لقائمة الهامبرغر بالموبايل
// nameKey بدل نص ثابت - يترجم وقت العرض داخل المكوّن (t() متوفرة هناك بس)
const pages = [
  { nameKey: "headerPublic.navHome", path: "/" },
  { nameKey: "headerPublic.navCoach", path: "/CoachesList" },
  { nameKey: "headerPublic.navPackages", path: "/packages" },
  { nameKey: "headerPublic.navAboutUs", path: "/about-us" },
];

const Header = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { lang, toggleLanguage } = useContext(LanguageContext);

  const [anchorElNav, setAnchorElNav] = React.useState(null);
  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };
  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleNavigate = (path) => {
    navigate(path); // توجيه المستخدم للمسار
    handleCloseNavMenu(); // إغلاق القائمة (في حال كان الموبايل)
  };


  return (

    <AppBar
      position="static"
      color="transparent"
      elevation={0}
      sx={{
        backgroundColor: "background.paper",
        color: "text.text1",
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          {/* =======================================================================================
          1. left_box
          1.1 الايقونة بحالة الشاشات الكبيرة
          1.2 ايقونة الهمبرغر بحالة شاشات الموبايل
          1.3 txt_coachlink
          1.4 القائمة بتظهر بحالة الشاشات الصغيرة لما منضغط على الهامبرغر
          ======================================================================================= */}

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexGrow: { xs: 1, md: 0 },
            opacity:"1"
            }}
          >
            <Box // 1.1 لوغو الموقع الرسمي - أيقونة الشعار (مقصوصة بلا نص لأنو
              // النص الأصلي بالصورة ما كان بيقرأ بحجم صغير) + اسم الموقع
              // بخط الموقع نفسه جنبها حتى يضل واضح ومقروء
              className="icon"
              sx={{
                flexGrow: { xs: 1, md: 0 }, // في الموبايل يأخذ المساحة، في الكمبيوتر لا
                textDecoration: "none",
                color: "inherit",
                display: "flex",
                alignItems: "center",
                gap: 1.2,
              }}
              component="a"
              href="/"
            >
              <Box
                component="img"
                src={logoIcon}
                alt="CoachLink"
                sx={{
                  height: { xs: 32, md: 40 },
                  width: { xs: 32, md: 40 },
                  borderRadius: "8px",
                  display: "block",
                }}
              />
              <Typography
                noWrap
                sx={{
                  fontFamily: "monospace",
                  fontWeight: 700,
                  letterSpacing: { xs: ".05rem", md: ".15rem" },
                  fontSize: { xs: "1.1rem", md: "1.3rem" },
                  color: "text.text1",
                  display: { xs: "none", sm: "block" },
                }}
              >
                Coachlink
              </Typography>
            </Box>

            <Box
              className="  " // 1.2 ايقونة الهمبرغر بحالة شاشات الموبايل
              sx={{
                justifyContent: "flex-start",
                display: { xs: "1", md: "none" },
                alignItems: "center",
                mr: 1,
              }}
            >
              <IconButton
                className="border "
                size="large"
                aria-label="account of current user"
                aria-controls="menu-appbar"
                aria-haspopup="true"
                onClick={handleOpenNavMenu}
                color="inherit"
              >
                <MenuIcon />
              </IconButton>
            </Box>

            {/* 1.3 نص "Coachlink" المنفصل انشال - صورة اللوغو (1.1) صارت
                حاملة الاسم بنفسها فما عاد في داعي نكرره جنبها */}

            <Menu // 1.4 القائمة بتظهر بحالة الشاشات الصغيرة لما منضغط على الهامبرغر
              id="menu-appbar"
              anchorEl={anchorElNav}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "left",
              }}
              keepMounted
              transformOrigin={{
                vertical: "top",
                horizontal: "left",
              }}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              sx={{ display: { xs: "block", md: "none" } }}
            >
              {pages.map((page) => (
                <MenuItem
                  key={page.nameKey}
                  onClick={() => handleNavigate(page.path)}
                >
                  <Typography sx={{ textAlign: "center" }}>
                    {t(page.nameKey)}
                  </Typography>
                </MenuItem>
              ))}
            </Menu>
          </Box>

          {/* =======================================================================================
          2. المسافة بين ال left box و button_ signin في حالة الشاشات الموبايل
          ======================================================================================= */}
          <Box
            sx={{
              flex: 200,
              display: { xs: "flex", md: "none" },
              justifyContent: "center",
               opacity:"1"
            }}
          ></Box>

          {/* =======================================================================================
          3. center_box
          ======================================================================================= */}

          <Box
            sx={{
              flex: 1,
              display: { xs: "none", md: "flex" },
              justifyContent: "center",
            }}
          >
            <Button
              component={NavLink}
              to="/CoachesList"
              sx={{
                color: "text.text1",
                fontWeight: 600,
                textTransform: "none",
                fontSize: "1rem",
              }}
            >
              {t("headerPublic.navCoach")}
            </Button>
          </Box>

          {/* =======================================================================================

4. أدوات يمين الهيدر: لغة + Sign in + StartNow

======================================================================================= */}

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Chip
              icon={<LanguageIcon sx={{ fontSize: "16px !important" }} />}
              label={lang === "ar" ? "عربي" : "En"}
              variant="outlined"
              size="small"
              clickable
              onClick={toggleLanguage}
              sx={{ borderRadius: "8px", fontWeight: "bold", borderColor: "divider", color: "text.text1" }}
            />

            <Button
              sx={{ color: "text.text1", fontWeight: 600, textTransform: "none" }}
              onClick={() => handleNavigate("/sign-in")}
            >
              {t("common.signIn")}
            </Button>

            <Button
              variant="contained"
              disableElevation
              sx={{
                textTransform: "none",
                fontWeight: "bold",
                borderRadius: "10px",
                px: 3,
              }}
              onClick={() => handleNavigate("/sign-up")}
            >
              {t("common.startNow")}
            </Button>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Header;
