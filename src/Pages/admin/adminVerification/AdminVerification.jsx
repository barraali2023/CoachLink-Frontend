// 1. تحويل البيانات إلى state لتمكين التحديث المباشر
// 2. دمج البيانات مع اليوزرز
// 3. حساب الأعداد للفلاتر
// 4. محاكاة الـ Fetch (التحميل من localStorage أو JSON)
// 5. وظيفة التحديث (محاكاة الـ PUT/PATCH request)
// 6. وظائف تغيير الحالة ( handleApprove + handleReject)

import React, { useState, useEffect, useMemo} from 'react';
import { Link,
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Avatar, Chip, IconButton, Stack, Button, alpha, useTheme ,  Dialog, DialogContent, DialogTitle
} from '@mui/material';
import { styled } from '@mui/material/styles';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import DescriptionIcon from '@mui/icons-material/Description'; // أيقونة الملف
import {
  fetchCertificatesFromBackend,
  mapBackendCertificatesToLegacyShape,
  reviewCertificateOnBackend,
} from "./api-adminVerification";

import RejectDialog from './RejectDialog';
import { useTranslation } from 'react-i18next';



// --- Styled Components ---
const StyledTableHead = styled(TableHead)(({ theme }) => ({
  backgroundColor: alpha(theme.palette.divider, 0.05),
  '& .MuiTableCell-root': {
    fontWeight: 'bold',
    color: theme.palette.text.secondary,
    borderBottom: 'none',
      fontSize: '0.85rem',
  }
}));

const FilterButton = styled(Button ,{ shouldForwardProp: (prop) => prop !== 'active'})(({ theme, active }) => ({
  borderRadius: '12px',
  textTransform: 'none',
  fontWeight: 600,
  padding: '6px 16px',
  backgroundColor: active ? theme.palette.divider : 'transparent',
  color: theme.palette.text.primary,
  '&:hover': {
    backgroundColor: theme.palette.divider,
  }
}));



const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:nth-of-type(even)': {
    backgroundColor:   alpha(theme.palette.primary.main, 0.04),
  },
  '& .MuiTableCell-root': {
    borderBottom: 'none',
    padding: '12px 16px',
  }
}));


const ActionChip = styled(Chip , {  shouldForwardProp: (prop) => prop !== 'colorType',})(({ theme , colorType }) => ({
  fontWeight: 'bold',
  borderRadius: '8px',
 
  width: '90px',

 backgroundColor:
    colorType === 'pending' ? theme.palette.pending :
    colorType === 'aprove' ? theme.palette.aprove :
    colorType === 'rejected' ? theme.palette.reject :
    theme.palette.divider,




}));










