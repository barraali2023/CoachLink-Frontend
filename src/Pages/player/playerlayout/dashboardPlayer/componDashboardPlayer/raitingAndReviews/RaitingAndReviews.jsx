import React, { useState } from 'react';
import { Dialog, DialogContent, Avatar, Typography, Rating, Button, Stack,} from '@mui/material';
import { useTranslation } from 'react-i18next';
// import CloseIcon from '@mui/icons-material/Close';

const RaitingAndReviews = ({ open, onClose, coachName, coachAvatar, onSubmit , theme}) => {
  const { t } = useTranslation('translation', { keyPrefix: 'raitingAndReviews' });
  const [rating, setRating] = useState(0);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" PaperProps={{ sx: { borderRadius: '24px', p: 1 } }}>
      <DialogContent>
        <Stack alignItems="center" spacing={3} sx={{ position: 'relative' }}>
          <Avatar src={coachAvatar} sx={{ width: 80, height: 80, mt: -6, border: '4px solid white' }} />
          <Typography variant="h6" fontWeight="bold">{t('question', { name: coachName })}</Typography>

          <Rating size="large" value={rating} onChange={(e, val) => setRating(val)}/>

          <Button fullWidth variant="contained"  size="large" onClick={() => onSubmit(rating)}  sx={{ py: 1.5 , color:"text.text5"}}>
            {t('submit')}
          </Button>
          <Button color="inherit" onClick={onClose}>{t('cancel')}</Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default RaitingAndReviews ;