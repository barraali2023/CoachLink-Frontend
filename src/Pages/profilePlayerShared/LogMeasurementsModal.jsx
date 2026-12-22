import React, { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogActions, DialogTitle, TextField,
  Button, Stack, Grid
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useTranslation } from "react-i18next";

const LogMeasurementsModal = ({ open, onClose, onSave, theme }) => {
  // const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "logMeasurementsModal" });
  const [formData, setFormData] = useState({
    chest: "",
    waist: "",
    hips: "",
    biceps: "",
    thighs: ""
  });

  useEffect(() => {
    if (open) {
      setFormData({ chest: "", waist: "", hips: "", biceps: "", thighs: "" });
    }
  }, [open]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
  
    if (value !== "" && !/^\d*\.?\d?$/.test(value)) {
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

   const handleConfirm = () => {
    const { chest, waist, hips, biceps, thighs } = formData;
    if (!chest || !waist || !hips || !biceps || !thighs) {
      alert(t("fillAllFields"));
      return;
    }
    onSave(formData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "24px", p: 2 } }}>
      <DialogTitle sx={{ fontWeight: "bold" }}>{t("title")}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1.5 }}>
          <Grid container spacing={2}>
            <Grid item xs={6}><TextField fullWidth name="chest" label={t("chestLabel")} value={formData.chest} onChange={handleInputChange} size="small" /></Grid>
            <Grid item xs={6}><TextField fullWidth name="waist" label={t("waistLabel")} value={formData.waist} onChange={handleInputChange} size="small" /></Grid>
            <Grid item xs={6}><TextField fullWidth name="hips" label={t("hipsLabel")} value={formData.hips} onChange={handleInputChange} size="small" /></Grid>
            <Grid item xs={6}><TextField fullWidth name="biceps" label={t("bicepsLabel")} value={formData.biceps} onChange={handleInputChange} size="small" /></Grid>
            <Grid item xs={12}><TextField fullWidth name="thighs" label={t("thighsLabel")} value={formData.thighs} onChange={handleInputChange} size="small" /></Grid>
          </Grid>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, gap: 1.5 }}>
        <Button onClick={onClose} sx={{ textTransform: "none", fontWeight: "bold", color: "text.text3" }}>{t("cancel")}</Button>
        <Button variant="contained" onClick={handleConfirm} startIcon={<CheckCircleIcon />} sx={{ borderRadius: "10px", px: 3, textTransform: "none", fontWeight: "bold" , color:"text.text5" }}>{t("saveMeasurements")}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default LogMeasurementsModal;