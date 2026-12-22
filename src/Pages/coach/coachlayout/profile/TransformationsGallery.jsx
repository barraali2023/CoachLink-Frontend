import React, { useState,  useEffect } from "react";
import {
  Box,
  Card,
  Typography,
  Dialog,
  DialogContent,
  DialogTitle,
   useTheme,
  Button,
  IconButton,
  Stack,
  TextField,
  styled,
  alpha
} from "@mui/material";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CancelIcon from "@mui/icons-material/Cancel";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  fetchTransformationsFromBackend,
  mapBackendTransformationsToLegacyShape,
  sendNewTransformationToBackend,
  deleteTransformationOnBackend,
} from "./api-ProfileCoachprivate";
import { useTranslation } from "react-i18next";

const RootCard = styled(Card)(({ theme }) => ({
  borderRadius: "24px",
  padding: theme.spacing(5),
  backgroundColor: theme.palette.background.paper,
  maxWidth: "none !important",
  margin: "0 !important",
  width: "100%",
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: theme.palette.boxShadow.MuiCard,
}));



const UploadSection = styled(Card)(({ theme }) => ({
  borderRadius: "20px",
  padding: theme.spacing(4),
  border: `1px dashed ${theme.palette.divider}`,
  boxShadow: "none",
  backgroundColor: alpha(theme.palette.divider, 0.01),
  marginBottom: theme.spacing(4),
}));


const DropZoneContainer = styled(Box)(({ theme }) => ({
  border: `2px dashed ${theme.palette.divider}`,
  borderRadius: "16px",
  padding: theme.spacing(3, 2),
  textAlign: "center",
  cursor: "pointer",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: theme.palette.background.paper,
  transition: "all 0.2s ease-in-out",
height: "240px",
width: "100%",   
  position: "relative",
  overflow: "hidden",
  "&:hover": {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.02),
  },


 "& img": {
    width: "140px",       
    height: "140px",      
    objectFit: "cover",    
    borderRadius: "12px",  
    boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.08)",
  }

}));





const TransformationItemCard = styled(Card)(({ theme }) => ({
  position: "relative",
  borderRadius: "16px",

  height: "360px", 
  width: "100%",    
  overflow: "hidden",
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: "0px 10px 20px rgba(0, 0, 0, 0.05)",
  transition: "transform 0.2s ease, box-shadow 0.2s ease",
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow: "0px 14px 28px rgba(0, 0, 0, 0.08)",
    "& .delete-btn-overlay": {
      opacity: 1,
    }
  },
}));





const SplitImageContainer = styled(Box)({
  display: "flex",
  position: "relative",
  width: "100%",
height: "240px", 
});

const SplitHalf = styled(Box)({
  width: "50%",
  height: "100%",
  position: "relative",
  overflow: "hidden",
});

const ImageLabel = styled(Box, {
  shouldForwardProp: (prop) => prop !== "isAfter",
})(({ isAfter ,theme}) => ({
  position: "absolute",
  bottom: "12px",
  left: "12px",
  backgroundColor: isAfter ? theme.palette.aprove : theme.palette.divider,
   color: theme.palette.text.text1, 
  padding: "3px 10px",
  borderRadius: "4px",
  fontSize: "0.68rem",
  fontWeight: "bold",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  zIndex: 2,
}));

const DeleteBtnOverlay = styled(IconButton)(({ theme }) => ({
  position: "absolute",
  top: "12px",
  right: "12px",
  backgroundColor:  theme.palette.delete.bgColor,
  color:  theme.palette.delete.Color,
  zIndex: 5,
  opacity: 0,
  transition: "opacity 0.2s ease-in-out",
  padding: "6px",
  "&:hover": {
    backgroundColor: theme.palette.delete.hover,
  },
}));

const CardContentWrapper = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2.5, 2),
}));



