// 1  استدعاء Header
// 2 Box (Typography )
// 3 منطقة البحث والفلاتر
// 4 قائمة الكوتشات

// الاسم
//  التخصص

// {التقييم
//  الايقونات
//  قسم الخبرة واللاعبين - Stats Section
// زر الملف الشخصي

import React from "react";

import Header from "../../../../component/Header";
import { Typography, Box } from "@mui/material";

import {
  Card,
  Avatar,
  Stack,
  Rating,
  Button,
  TextField,
  styled,
  Grid,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import TuneIcon from "@mui/icons-material/Tune"; // أيقونة الفلتر
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown"; // سهم الترتيب
import { InputAdornment, MenuItem, Select, FormControl } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useMemo } from "react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { FacebookIcon, WhatsAppIcon, YouTubeIcon, InstagramIcon } from "../../../../component/Icon";
import { Divider } from "@mui/material";

import { fetchCoachesFromBackend, mapBackendCoachesToLegacyShape, sortCoachesList, normalizeSocialUrl } from "./api-Coacheslist";
const PageWrapper = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.default,
  minHeight: "100vh",
  width: "100%",
}));

const InnerContainer = styled(Box)(({ theme }) => ({
  maxWidth: "1800px",
  margin: "0 auto",
  backgroundColor: "transparent",
  minHeight: "100vh",
  padding: theme.spacing(4, 10),
  [theme.breakpoints.down("md")]: {
    padding: theme.spacing(2, 2),
  },
}));

const CoachStyledCard = styled(Card)(({ theme }) => ({
  padding: theme.spacing(3),
   width: "300px",
  backgroundColor: theme.palette.background.paper,
  borderRadius: "20px",
  transition: "transform 0.2s",
  border: "none",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",

  maxWidth: "none",
  boxShadow:
    theme.palette.mode === "light"
      ? "0px 10px 25px rgba(0,0,0,0.05)"
      : "0px 10px 25px rgba(0,0,0,0.3)",
  "&:hover": {
    transform: "translateY(-10px)",
    boxShadow: "0px 15px 35px rgba(0,0,0,0.1)",
    borderColor: theme.palette.primary.main,
  },
  // "&:hover": {
  //   transform: "translateY(-5px)",
  // },
}));

const SearchBar = styled(TextField)(({ theme }) => ({
  flex: 1,
  maxWidth: "500px",
  "& .MuiOutlinedInput-root": {
    borderRadius: "50px",
    backgroundColor: theme.palette.background.paper,
    paddingLeft: theme.spacing(1),
  },
}));

const Coacheslist = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  // States للبحث والترتيب
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("highest");










