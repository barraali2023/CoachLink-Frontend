import { apiOrigin } from "./../../../utils/origins";

import React, { useRef, useState, useEffect } from "react";
import {
  Button,
  Box,
  Card,
  Typography,
  Stack,
  styled,
  alpha,
  useTheme,
  IconButton,
  Link,Dialog, DialogContent, DialogTitle
} from "@mui/material";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import CancelIcon from '@mui/icons-material/Cancel';
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import LoopIcon from "@mui/icons-material/Loop";

import { useOutletContext, useNavigate } from "react-router-dom";
import axios from "axios";
import { authHeader } from "../../../utils/auth";
import { useTranslation } from "react-i18next";

const BACKEND_URL = apiOrigin;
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

const DropZoneContainer = styled(Box, {
  shouldForwardProp: (prop) => prop !== "hasfile",
})(({ theme, hasfile }) => ({
  border: `2px dashed ${theme.palette.divider}`,
  borderRadius: "20px",
  padding: theme.spacing(6, 2),
  textAlign: "center",
  backgroundColor: alpha(theme.palette.divider, 0.01),
  transition: "all 0.3s ease",
  cursor: "pointer",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  "&:hover": {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.02),
  },
}));

const FileItemRow = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: theme.spacing(2),
  borderRadius: "16px",
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: alpha(theme.palette.divider, 0.02),
  marginTop: theme.spacing(1),
}));

const StatusBadge = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: "4px",
  padding: "4px 12px",
  borderRadius: "20px",
  backgroundColor: alpha(theme.palette.warning.main, 0.1),
  color: theme.palette.warning.dark,
  fontSize: "0.75rem",
  fontWeight: "bold",
}));

const IconWrapper = styled(Box)(({ theme }) => ({
  backgroundColor: alpha(theme.palette.primary.main, 0.08),
  width: "70px",
  height: "70px",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: theme.spacing(2),
  color: theme.palette.primary.main,
}));

const BottomInfoBar = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1.5),
  backgroundColor: theme.palette.sidebar.itemActiveBg,
  padding: theme.spacing(2),
  borderRadius: "12px",
  marginTop: theme.spacing(4),
  color: theme.palette.primary.main,
  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
  "& .MuiTypography-caption": {
    fontSize: "0.85rem",
    lineHeight: 1.4,
    fontWeight: 600,
  },
}));

const StyledButton = styled(Button)(({ theme }) => ({
  borderRadius: "10px",
  textTransform: "none",
  fontWeight: "bold",
  padding: theme.spacing(1.2, 5),
  boxShadow: "none",
}));