const TransformationsGallery = () => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "transformationsGallery" });

  const [beforeImage, setBeforeImage] = useState(null); // base64 - معاينة بس
  const [afterImage, setAfterImage] = useState(null); // base64 - معاينة بس
  const [beforeFile, setBeforeFile] = useState(null); // الملف الخام - يترفع فعلياً
  const [afterFile, setAfterFile] = useState(null); // الملف الخام - يترفع فعلياً
  const [duration, setDuration] = useState("");
  const [transformationsList, setTransformationsList] = useState([]);

const [openPreview, setOpenPreview] = useState(false);
  const [currentImage, setCurrentImage] = useState("");










  // جلب التحوّلات الحقيقية من الباك اند
  const loadTransformations = async () => {
    const apiTransformations = await fetchTransformationsFromBackend();
    setTransformationsList([...mapBackendTransformationsToLegacyShape(apiTransformations)].reverse());
  };

  useEffect(() => {
    loadTransformations();
  }, []);


const handleFile = (e, setPreview, setFile) => {
    const file = e.target.files[0];
    if (file) {
      setFile(file); // الملف الخام - رح يترفع متل ما هو
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result); // base64 لمعاينة فورية بس
      reader.readAsDataURL(file);
    }
  };


  const handleSave = async () => {
    if (!beforeFile || !afterFile || !duration) return;

    const ok = await sendNewTransformationToBackend(beforeFile, afterFile, duration);
    if (!ok) return alert(t("saveFailed"));

    setBeforeImage(null);
    setAfterImage(null);
    setBeforeFile(null);
    setAfterFile(null);
    setDuration("");

    await loadTransformations();
  };













  return (
    <RootCard elevation={0}>
      {/*1 منطقة الرفع */}
    


        
        <Typography
          variant="h6"
          fontWeight="800"
          sx={{ mb: 3, color: "text.text1" }}
        >
          {t("uploadTitle")}
        </Typography>





{/* 1. قسم الرفع  */}
 <UploadSection>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3, width: "100%" }}>
          

        
    
        
             {/* السطر الأول: الحقول الثلاثة  */}
      <Box 
            sx={{ 
              display: "flex", 
              flexDirection: { xs: "column", md: "row" }, 
              gap: 3, 
              width: "100%",
              alignItems: "center"
            }}
          >




    {/* رفع صورة befor */}
          <Box sx={{ flex: 2, width: "100%" }}>
            <DropZoneContainer component="label" >
              <input type="file" hidden accept="image/*" onChange={(e) => handleFile(e, setBeforeImage, setBeforeFile)} />
              {beforeImage ? (
                <Box component="img" src={beforeImage} sx={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '14px' }} />
              ) : (
                <Stack spacing={1} alignItems="center">
                  <CloudUploadIcon sx={{ width: '25%', fontSize: 32, color: "text.text3" }} />
                  <Typography variant="body2" fontWeight="bold">{t("beforeImage")}</Typography>
                </Stack>
              )}  </DropZoneContainer>
          </Box>
          





{/* رفع صورة After */}
          <Box sx={{ flex: 2 , width: "100%" }}>
            <DropZoneContainer component="label">
              <input   type="file" hidden accept="image/*" onChange={(e) => handleFile(e, setAfterImage, setAfterFile)} />
              {afterImage ? (
                <Box component="img" src={afterImage} sx={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '14px' }} />
              ) : (
                <Stack spacing={1} alignItems="center">
                  <CloudUploadIcon sx={{ width: '25%', fontSize: 32, color: "text.text3" }} />
                  <Typography variant="body2" fontWeight="bold">{t("afterImage")}</Typography>
                </Stack>
              )}
            </DropZoneContainer>
          </Box>






{/* حقل إدخال المدة */}
          <Box sx={{ flex: 1, width: "100%" }}>
            <TextField 
              fullWidth 
              label={t("durationLabel")}
              value={duration} 
              onChange={(e) => setDuration(e.target.value)} 
            />
          </Box>

