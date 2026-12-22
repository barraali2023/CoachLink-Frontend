import React, { useState, useEffect, useRef } from "react";
import { 
  Box, 
  Avatar, 
  Typography, 
  Button, 
  Stack, 
  styled, 
  alpha, 
  useTheme,
  Dialog,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
Select, FormControl,
  IconButton,
} from "@mui/material";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import { useTranslation } from "react-i18next";

const FormLabel = styled(Typography)(({ theme }) => ({
  fontSize: "0.75rem",
  fontWeight: 700,
  color: theme.palette.text.text3,
  textTransform: "uppercase",
  letterSpacing: "1px",
  marginBottom: theme.spacing(1),
  display: "block",
}));

const AvatarUploadContainer = styled(Box)({
  position: "relative",
  width: 100,
  height: 100,
  margin: "0 auto 16px auto",
});

const CameraIconButton = styled(IconButton)(({ theme }) => ({
  position: "absolute",
  bottom: 0,
  right: 0,
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary,
  padding: "6px",
  border: `3px solid ${theme.palette.background.paper}`,
  "&:hover": {
    backgroundColor: alpha(theme.palette.primary.main, 0.9),
  },
}));



const EditProfile = ({ open, onClose, coachData, onSave }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "editProfile" });
  const avatarInputRef = useRef(null);
  const [editSpecialty, setEditSpecialty] = useState("");
  const [editExperience, setEditExperience] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editAvatarPreview, setEditAvatarPreview] = useState(""); // base64 - معاينة بس
  const [editAvatarFile, setEditAvatarFile] = useState(null); // الملف الخام - يترفع فعلياً
  const [editSocial, setEditSocial] = useState({
    instagram: "",
    youtube: "",
    whatsapp: "",
    facebook: ""
  });