// 1. جلب قائمة الكوتشات الحقيقية من الباك اند (البحث سيرفر-سايد بالكامل)
  const [rawCoaches, setRawCoaches] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const loadCoaches = async () => {
      const apiCoaches = await fetchCoachesFromBackend(searchTerm);
      if (!cancelled) {
        setRawCoaches(mapBackendCoachesToLegacyShape(apiCoaches));
      }
    };

    loadCoaches();
    return () => {
      cancelled = true;
    };
  }, [searchTerm]);

 // 2. الترتيب (highest/newest) محلي بالفرونت - الباك اند ما بيدعم فرز إطلاقاً
  const coachesList = useMemo(() => {
    return sortCoachesList(rawCoaches, sortBy);
  }, [rawCoaches, sortBy]);






  
  return (
    <PageWrapper>
      {/* =======================================================================================
1 header call
======================================================================================= */}
      <Header />
      <InnerContainer>
        {/* =======================================================================================
2 Box (Typography )


======================================================================================= */}

        <Box sx={{ pt: 4, mb: 5, textAlign: "left", px: { xs: 2, md: 0 } }}>
          <Typography
            component="h1"
            variant="h2"
            fontWeight="800"
            gutterBottom
            sx={{ fontSize: "clamp(2rem, 5vw, 3rem)" }}
          >
            {t("coachesList.title")}
          </Typography>
          <Typography variant="h4">
            {t("coachesList.subtitle")}
          </Typography>
        </Box>

        {/* =======================================================================================
3 منطقة البحث والفلاتر 


======================================================================================= */}

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 2,
            alignItems: "center",
            justifyContent: "space-between",
            mb: 6,
            px: 2,
            // maxWidth: "1300px",
            //  width: "100%",   px: { xs: 4, md: 8 },
            //   mt: 5,
            //  mb: 4
          }}
        >
          {/* شريط البحث البيضاوي - Search Bar */}
          <SearchBar
            placeholder={t("coachesList.searchPlaceholder")}
            size="small"
            // variant="outlined"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="disabled" />
                </InputAdornment>
              ),
            }}
          />
          {/* أزرار الفلتر والترتيب */}
          <Stack direction="row" spacing={2}>
            {/* زر الفلتر - Filter Button */}
            <Button
              variant="outlined"
              startIcon={<TuneIcon />}
              sx={{
                borderRadius: "10px",
                textTransform: "none",
                fontStyle: "italic",
              }}
            >
              {t("coachesList.filter")}
            </Button>

            {/* قائمة الترتيب - Sort Select */}
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                IconComponent={KeyboardArrowDownIcon}
                sx={{ borderRadius: "10px", fontStyle: "italic" }}
              >
                <MenuItem value="highest">
                  {t("coachesList.sortByLabel")} : <b>{t("coachesList.sortHighest")}</b>
                </MenuItem>
                <MenuItem value="newest">
                  {t("coachesList.sortByLabel")} : <b>{t("coachesList.sortNewest")}</b>
                </MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Box>

        {/* =======================================================================================
4 قائمة الكوتشات   card ( Avatar + box (Typography+Typography) + Stack(Rating + Typography) + Stack(Chip + Chip) + Typography + Button)

======================================================================================= */}

        <Grid container spacing={4} sx={{ pb: 10 }}>
          {coachesList.length > 0 ? (
            coachesList.map((coach) => (
              <Grid
                item
                xs={12}
                sm={6}
                md={4}
                lg={3}
                key={coach.id}
                sx={{ display: "flex" }}
              >
                <CoachStyledCard>
                  {/* الصورة  */}
                  <Avatar
                    alt={coach.full_name}
                    src={coach.image}
                    sx={{ width: 100, height: 100, mb: 2 }}
                  />
                  {/* الاسم */}
                  <Typography variant="h6" fontWeight="bold">
                    {t("common.coachName", { name: coach.full_name })}
                  </Typography>

                  {/* التخصص */}
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                      {coach.specialization || t("common.generalTrainer")}
                  </Typography>
                  {/* التقييم */}
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{ mb: 2 }}
                  >
                    <Rating
                  value={coach.rating || 0}
                      precision={0.1}
                      readOnly
                      size="small"
                    
                    />
                    <Typography variant="caption" fontWeight="bold">
                      {coach.rating  || 0}{" "}
                      <span style={{ color: "divider" }}>
                        ({coach.Reviews  || 0 } {t("coachesList.reviews")})
                      </span>
                    </Typography>
                  </Stack>
                  {/* الايقونات - كل أيقونة بتظهر وبتنفتح بس إذا الكوتش
                      عبّى الرابط المقابل إلها من صفحة تعديل بروفايله */}

                  <Stack direction="row" spacing={1.5} sx={{ mb: 3 }}>
                    {normalizeSocialUrl(coach.youtubeUrl) && (
                      <a
                        href={normalizeSocialUrl(coach.youtubeUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ display: "flex" }}
                      >
                        <YouTubeIcon sx={{ fontSize: 30 }} />
                      </a>
                    )}
                    {normalizeSocialUrl(coach.facebookUrl) && (
                      <a
                        href={normalizeSocialUrl(coach.facebookUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ display: "flex" }}
                      >
                        <FacebookIcon sx={{ fontSize: 30 }} />
                      </a>
                    )}
                    {normalizeSocialUrl(coach.whatsappUrl) && (
                      <a
                        href={normalizeSocialUrl(coach.whatsappUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ display: "flex" }}
                      >
                        <WhatsAppIcon sx={{ fontSize: 30 }} />
                      </a>
                    )}
                    {normalizeSocialUrl(coach.instagramUrl) && (
                      <a
                        href={normalizeSocialUrl(coach.instagramUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ display: "flex" }}
                      >
                        <InstagramIcon sx={{ fontSize: 30 }} />
                      </a>
                    )}
                  </Stack>

                  <Divider sx={{ width: "100%", mb: 2, opacity: 0.6 }} />

                  {/* قسم الخبرة واللاعبين - Stats Section */}

                  <Box
                    sx={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 4,
                    }}
                  >
                    <Box sx={{ textAlign: "left" }}>
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          fontWeight: "800",
                          display: "block",
                          fontSize: "0.65rem",
                          letterSpacing: "0.5px",
                        }}
                      >
                        {t("coachesList.experience")}
                      </Typography>
                      <Typography
                        variant="body2"
                        fontWeight="800"
                        sx={{ color: "text.text2" }}
                      >
                        {coach.experience  || 0} {t("coachesList.years")}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: "right" }}>
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          fontWeight: "800",
                          display: "block",
                          fontSize: "0.65rem",
                          letterSpacing: "0.5px",
                        }}
                      >
                        {t("coachesList.clients")}
                      </Typography>
                      <Typography
                        variant="body2"
                        fontWeight="800"
                        sx={{ color: "text.text2" }}
                      >
                        {coach.activeplayer || 0 } {t("coachesList.active")}
                      </Typography>
                    </Box>
                  </Box>

                  {/* زر الملف الشخصي */}

                  <Button
                    fullWidth
                    variant="contained"
                    onClick={() => navigate(`/coach-profile`, { state: { coachId: coach.id } })}
                    sx={{
                      borderRadius: "12px",
                      textTransform: "none",
                      py: 1.2,
                    }}
                  >
                    {t("coachesList.viewProfile")}
                  </Button>
                </CoachStyledCard>
              </Grid>
            ))
          ) : (
            <Box sx={{ width: "100%", textAlign: "center", py: 10 }}>
              <Typography color="text.secondary">
                {t("coachesList.noResults")}
              </Typography>
            </Box>
          )}
        </Grid>
      </InnerContainer>
    </PageWrapper>
  );
};

export default Coacheslist;