</Box>




    <Box sx={{ display: "flex", justifyContent: "flex-end", width: "100%" }}>

            <Button disabled={!beforeImage || !afterImage || !duration} variant="contained" fullWidth size="large" onClick={handleSave} sx={{ height: "56px", borderRadius: "12px", textTransform: "none", fontWeight: "bold" }}>
              {t("saveTransformation")}
            </Button>
       </Box>
       </Box>

      
      </UploadSection>




































 {/*2 القائمة */}
     <Box sx={{ mt: 5, width: "100%" }}>
       <Typography variant="h6" fontWeight="bold" sx={{ mb: 3, color: "text.text1" }}>
          {t("uploadedTransformations")}
        </Typography>



         {transformationsList.length === 0 ? (
    <Typography sx={{ px: 3, py: 4, color: "text.text3", fontStyle: "italic", textAlign: "center" }}>
      {t("noTransformations")}
    </Typography>
  ) : (
        
        <Box 
            sx={{ 
              display: "flex", 

              flexDirection: "row", 
              flexWrap: "wrap", 
              gap: 3, 
              
              boxSizing: "border-box"

            }}>
          {transformationsList.map((item) => (
            <Box 
                key={item.id} 
                sx={{ 
                 
                  boxSizing: "border-box",
                  // display: "flex",
                  // flex: 1,
                    // minWidth:"20%",
                    width:"30%",
                  
                }}>

                
              <TransformationItemCard>
                



<DeleteBtnOverlay 
                  className="delete-btn-overlay"
                    onClick={async () => {
    const ok = await deleteTransformationOnBackend(item.id);
    if (!ok) return alert(t("deleteFailed"));
    await loadTransformations();
  }}
                  size="small"
                >
                  <DeleteIcon sx={{ fontSize: 18 }} />
                </DeleteBtnOverlay>




                {/* مقارنة الصورتين جنباً إلى جنب بنسبة 50 */}
                <SplitImageContainer onClick={() => { setCurrentImage(item.before); setOpenPreview(true); }} sx={{ cursor: "pointer" }}>
                  <SplitHalf>
                     <Box component="img" src={item.before} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  
                    <ImageLabel>{t("before")}</ImageLabel>
                  </SplitHalf>


                  <SplitHalf sx={{ borderLeft: `1px solid ${theme.palette.background.paper}` }}>
                    <Box component="img" src={item.after} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <ImageLabel isAfter>{t("after")}</ImageLabel>
                  </SplitHalf>
                </SplitImageContainer>




                {/* وصف وتحليلات التحول للبطاقة الفردية في الأسفل */}
                <CardContentWrapper>
                 <Typography variant="body1" fontWeight="bold" sx={{ color: theme.palette.text.text1, mb: 0.5 }}>
                      {item.duration ? `${item.duration} ${t("transformation")}` : t("transformation")}
                    </Typography>

                     <Typography variant="caption" sx={{ color: theme.palette.aprove, display: "block" }}>
                      {t("clientVerifiedProgress")}
                    </Typography>
                
                </CardContentWrapper>




              </TransformationItemCard>
        </Box>
      ))}
    </Box>
  )}
      </Box>










  {/* 3. قسم المعاينة (Dialog) */}



 <Dialog open={openPreview} onClose={() => setOpenPreview(false)} maxWidth="md" fullWidth>
        <DialogTitle  sx={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} >{t("previewTitle")} <IconButton onClick={() => setOpenPreview(false)} sx={{float:'right'}}><CancelIcon/></IconButton></DialogTitle>
        <DialogContent sx={{ textAlign: 'center', pb: 4  }}>

         {currentImage && (
            <Box sx={{ p: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', flexGrow: 1 }}>
              <img 
                src={currentImage} 
                alt="Client Transformation" 
                style={{ 
                  maxWidth: '100%', 
                  maxHeight: '650px', 
                  borderRadius: '12px', 
                  boxShadow: '0 8px 30px rgba(0,0,0,0.2)' 
                }} 
              />
            </Box>
          )}
        </DialogContent>
      </Dialog>


















    </RootCard>
  );
};




export default TransformationsGallery;