const AdminVerification = () => {
  const theme = useTheme();
  const { t } = useTranslation('translation', { keyPrefix: 'adminVerification' });
  // نصوص أزرار الفلترة (متل filter نفسها بالإنجليزي دايماً - نفس مفاتيح
  // counts فوق - بس النص المعروض للمستخدم مترجم)
  const filterLabels = {
    All: t('filterAll'),
    Pending: t('filterPending'),
    Approved: t('filterApproved'),
    Rejected: t('filterRejected'),
  };
  const [filter, setFilter] = useState('All');
  const [openReject, setOpenReject] = useState(false);
  const [selectedCoach, setSelectedCoach] = useState(null);

  // --- حالات المودال (نافذة عرض الشهادة) ---
  const [openCert, setOpenCert] = useState(false);
  const [currentCert, setCurrentCert] = useState("");
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  // جلب قائمة الشهادات الحقيقية من الباك اند (GET /api/admin/certificates/)
  const loadCertificates = async () => {
    const apiCertificates = await fetchCertificatesFromBackend();
    setCertificates(mapBackendCertificatesToLegacyShape(apiCertificates));
    setLoading(false);
  };

  useEffect(() => {
    loadCertificates();
  }, []);

  const counts = useMemo(() => ({
    All: certificates.length,
    Pending: certificates.filter((c) => c.status === 'pending').length,
    Approved: certificates.filter((c) => c.status === 'aprove').length,
    Rejected: certificates.filter((c) => c.status === 'rejected').length,
  }), [certificates]);

  const filteredData = certificates.filter(item => {
    if (filter === 'All') return true;
    if (filter === 'Pending') return item.status === 'pending';
    if (filter === 'Approved') return item.status === 'aprove';
    if (filter === 'Rejected') return item.status === 'rejected';
    return true;
  });




  



  
  const handleShowCert = (img) => {
    if(!img) return alert(t("noCertUploaded"));
    setCurrentCert(img);
    setOpenCert(true);
  };





// 6. وظائف تغيير الحالة ( handleApprove + handleReject)

 const handleApprove = async (id) => {
    const ok = await reviewCertificateOnBackend({ id, verification_status: 'accepted' });
    if (!ok) return alert(t("approveFailed"));
    await loadCertificates();
  };

  const handleRejectClick = (coach) => {
    setSelectedCoach(coach);
    setOpenReject(true);
  };

  const handleConfirmReject = async (rejectionData) => {
    const ok = await reviewCertificateOnBackend({
      id: selectedCoach.id,
      verification_status: 'rejected',
      rejection_reason: rejectionData.reason,
      note: rejectionData.comments,
    });
    // إغلاق النافذة بعد الرفض
    setOpenReject(false);
    setSelectedCoach(null);
    if (!ok) return alert(t("rejectFailed"));
    await loadCertificates();
  };






  if (loading) return null;

  return (

    <Box sx={{ p: 4, minHeight: '100vh' }}>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
        {t("pageTitle")}
      </Typography>

      <Paper sx={{ borderRadius: '20px', overflow: 'hidden', border: `1px solid ${theme.palette.divider}` }} elevation={0}>
        






        {/* --- الفلاتر (Tabs) --- */}
        <Stack direction="row" spacing={1} sx={{ p: 2, bgcolor: 'background.paper' }}>
          {['All', 'Pending', 'Approved', 'Rejected'].map((f) => (
            <FilterButton 
              key={f} 
              active={filter === f} 
              onClick={() => setFilter(f)}
            >
              {filterLabels[f]}({counts[f]})
            </FilterButton>
          ))}
        </Stack>


        {/* --- الجدول --- */}
        <TableContainer>
          <Table>
            <StyledTableHead>
              <TableRow>
                <TableCell>{t("colCoach")}</TableCell>
                <TableCell align="center">{t("colDate")}</TableCell>
                <TableCell align="center">{t("colStatus")}</TableCell>
                <TableCell align="left">{t("colAction")}</TableCell>
              </TableRow>
            </StyledTableHead>
            <TableBody>      


              {filteredData.map((row) => (
              <StyledTableRow key={row.id}>

                  {/* اسم المدرب وصورته */}
                  <TableCell>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Avatar src={row.image} sx={{width: 44, height: 44,}} />
                      <Box>
                        <Typography variant="subtitle2"  sx={{ fontWeight: 700}}>{row.name}</Typography>
                        <Typography variant="caption" color="text.text2">{row.email}</Typography>
                      </Box>
                    </Stack>
                  </TableCell>




                  {/* التاريخ */}
                  <TableCell align="center">
                    <Typography variant="body2" sx={{  fontWeight: 500 , color: theme.palette.text.text4 }}>
                      {new Date(row.submitted_at).toLocaleDateString('en-GB')}
                    </Typography>
                  </TableCell>



                  {/*Status */}
                  <TableCell align="center"> 


                     <ActionChip
                       label={row.status === 'pending' ? t("statusPending") : row.status === 'aprove' ? t("statusApproved") :  row.status === 'rejected' ? t("statusRejected") : t("statusUnknown") }
                       colorType={row.status}
                     />
                   </TableCell>

                




{/*  4. عمود الأكشن (يحتوي على عرض الشهادة + أزرار القبول والرفض) */}
    <TableCell >
      <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
        
        {/* أيقونة عرض الشهادة */}
        <IconButton size="small" onClick={() => handleShowCert(row.certificate_img)}>
          <DescriptionIcon sx={{ color: theme.palette.primary.main }} />
        </IconButton>



        {/* تظهر أزرار القبول والرفض فقط إذا كانت الحالة Pending */}
        {row.status === 'pending' && (
          <>
            <IconButton 
              onClick={() => handleApprove(row.id)}
              sx={{ color: theme.palette.aprove, padding: 0 }}
            >
              <CheckCircleIcon fontSize="large" />
            </IconButton>

            <IconButton 
              onClick={() => handleRejectClick(row)}
              sx={{ color: theme.palette.reject, padding: 0 }}
            >
              <CancelIcon fontSize="large" />
            </IconButton>
          </>
        )}


      </Stack>
    </TableCell>






             </StyledTableRow>
              ))}

            </TableBody>
          </Table>
        </TableContainer>
      </Paper>


 

   {/* --- نافذة عرض الشهادة --- */}
   <Dialog open={openCert} onClose={() => setOpenCert(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: '15px' } }}>

  <DialogTitle sx={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    {t("reviewCertTitle")}
    <Stack direction="row" spacing={1}>
    {/* زر إضافي لفتح الملف في نافذة جديدة إذا كان PDF أو صورة كبيرة */}
    {currentCert && (
       <>
      <Button 
        size="small" 
        variant="outlined" 
        onClick={() => {
          const newWindow = window.open();
          newWindow.document.write(`<iframe src="${currentCert}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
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
          </Button></>
    )}
   <IconButton onClick={() => setOpenCert(false)}><CancelIcon /></IconButton>
    </Stack>
  </DialogTitle>





  
  <DialogContent sx={{ textAlign: 'center', pb: 4, minHeight: '500px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
    {!currentCert ? (  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
      <Typography>{t("noFileAvailable")}</Typography></Box>
    ) : currentCert.toLowerCase().split("?")[0].endsWith(".pdf") ?  (
      
       <object
        data={currentCert}
        type="application/pdf"
        width="100%"
        height="700px"
      >  <Typography sx={{ color: 'white', p: 5 }}>
          {t("pdfNotSupported")}
          <Link href={currentCert} download sx={{ color: '#90caf9', ml: 1 }}>{t("downloadInstead")}</Link>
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






{selectedCoach && (
  <RejectDialog 
    open={openReject} 
    handleClose={() => {
      setOpenReject(false);
      setSelectedCoach(null); 
    }} 
    coachName={selectedCoach.name}
    onConfirm={handleConfirmReject}
  />
)}


    </Box>
  );
};

export default AdminVerification;
