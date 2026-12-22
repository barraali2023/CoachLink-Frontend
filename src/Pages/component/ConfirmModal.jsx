// ما بدو api
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogActions,
  DialogTitle,
  Button,
  Typography,
  useTheme
} from "@mui/material";
import { useTranslation } from "react-i18next";

const ConfirmModal = ({ open, onClose, onConfirm, title, message , namebutton}) => {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: { 
          borderRadius: "20px", 
          padding: theme.spacing(1.5),
          backgroundColor: theme.palette.background.paper 
        }
      }}
    >
      <DialogTitle sx={{ fontWeight: "bold", color: "text.text1" }}>
        {title}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body1" color="text.text3">
          {message}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 1, gap: 1 }}>
        <Button 
          onClick={onClose}
          sx={{ color: "text.text3", textTransform: "none", fontWeight: "bold" }}
        >
          {t("common.cancel")}
        </Button>
        <Button 
          variant="contained" 
          onClick={onConfirm}
          sx={{ 
            borderRadius: "10px", 
            textTransform: "none", 
            fontWeight: "bold", 
            bgcolor: theme.palette.reject,
            "&:hover": {
              bgcolor: theme.palette.reject,
              opacity: 0.9
            }
          }}
        >
      {namebutton}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmModal;