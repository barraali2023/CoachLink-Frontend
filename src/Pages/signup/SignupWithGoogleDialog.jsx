import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { 
  Button, Dialog, DialogActions, DialogContent, 
   DialogTitle,   FormControl, styled,  
  RadioGroup, FormControlLabel, Radio, Stack,

} from '@mui/material';


import { useTranslation } from 'react-i18next';
import GenderAndBirth from '../../component/componentFroSign/GenderAndBirth';
const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiPaper-root': {
    borderRadius: '20px',
    padding: theme.spacing(1),
    minWidth: '450px',
  },
}));

function SignupWithGoogleDialog({  open, handleClose, onComplete, googleData }) {
  const { t } = useTranslation();
  const [role, setRole] = React.useState('');
  const [gender, setGender] = useState('');
  const [birthDate, setBirthDate] = useState('');
const [errors, setErrors] = useState({
    role: false,
    gender: false,
    birthDate: false
  });

 // مزامنة البيانات القادمة من جوجل إذا كانت موجودة أصلاً
  useEffect(() => {
  if (googleData) {
      setGender(googleData.gender || '');
      setBirthDate(googleData.birthDate || '');
    }
  }, [googleData, open]);


  const validate = () => {
    const newErrors = {
      role: !role,
      gender: !gender,
      birthDate: !birthDate
    };
    setErrors(newErrors);
    
    return !Object.values(newErrors).some(Boolean);
  };

  const internalSubmit = (event) => {
    event.preventDefault();
    if (validate()) {
      onComplete({ role, gender, birthDate });
    }
  };



  return (
    <StyledDialog open={open} onClose={handleClose}>
      <form onSubmit={internalSubmit}>
        <DialogTitle sx={{ fontWeight: 'bold', textAlign: 'center' }}>
          {t("auth.chooseRole")}
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>

          <FormControl error={errors.role}>

            <RadioGroup row   value={role} onChange={(e) => setRole(e.target.value)} sx={{ gap: 4 }}>
              <FormControlLabel value="coach" control={<Radio />} label={t("auth.iAmCoach")} />
              <FormControlLabel value="player" control={<Radio />} label={t("auth.iAmPlayer")} />
            </RadioGroup>
          </FormControl>

        </DialogContent>


          
            <Stack spacing={2} sx={{ mt: 1, p: 2, borderRadius: '12px' }}>



          {(!googleData?.gender || !googleData?.birthDate) && (
            <GenderAndBirth 
              gender={gender}
              setGender={setGender}
              birthDate={birthDate}
              setBirthDate={setBirthDate}
              genderError={errors.gender}
              genderHelperText={t("auth.genderRequired")}
              birthDateError={errors.birthDate}
              birthDateHelperText={errors.birthDate ? t("auth.birthDateRequired") : ""}
              onGenderChange={(e) => {
                setGender(e.target.value);
                setErrors({...errors, gender: false}); 
              }}
              onBirthDateChange={(newValue) => {
                // نبعت YYYY-MM-DD فقط لأن Django DateField ما بيقبل تاريخ+وقت
                setBirthDate(newValue ? newValue.format("YYYY-MM-DD") : "");
                setErrors({...errors, birthDate: false});
              }}
            />
          )}




            
            </Stack>
        


        <DialogActions sx={{ p: 3, justifyContent: 'center' }}>
          <Button onClick={handleClose} color="inherit">{t("auth.cancel")}</Button>
          <Button variant="contained" type="submit" sx={{ px: 4 }}>{t("auth.completeRegistration")}</Button>
        </DialogActions>
      </form>
    </StyledDialog>
  );
}

SignupWithGoogleDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  onComplete: PropTypes.func.isRequired,
};

export default SignupWithGoogleDialog;






