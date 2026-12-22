import React, { useState, useEffect } from "react";
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  Card,
  Stack,
  styled,
  alpha,
  useTheme
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import { fetchExercisesFromBackend, mapBackendExercisesToLegacyShape } from "./api-ExerciseLibraryModal";
import { useTranslation } from "react-i18next";

 const DialogTitleWrapper = styled(DialogTitle)(({ theme }) => ({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  fontWeight: "bold",
  fontSize: "1.3rem",
  padding: theme.spacing(3, 4, 1.5, 4),
}));

const SearchBarField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "14px",
    backgroundColor: theme.palette.background.paper,
    boxShadow: "0px 2px 10px rgba(0,0,0,0.03)",
  },
}));

const ExerciseCard = styled(Card)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: theme.spacing(2, 2.5),
  borderRadius: "16px",
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: "0px 4px 15px rgba(0, 0, 0, 0.02)",
  transition: "all 0.2s ease",
  // MUI Card عندها overflow:hidden افتراضياً - كانت عم تقص أسماء التمارين
  // الطويلة يلي بتحتاج تلف لسطرين. لازم overflow ظاهر حتى النص يكمل كامل.
  overflow: "visible",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: "0px 8px 24px rgba(0, 0, 0, 0.06)",
    borderColor: theme.palette.primary.main,
  },
}));

const ExerciseAvatar = styled("img")({
  width: "55px",
  height: "55px",
  borderRadius: "12px",
  objectFit: "cover",
});

// أيقونة افتراضية ثابتة لما ما في صورة حقيقية للتمرين (حالة الباك اند
// الحقيقي دايماً - ExerciseDB ما بيرجع صور/gif مع نتيجة البحث)
const ExerciseAvatarFallback = styled(Box)(({ theme }) => ({
  width: "55px",
  height: "55px",
  borderRadius: "12px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: alpha(theme.palette.primary.main, 0.08),
  color: theme.palette.primary.main,
  flexShrink: 0,
}));

const AddCircleButton = styled(IconButton)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  // color: "#ffffff",
  padding: "8px",
  flexShrink: 0,
  "&:hover": {
    backgroundColor: alpha(theme.palette.primary.main, 0.9),
  },
}));

const ExerciseLibraryModal = ({ open, onClose, onSelect }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "exerciseLibraryModal" });
  const [searchTerm, setSearchTerm] = useState("");
  const [exercisesList, setExercisesList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // مسح البحث لما تنفتح النافذة من جديد
  useEffect(() => {
    if (open) {
      setSearchTerm("");
    }
  }, [open]);

  // بحث حقيقي عبر الباك اند (بروكسي لمكتبة خارجية) - debounce 500ms حتى
  // ما نبعت طلب بكل ضغطة حرف (المكتبة الخارجية عندها حد أقصى لعدد الطلبات).
  // لو searchTerm فاضي، الباك اند برجع قائمة تصفح عامة (مش يرفض الطلب).
  // ⚠️ طلب "التصفح العام" (بدون بحث) بياخد وقت أطول بكتير من طلب بحث محدد
  // (بيسوي 10 طلبات متوازية بالباك اند) - لهيك ممكن يوصل متأخر ويكتب فوق
  // نتائج بحث أسرع صار بعده. حل الـ race condition: علم "cancelled" يمنع
  // أي رد متأخر من حساب سابق إنو يحدّث الشاشة (نفس نمط CoachesList.jsx).
  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setIsLoading(true);
    const timeoutId = setTimeout(async () => {
      const apiExercises = await fetchExercisesFromBackend(searchTerm);
      if (cancelled) return; // في بحث أحدث صار بعد هاد الطلب - تجاهلي الرد القديم
      setExercisesList(mapBackendExercisesToLegacyShape(apiExercises));
      setIsLoading(false);
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [open, searchTerm]);


















  return (
    <Dialog
      open={open}
     onClose={(event, reason) => {
        if (reason !== "backdropClick") {
          onClose();
        }
      }}

      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "24px",
          backgroundColor: alpha(theme.palette.background.default, 0.98),
          backdropFilter: "blur(10px)",
          maxHeight: "85vh",
        }
      }}
    >
      <DialogTitleWrapper>
        {t("title")}
        <IconButton size="small" onClick={onClose}>
          <CloseIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </DialogTitleWrapper>

      <DialogContent sx={{ px: 4, pb: 4, display: "flex", flexDirection: "column", gap: 3 }}>
        <SearchBarField
          fullWidth
          size="small"
          placeholder={t("searchPlaceholder")}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "text.text3" }} />
              </InputAdornment>
            ),
          }}
        />

        <Stack spacing={2} sx={{ overflowY: "auto", maxHeight: "400px", pr: 0.5 }}>
          {isLoading ? (
            <Typography variant="body2" color="text.text3" align="center" sx={{ py: 3, fontStyle: "italic" }}>
              {t("searching")}
            </Typography>
          ) : exercisesList.length > 0 ? (
            exercisesList.map((exercise) => (
              <ExerciseCard key={exercise.id}>
                <Stack direction="row" spacing={2} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
                  {exercise.image ? (
                    <ExerciseAvatar src={exercise.image} alt={exercise.name} />
                  ) : (
                    <ExerciseAvatarFallback>
                      <FitnessCenterIcon sx={{ fontSize: 26 }} />
                    </ExerciseAvatarFallback>
                  )}
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="body1"
                      fontWeight="800"
                      sx={{ color: "text.text1", overflowWrap: "break-word" }}
                    >
                      {exercise.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "text.text3" }}>
                      {exercise.target}
                    </Typography>
                  </Box>
                </Stack>
                
                <AddCircleButton size="small" onClick={() => onSelect(exercise.id, exercise.name)}>
                  <AddIcon sx={{ fontSize: 18 }} />
                </AddCircleButton>
              </ExerciseCard>
            ))
          ) : (
            <Typography variant="body2" color="text.text3" align="center" sx={{ py: 3, fontStyle: "italic" }}>
              {t("noResults")}
            </Typography>
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default ExerciseLibraryModal;