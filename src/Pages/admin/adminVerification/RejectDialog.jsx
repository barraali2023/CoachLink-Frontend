import React, { useState } from 'react';
import { 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  Button, Typography, Radio, RadioGroup, FormControlLabel, 
  FormControl, TextField, Box, IconButton,  styled, alpha 
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MailOutlineIcon from '@mui/icons-material/EmailOutlined';
import { useTranslation } from 'react-i18next';



const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiPaper-root': {
    borderRadius: '20px',
    padding: theme.spacing(1),
    width: '100%',
    maxWidth: '550px',
  },
}));

const ReasonBox = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'selected',
})(({ theme, selected }) => ({
  border: `1px solid ${selected ? theme.palette.primary.main : theme.palette.divider}`,
  borderRadius: '12px',
  padding: '8px 16px',
  marginBottom: '12px',
  transition: 'all 0.2s ease',
  backgroundColor: selected ? alpha(theme.palette.primary.main, 0.04) : 'transparent',
  '&:hover': {
    borderColor: theme.palette.primary.main,
  }
}));

const RejectButton = styled(Button)(({ theme }) => ({
  backgroundColor: theme.palette.reject,
//   color: '#fff',
  padding: '10px 24px',
  borderRadius: '12px',
  fontWeight: 'bold',
  textTransform: 'none',
  '&:hover': {
    backgroundColor: alpha(theme.palette.reject, 0.8),
  }
}));



const RejectDialog = ({ open, handleClose, coachName, onConfirm }) => {
  const { t } = useTranslation('translation', { keyPrefix: 'rejectDialog' });
  const [reason, setReason] = useState('Certificate photo is unclear / Serial number not visible');
  const [comments, setComments] = useState('');

  const handleConfirm = () => {
    // إرسال البيانات المحددة للـ Parent Component
    onConfirm({ reason, comments });
    handleClose();
  };







  return (
    <StyledDialog open={open} onClose={handleClose}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '800' }}>
        {t("title", { name: coachName })}
        <IconButton onClick={handleClose} size="small"><CloseIcon /></IconButton>
      </DialogTitle>

      <DialogContent sx={{ mt: 1 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4, lineHeight: 1.6 }}>
          {t("description")}
        </Typography>

        <FormControl component="fieldset" fullWidth>
          <RadioGroup value={reason} onChange={(e) => setReason(e.target.value)}>
             {/* الخيار الأول */}
            <ReasonBox selected={reason === 'Certificate photo is unclear / Serial number not visible'}>
              <FormControlLabel
                value="Certificate photo is unclear / Serial number not visible"
                control={<Radio size="small" />}
                label={t("reasonUnclear")}
              />
            </ReasonBox>
 {/* الخيار الثاني */}
            <ReasonBox selected={reason === 'Invalid or forged credentials'}>
              <FormControlLabel
                value="Invalid or forged credentials"
                control={<Radio size="small" />}
                label={t("reasonInvalid")}
              />
            </ReasonBox>
 {/* خيار "أخرى" - القيمة المرسلة "Other" بالضبط (تطابق Certificate.RejectionReason
              بالباك اند)، النص المعروض بس أوضح للأدمن */}
            <ReasonBox selected={reason === 'Other'}>
              <FormControlLabel
                value="Other"
                control={<Radio size="small" />}
                label={t("reasonOther")}

              />
            </ReasonBox>

          </RadioGroup>
        </FormControl>


      {/* حقل النص يظهر فقط في حال تم اختيار خيار "أخرى" - الباك اند عندو حقل
          note (Certificate.note / CertificateReviewSerializer.note) بيخزّن
          هالنص الحر، وapi-adminVerification.js أصلاً بيبعتو (راجعو) */}
      {reason === 'Other' && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>{t("additionalComments")}</Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            placeholder={t("commentsPlaceholder")}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px', bgcolor: alpha('#eb2d2d', 0.03) } }}
          />
        </Box>)}
      </DialogContent>

      <DialogActions sx={{ p: 3, bgcolor: alpha('#eb2de2', 0.03) }}>
        <Button onClick={handleClose} sx={{ textTransform: 'none', fontWeight: 'bold', color: 'text.primary', bgcolor: alpha('#2deb92', 0.1), px: 3, borderRadius: '10px' }}>
          {t("cancel")}
        </Button>
        <RejectButton startIcon={<MailOutlineIcon/>} onClick={handleConfirm}>
          {t("rejectAndSend")}
        </RejectButton>
      </DialogActions>
    </StyledDialog>
  );
};

export default RejectDialog;



