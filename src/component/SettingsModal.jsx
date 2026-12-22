import React, { useContext } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  IconButton,
  TextField,
  Select,
  MenuItem,
  Divider,
  styled,
  alpha,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import { useTranslation } from "react-i18next";
import { ColorModeContext, LanguageContext } from "../Theme/ThemeContext";

const SectionLabel = styled(Typography)(({ theme }) => ({
  fontSize: "0.75rem",
  fontWeight: 700,
  color: theme.palette.text.text3,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  marginBottom: theme.spacing(1),
}));

const ThemePill = styled(Box)(({ theme }) => ({
  display: "inline-flex",
  padding: "4px",
  borderRadius: "999px",
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
}));

const ThemeOption = styled(Button, {
  shouldForwardProp: (prop) => prop !== "active",
})(({ theme, active }) => ({
  borderRadius: "999px",
  textTransform: "none",
  fontWeight: 700,
  padding: theme.spacing(0.75, 2.5),
  color: active ? theme.palette.primary.main : theme.palette.text.text3,
  backgroundColor: active ? alpha(theme.palette.primary.main, 0.1) : "transparent",
  "&:hover": {
    backgroundColor: active ? alpha(theme.palette.primary.main, 0.15) : alpha(theme.palette.divider, 0.1),
  },
}));

// currentUser ممكن يكون بـ localStorage أو sessionStorage حسب حالة
// "Remember me" وقت تسجيل الدخول - نفس منطق Header.js بالضبط
const getCurrentUserEmail = () => {
  const raw = localStorage.getItem("currentUser") || sessionStorage.getItem("currentUser");
  const currentUser = raw ? JSON.parse(raw) : null;
  return currentUser?.email || "";
};

const SettingsModal = ({ open, onClose }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "settingsModal" });
  const colorMode = useContext(ColorModeContext);
  const { lang, setLanguage } = useContext(LanguageContext);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: { borderRadius: "20px" } }}
    >
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: "bold" }}>
        {t("title")}
        <IconButton size="small" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 3, pt: 3 }}>
        {/* المظهر (الوضع الليلي/النهاري) */}
        <Box>
          <SectionLabel>{t("appearance")}</SectionLabel>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="body2" fontWeight="600">{t("theme")}</Typography>
            <ThemePill>
              <ThemeOption
                active={theme.palette.mode === "light" ? 1 : 0}
                startIcon={<LightModeIcon sx={{ fontSize: 18 }} />}
                onClick={() => theme.palette.mode !== "light" && colorMode.toggleColorMode()}
              >
                {t("lightMode")}
              </ThemeOption>
              <ThemeOption
                active={theme.palette.mode === "dark" ? 1 : 0}
                startIcon={<DarkModeIcon sx={{ fontSize: 18 }} />}
                onClick={() => theme.palette.mode !== "dark" && colorMode.toggleColorMode()}
              >
                {t("darkMode")}
              </ThemeOption>
            </ThemePill>
          </Box>
        </Box>

        {/* اللغة */}
        <Box>
          <SectionLabel>{t("language")}</SectionLabel>
          <Select
            fullWidth
            size="small"
            value={lang}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <MenuItem value="en">English</MenuItem>
            <MenuItem value="ar">العربية</MenuItem>
          </Select>
        </Box>

        {/* الإيميل - عرض بس */}
        <Box>
          <SectionLabel>{t("email")}</SectionLabel>
          <Typography variant="body2" sx={{ color: "text.text1" }}>
            {getCurrentUserEmail()}
          </Typography>
        </Box>

        <Divider />

        {/* تغيير كلمة السر - معطّل مؤقتاً، الباك اند لسا ما بيدعم هالشكل بالتحديد */}
        <Box>
          <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
            {t("changePassword")}
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Box>
              <SectionLabel>{t("currentPassword")}</SectionLabel>
              <TextField fullWidth size="small" type="password" disabled placeholder="••••••••" />
            </Box>
            <Box>
              <SectionLabel>{t("newPassword")}</SectionLabel>
              <TextField fullWidth size="small" type="password" disabled placeholder="••••••••" />
            </Box>
            <Box>
              <SectionLabel>{t("confirmNewPassword")}</SectionLabel>
              <TextField fullWidth size="small" type="password" disabled placeholder="••••••••" />
            </Box>
            <Typography variant="caption" sx={{ color: "text.text3", fontStyle: "italic" }}>
              {t("comingSoon")}
            </Typography>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button onClick={onClose} sx={{ color: "text.text3", textTransform: "none", fontWeight: "bold" }}>
          {t("cancel")}
        </Button>
        <Button
          variant="contained"
          disableElevation
          onClick={onClose}
          sx={{ borderRadius: "10px", textTransform: "none", fontWeight: "bold", px: 3 }}
        >
          {t("saveChanges")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SettingsModal;