// مزامنة وتهيئة الحقول بمجرد فتح النافذة المنبثقة
  useEffect(() => {
      if (open) {
      // specialization حقل واحد بس (اختيار مفرد) بالباك اند - مش array
      setEditSpecialty(coachData?.specialization || "");
      setEditExperience(coachData?.experience_years || "");
      setEditBio(coachData?.bio || "");
      setEditAvatarPreview(coachData?.image_profile_url || "");
      setEditAvatarFile(null);
      setEditSocial({
        instagram: coachData?.instagram_url || "",
        youtube: coachData?.youtube_url || "",
        whatsapp: coachData?.whatsapp_url || "",
        facebook: coachData?.facebook_url || "",
      });
   }
   // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);



  const handleAvatarChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setEditAvatarFile(file); // الملف الخام - رح يترفع متل ما هو
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditAvatarPreview(reader.result); // base64 لمعاينة فورية بس
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    onSave({
      specialization: editSpecialty,
      experience: editExperience,
      bio: editBio,
      avatarFile: editAvatarFile,
      social: editSocial
    });
  };









 // مصفوفة مدمجة لتعريف حقول التواصل الاجتماعي واختصار تكرار الـ JSX
  const socialConfig = [
    { key: "instagram", placeholder: "instagram.com/username"},
    { key: "youtube", placeholder: "youtube.com/username"},
    { key: "whatsapp", placeholder: "whatsapp.com/username"},
    { key: "facebook", placeholder: "facebook.com/username"},
  ]











  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "24px",
          padding: theme.spacing(1),
          backgroundColor: theme.palette.background.paper,
        }
      }}
    >


      <DialogContent sx={{ p: 4 }}>
        {/* الصورة الشخصية العلوية */}
        <AvatarUploadContainer>
          <Avatar
            src={editAvatarPreview}
            sx={{ width: "100%", height: "100%", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
          />
          <input type="file" ref={avatarInputRef} hidden accept="image/*" onChange={handleAvatarChange} />
          <CameraIconButton onClick={() => avatarInputRef.current.click()}>
            <PhotoCameraIcon sx={{ fontSize: 18 }} />
          </CameraIconButton>
        </AvatarUploadContainer>

        <Typography variant="h5" align="center" fontWeight="bold" sx={{ color: "text.text1", mb: 0.5 }}>
          {t("title")}
        </Typography>
        <Typography variant="body2" align="center" sx={{ color: "text.text3", mb: 4 }}>
          {t("subtitle")}
        </Typography>

        <Stack spacing={3}>




        




















  {/* التخصص وسنوات الخبرة */}
          
<Box 
                      sx={{ 
                        display: "flex", 
                        flexDirection: { xs: "column", md: "row" }, 
                        gap: 3, 
                        width: "100%",
                        alignItems: "center"
                      }}>
          
        


  <Box sx={{ flex: 2, width: "100%", maxWidth:"70%" }}>
                <FormLabel>{t("specialty")}</FormLabel>
              <FormControl fullWidth size="small">
                <Select
                  displayEmpty
                  value={editSpecialty}
                  onChange={(e) => setEditSpecialty(e.target.value)}
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <Typography sx={{ color: "text.disabled", opacity: 0.6, fontSize: "0.85rem" }}>
                          {t("selectExpertise")}
                        </Typography>
                      );
                    }
                    return selected;
                  }}
                >
                  {/* القيم الثلاث الوحيدة المتاحة بالباك اند (CoachProfile.Specialization) */}
                  {["Bodybuilding", "PowerLifting", "Both"].map((spec) => (
                    <MenuItem key={spec} value={spec}>
                      {spec}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box     >


















            <Box sx={{ flex: 2, width: "100%" }}>
              <FormLabel>{t("experienceYrs")}</FormLabel>
              <TextField fullWidth size="small" type="number" value={editExperience} onChange={(e) => setEditExperience(e.target.value)} />
            </Box>
          </Box>








{/* (Professional Bio) مع العداد */}
<Box 
                      sx={{ 
                        display: "flex", 
                        flexDirection: { xs: "column", md: "row" }, 
                        gap: 3, 
                        width: "100%",
                        alignItems: "center"
                      }}>
          
          <Box sx={{ flex: 2, width: "100%" }}>
            <FormLabel>{t("professionalBio")}</FormLabel>
            <TextField
              fullWidth multiline rows={4} value={editBio}
              onChange={(e) => e.target.value.length <= 500 && setEditBio(e.target.value)}
              placeholder={t("bioPlaceholder")}
            />
            <Typography variant="caption" sx={{ display: "block", textAlign: "right", mt: 0.5, color: "text.text3" }}>
              {editBio.length}/500
            </Typography>
          </Box>
  </Box>



{/*  التواصل الاجتماعي*/}


        <Box sx={{ width: "100%" }}>
        
            <FormLabel sx={{ mb: 1 }}>{t("socialLinks")}</FormLabel>



            <Box 
              sx={{ 
                display: "flex", 
                flexDirection: "row", 
                flexWrap: "wrap", 
                gap: 2, 
                width: "100%" ,
                height:"20px"
              }}>
              {socialConfig.map((item) => (


                <Box key={item.key} 
                  sx={{ 
                      width:  "100%", 
                    boxSizing: "border-box" ,
                  
                  }}
>
                  <TextField 
                    fullWidth 
                    size="small" 
                    placeholder={item.placeholder}
                    value={editSocial[item.key] || ""}
                    onChange={(e) => setEditSocial({ ...editSocial, [item.key]: e.target.value })}
                
                  />
                </Box>
              ))}
            </Box>
          </Box>




        </Stack>








      </DialogContent>

      <DialogActions sx={{ p: 4, pt: 0, justifyContent: "flex-end", gap: 1.5 }}>
        <Button onClick={onClose} sx={{ color: "text.text3", textTransform: "none", fontWeight: "bold" }}>
          {t("cancel")}
        </Button>
        <Button
          variant="contained" disableElevation onClick={handleSave}
          sx={{ borderRadius: "10px", textTransform: "none", fontWeight: "bold", px: 4 }}
        >
          {t("saveChanges")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditProfile;

