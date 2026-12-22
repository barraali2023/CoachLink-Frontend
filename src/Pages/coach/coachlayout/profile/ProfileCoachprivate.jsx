


import React, { useState,  useEffect } from "react";
import { 
  Box, 
  Card, 
  Avatar, 
  Typography, 
  Button, 
  Chip, 
  Stack, 
  styled, 

  useTheme 
} from "@mui/material";

import { useOutletContext } from "react-router-dom";

import VerifiedIcon from "@mui/icons-material/Verified";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";

import AccountDetails from "./AccountDetails";
import TransformationsGallery from "./TransformationsGallery";
import UploadCerf from "../../certificate/UploadCerf";
import { useNavigate } from "react-router-dom";

import EditProfile from "./EditProfile"; 


import { fetchCoachProfileFromBackend, updateCoachProfileOnBackend } from "./api-ProfileCoachprivate";
import { useTranslation } from "react-i18next";





const ProfileWrapper = styled(Box)(({ theme }) => ({
 width: "100%",           
  maxWidth: "100%",        

 margin: 0,              
  padding: theme.spacing(4), 
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(4),
  boxSizing: "border-box",  
}));

const HeaderCard = styled(Card)(({ theme }) => ({
  borderRadius: "20px",
  padding: theme.spacing(3.5),
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  backgroundColor: theme.palette.background.paper,
  boxShadow: theme.palette.boxShadow?.MuiCard ,
  border: `1px solid ${theme.palette.divider}`,
  flexWrap: "wrap",
  gap: theme.spacing(2),
  width: "100%",
  maxWidth: "100%",
}));

const TabButton = styled(Button, {
  shouldForwardProp: (prop) => prop !== "active",
})(({ theme, active }) => ({
  textTransform: "none",
  fontWeight: 700,
  fontSize: "0.95rem",
  paddingBottom: theme.spacing(1.5),
  paddingTop: theme.spacing(1.5),
  borderRadius: 0,
  borderBottom: active ? `3px solid ${theme.palette.primary.main}` : "3px solid transparent",
  color: active ? theme.palette.text.text2 : theme.palette.text.text3,
  "&:hover": {
    backgroundColor: "transparent",
    color: theme.palette.primary.main,
  },
}));

const TabsContainer = styled(Box)(({ theme }) => ({
  borderBottom: `1px solid ${theme.palette.divider}`,
  display: "flex",
  gap: theme.spacing(4),
}));

const ProfileCoachprivate = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { t } = useTranslation("translation", { keyPrefix: "profileCoachprivate" });

  const { userData, coachStatus, isSurveyDone } = useOutletContext();
const [activeTab, setActiveTab] = useState("account");
 const [openEditProfile, setOpenEditProfile] = useState(false);

// الحالة الحقيقية (من الباك اند عبر CoachLayout) لتحديد هل نقدر نجيب
// بروفايل الكوتش المهني أصلاً (CoachProfileView محمية بـ IsVerifiedCoach)
const isApproved = coachStatus === "aprove" && isSurveyDone;

// بروفايل الكوتش المهني الحقيقي
const [coachProfile, setCoachProfile] = useState(null);





const loadCoachProfile = async () => {
  const profile = await fetchCoachProfileFromBackend();
  setCoachProfile(profile);
};

useEffect(() => {
  if (isApproved) {
    loadCoachProfile();
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [isApproved])










   // دالة الحفظ المزدوج الممررة للـ Dialog


const handleSaveProfileEdit = async (updatedData) => {
    const ok = await updateCoachProfileOnBackend(updatedData);
    if (!ok) return;
    setOpenEditProfile(false);
    await loadCoachProfile();
  };
























  

 if (!isApproved) {
    return (
      <ProfileWrapper>
        <Box>
          <Typography variant="h1" sx={{ color: "text.text1", mb: 1, fontSize: "2.2rem !important" }}>
            {t("certTitle")}
          </Typography>
          <Typography variant="body1" sx={{ color: "text.text3", mb: 4 }}>
            {t("certSubtitle")}
          </Typography>
        </Box>
        <UploadCerf />
      </ProfileWrapper>
    );
  }

  // لسا عم نستنى جواب الباك اند - ما منعرض التبويبات قبل ما توصل بيانات حقيقية
  if (!coachProfile) return null;

// قراءة مباشرة من بروفايل الكوتش الحقيقي
  const displayName = coachProfile.full_name || userData?.full_name || t("coachNameFallback");
  const displayEmail = coachProfile.email || userData?.email || t("coachEmailFallback");
  const displayImage = coachProfile.image_profile_url || "";



  // / 2. إذا كان المدرب موثقاً ومقبولاً، نعرض واجهة الحساب المتكاملة والتبويبات
  return (
    <ProfileWrapper>
      <HeaderCard elevation={0}>
        <Stack direction="row" spacing={3} alignItems="center">
          <Box sx={{ position: "relative" }}>
            <Avatar
              src={displayImage}
              alt={displayName}
              sx={{ 
                width: 100, 
                height: 100, 
              
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                backgroundColor: theme.palette.primary.main
              }}
            >
              {displayName.charAt(0).toUpperCase()}
            </Avatar>
            <Box
              sx={{
                position: "absolute",
                bottom: 4,
                right: 4,
                width: 18,
                height: 18,
                borderRadius: "50%",
                backgroundColor: theme.palette.aprove,
                border: `3px solid ${theme.palette.background.paper}`,
              }}
            />
          </Box>

          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 0.5 }}>
              <Typography variant="h5" fontWeight="bold" sx={{ color: "text.text1" }}>
                 {displayName}
              </Typography>
              <Chip
                icon={<VerifiedIcon style={{ fontSize: "16px", color: theme.palette.aprove}} />}
                label={t("verified")}
                size="small"
                variant="contained"
                sx={{
                  color: theme.palette.aprove,
                  fontWeight: 700,
                  height: "24px",
                }}
              />
            </Stack>
            <Typography variant="body2" sx={{ color: "text.text3" }}>
            {displayEmail}
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            sx={{
              borderRadius: "10px",
              textTransform: "none",
              fontWeight: "bold",
              
            }}
            onClick={() => {
            
setOpenEditProfile(true)


            }}
          >
            {t("editProfile")}
          </Button>


          <Button
            variant="contained"
            startIcon={<AddIcon />}
            disableElevation
            sx={{
              borderRadius: "10px",
              textTransform: "none",
              fontWeight: "bold",
            }}
              onClick={() => {
              navigate("/coachlayout/subscription-plans")
            }}
          >
            {t("createSubscriptionPlan")}
          </Button>
        </Stack>
      </HeaderCard>

      <TabsContainer>
        <TabButton active={activeTab === "account" ? 1 : 0} onClick={() => setActiveTab("account")}>
          {t("tabAccountDetails")}
        </TabButton>
        <TabButton active={activeTab === "gallery" ? 1 : 0} onClick={() => setActiveTab("gallery")}>
          {t("tabTransformationsGallery")}
        </TabButton>
      </TabsContainer>

      <Box>
        {activeTab === "account" ? (
          <AccountDetails coachData={coachProfile} />
        ) :
         (
          <TransformationsGallery />
        )}
      </Box>
  <EditProfile
        open={openEditProfile}
        onClose={() => setOpenEditProfile(false)}
        coachData={coachProfile}
        onSave={handleSaveProfileEdit}
      />


    </ProfileWrapper>
  );
};

export default ProfileCoachprivate;