const UploadCerf = () => {
      const [openCert, setOpenCert] = useState(false);
const [currentCert, setCurrentCert] = useState("");
  const theme = useTheme();
  const navigate = useNavigate();
  const { t } = useTranslation("translation", { keyPrefix: "uploadCerf" });
  const fileInputRef = useRef(null);


  const [selectedFile, setSelectedFile] = useState(null); // object URL للمعاينة المؤقتة بس
  const [selectedFileObject, setSelectedFileObject] = useState(null); // الملف الحقيقي يلي رح ينرفع
  const [fileDetails, setFileDetails] = useState({ name: "", size: "" });
  const [certificatesList, setCertificatesList] = useState([]);
  const { refreshCoachStatus } = useOutletContext();

  // جلب قائمة الشهادات الحقيقية من الباك اند
  const loadCertificates = async () => {
    try {
      
      const response = await axios.get(`${BACKEND_URL}/api/coach/certificates/`, {
        headers: authHeader(),
      });
      
      setCertificatesList([...response.data].reverse());
    } catch (error) {
      
    }
  };

  useEffect(() => {
    loadCertificates();
  }, []);

 //  دالة  لتحديد مصدر الملف ومعاينته
  const handlePreviewCert = () => {
    // الأولوية للملف الجديد المرفوع حالياً، وإلا يتم جلب الملف القديم المخزن مسبقاً
    // ملاحظة: certificate_pdf_url الراجع من الباك اند رابط كامل جاهز (absolute URL)
    // لأنو الـ serializer بيمرر context={'request': request})، فما بضيفلوش BACKEND_URL مرة تانية
    const certToPreview =
      selectedFile ||
      (certificatesList.length > 0 && certificatesList[certificatesList.length - 1].certificate_pdf_url);
    if (certToPreview) {
      setCurrentCert(certToPreview);
      setOpenCert(true);
    } else {
      alert(t("noCertToPreview"));
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      // حد منطقي لحجم الملف عشان ما يصير رفع ملفات ضخمة بالغلط
      const limit = 10 * 1024 * 1024; // 10MB
      if (file.size > limit) {
        alert(t("fileTooLarge"));
        event.target.value = "";
        return;
      }

      setFileDetails({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1) + " MB",
      });

      setSelectedFileObject(file); // الملف الحقيقي، رح ينرفع متل ما هو
      setSelectedFile(URL.createObjectURL(file)); // بس لعمل معاينة مؤقتة بالمتصفح
    }
  };

  const handleSend = async () => {
    if (!selectedFileObject) return alert(t("selectFileFirst"));

    // multipart/form-data: هون منبعت الملف الحقيقي، مش نص base64
    const formData = new FormData();
    formData.append("certificate_pdf_url", selectedFileObject);

    try {
      
      const response = await axios.post(
        `${BACKEND_URL}/api/coach/certificates/`,
        formData,
        { headers: authHeader() },
      );
      

      alert(t("uploadSuccess"));

      // تفريغ المدخلات بعد الإرسال لتمكين العملية مجدداً
      setSelectedFile(null);
      setSelectedFileObject(null);
      setFileDetails({ name: "", size: "" });

      await loadCertificates(); // حدّث قائمة الشهادات بهاي الصفحة
      if (refreshCoachStatus) await refreshCoachStatus(); // خبّر الـ Layout يعيد حساب الحالة (beforeupload → pending)

      navigate("/coachlayout");
    } catch (error) {
      
      alert(t("uploadFailed"));
    }
  };

  const handleRemoveFile = () => {
    if (selectedFile) URL.revokeObjectURL(selectedFile);

    setSelectedFile(null);
    setSelectedFileObject(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <RootCard elevation={0}>
      <Typography
        variant="h6"
        fontWeight="800"
        sx={{ mb: 3, color: "text.text1" }}
      >
        {t("title")}
      </Typography>

      <DropZoneContainer hasfile={selectedFile ? 1 : 0} component="label">
        <input
          type="file"
          hidden
          accept="image/*,application/pdf"
          onChange={handleFileChange}
          ref={fileInputRef}
        />

        <IconWrapper>
          <CloudUploadIcon sx={{ fontSize: 42 }} />
        </IconWrapper>

        <Box sx={{ textAlign: "center", mb: 2 }}>
          <Typography variant="h6" fontWeight="800">
            {t("uploadCertTitle")}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.text3" }}>
            {t("clickToBrowse")}
          </Typography>
        </Box>
        <StyledButton
          variant="contained"
          component="span"
          sx={{
            borderRadius: "10px",
            textTransform: "none",
            px: 4,
            fontWeight: "bold",
          }}
        >
          {t("browseFiles")}
        </StyledButton>
      </DropZoneContainer>

      {/* قسم الملفات المرفوعة حديثاً  */}

      {(selectedFile || certificatesList.length > 0) && (
        <Box sx={{ mt: 4 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 1 }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: "bold",
                color: "text.text3",
                letterSpacing: "1px",
                mr:"3px"
              }}
            >
              {t("recentlyUploaded")}
            </Typography>
            {/*  تشغيل المعاينة عند الضغط على View All */}
            <Link
            component="button"



              sx={{
                fontSize: "0.75rem",
                fontWeight: "bold",
                textDecoration: "none",
              }}
            >
              {t("viewAll")}
            </Link>
          </Stack>

 {/* مصفوفة لعرض جميع الشهادات بشكل متراص تحت بعضها البعض */}


 <Stack spacing={2}>

    {/*  عرض الملف الجديد المحدد حالياً والذي لم يتم إرساله بعد */}
 {selectedFile && (
          <FileItemRow >
            <Box
             onClick={handlePreviewCert}
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                p: 1,
                borderRadius: "8px",
                mr: 2,
                display: "flex",
               cursor: "pointer",
               "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.2) }

              }}
            >
              <InsertDriveFileIcon sx={{ color: theme.palette.primary.main }} />
            </Box>




            <Box
              onClick={() => {
                    setCurrentCert(selectedFile);
                    setOpenCert(true);
                  }}
             sx={{ flexGrow: 1 }}>
              <Typography variant="body2" fontWeight="bold">


   {fileDetails.name} <span style={{ color: theme.palette.primary.main }}>{t("newFile")}</span>
              </Typography>




              <Typography variant="caption" color="text.text3">
                {fileDetails.size }




              </Typography>
            </Box>



            <Stack direction="row" spacing={2} alignItems="center">


              <StatusBadge


              >
                <LoopIcon sx={{ fontSize: 14 }} />
            {t("draft")}

              </StatusBadge>







 {/* يمكن للمدرب حذف الملف الجديد قبل النقر على زر الإرسال */}

              <IconButton size="small" onClick={handleRemoveFile}>
                <DeleteOutlinedIcon sx={{ color: "text.text3" }} />
              </IconButton>



            </Stack>
          </FileItemRow>

  )}








{/*  عرض الشهادات التي تم إرسالها وحفظها مسبقاً */}
            {certificatesList.map((cert) => (
              <FileItemRow key={cert.id}>
                <Box
                  onClick={() => {
                    setCurrentCert(cert.certificate_pdf_url);
                    setOpenCert(true);
                  }}


                  sx={{
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    p: 1,
                    borderRadius: "8px",
                    mr: 2,
                    display: "flex",
                    cursor: "pointer",
                    "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.2) }
                  }}
                >
                  <InsertDriveFileIcon sx={{ color: theme.palette.primary.main }} />
                </Box>



                <Box

                  sx={{ flexGrow: 1, cursor: "pointer" }}
                >


                  <Typography variant="body2" fontWeight="bold" sx={{ "&:hover": { color: theme.palette.primary.main } }}>
                    {cert.certificate_pdf_url?.split("/").pop() || t("certificateFallback")}
                  </Typography>
                  {cert.rejection_reason && (
                    <Typography variant="caption" color="error">
                      {cert.rejection_reason}
                    </Typography>
                  )}
                </Box>






                <Stack direction="row" spacing={2} alignItems="center">
                  <StatusBadge
                    sx={{

                      color: cert.verification_status === 'accepted' ? theme.palette.verify  :
                             cert.verification_status === 'rejected' ? theme.palette.reject  :
                           'pending'
                    }}
                  >


                    <LoopIcon sx={{ fontSize: 14 }} />

                    {cert.verification_status === 'accepted' ? t("approved") :
                     cert.verification_status === 'rejected' ? t("rejected") : t("waiting")}
                  </StatusBadge>

                  {/* الشهادة المرسلة لا تحتوي على زر الحذف مطلقاً */}
                </Stack>
              </FileItemRow>
            ))}

</Stack>

          {selectedFile && (
            <Button
              variant="contained"
              fullWidth
              onClick={handleSend}
              sx={{ mt: 2, borderRadius: "12px", py: 1.2, fontWeight: "bold" }}
            >
              {t("confirmSend")}
            </Button>
               )}
        </Box>
      )}

      {/* شريط المعلومات السفلي */}

      <BottomInfoBar>
        <InfoOutlinedIcon />
        <Typography variant="caption">
          {t("verificationInfo")}
        </Typography>
      </BottomInfoBar>
 {/* نافذة الحوار المخصصة للمعاينة */}

 <Dialog
        open={openCert}
        onClose={() => setOpenCert(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: '15px' } }}
      >
        <DialogTitle sx={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {t("reviewCertTitle")}
          <Stack direction="row" spacing={1}>
            {currentCert && (
              <>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    const newWindow = window.open();
                    newWindow.document.write(
                      `<iframe src="${currentCert}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`
                    );
                  }}
                >
                  {t("fullScreen")}
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  href={currentCert}
                  download="Coach_Certificate"
                >
                  {t("download")}
                </Button>
              </>
            )}
            <IconButton onClick={() => setOpenCert(false)}><CancelIcon /></IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ textAlign: 'center', pb: 4, minHeight: '500px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {!currentCert ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
              <Typography>{t("noFileAvailable")}</Typography>
            </Box>
          ) : currentCert.toLowerCase().split("?")[0].endsWith(".pdf") ? (
            <object
              data={currentCert}
              type="application/pdf"
              width="100%"
              height="700px"
            >
              <Typography sx={{ color: 'text.primary', p: 5 }}>
                {t("pdfNotSupported")}
                <Link href={currentCert} download sx={{ ml: 1 }}>{t("downloadInstead")}</Link>
              </Typography>
            </object>
          ) : (
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', flexGrow: 1, bgcolor: 'background.paper' }}>
              <img
                src={currentCert}
                alt="Coach Certificate"
                style={{
                  maxWidth: '100%',
                  maxHeight: '700px',
                  borderRadius: '8px',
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

export default UploadCerf;
