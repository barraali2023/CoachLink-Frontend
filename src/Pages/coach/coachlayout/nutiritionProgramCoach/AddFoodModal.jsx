import React, { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogTitle, TextField, Box, Typography, 
  IconButton, Stack, styled, alpha, useTheme , Button
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import CancelIcon from "@mui/icons-material/Cancel";
import { fetchFoodsFromBackend, mapBackendFoodsToLegacyShape, computeFoodPortion } from "./api-NutiritionProgramCoach";
import { useTranslation } from "react-i18next";

const CustomDialogTitle = styled(DialogTitle)(({ theme }) => ({
  fontWeight: "bold",
  fontSize: "1.2rem",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: theme.spacing(3, 4, 1, 4),
}));

const SearchField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "14px",
    backgroundColor: alpha(theme.palette.divider, 0.05),
    "& fieldset": { border: "none" },
  },
}));

// كرت طعام مستجيب مفرغ (Figma Style)
const FoodItemCard = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: theme.spacing(2.5, 3),
  borderRadius: "16px",
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  transition: "all 0.2s ease",
  "&:hover": {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.01),
  },
}));


const MacroBadge = styled(Box, {
  shouldForwardProp: (p) => p !== "colorType",
})(({ theme, colorType }) => {

  const active = theme.palette[colorType] || theme.palette.kcal;
  return {
    backgroundColor: active.bg, 
    color: active.text,        
    padding: "3px 12px",
    borderRadius: "12px",
    fontSize: "0.72rem",
    fontWeight: "bold",
    whiteSpace: "nowrap"
  };
});

const AddFoodModal = ({ open, onClose, onSelectFood }) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "addFoodModal" });
  const [search, setSearch] = useState("");
  const [foods, setFoods] = useState([]);
  // تتبع الأيام والأسابيع المختارة للتكرار
  const [selectedDays, setSelectedDays] = useState([1]);
  const [selectedWeeks, setSelectedWeeks] = useState([1]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  // الكمية بالغرام - القيم دايماً محسوبة من per_100g (شكل بيانات الباك اند
  // الحقيقي الوحيد المستخدم هلق بعد إزالة المكتبة المحلية المزيفة)
  const [quantity, setQuantity] = useState(100);


useEffect(() => {
    if (open) {
      setSearch("");
      setSelectedFood(null);
      setSelectedDays([1]);
      setSelectedWeeks([1]);
      setQuantity(100);
    }
  }, [open]);

  // بحث حقيقي عبر الباك اند (بروكسي USDA FoodData Central) - نفس نمط
  // ExerciseLibraryModal.jsx بالضبط: debounce 500ms + علم "cancelled" لمنع
  // رد متأخر (طلب تصفح عام بلا بحث) من الكتابة فوق نتائج بحث أحدث وأسرع.
  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setIsLoading(true);
    const timeoutId = setTimeout(async () => {
      const apiFoods = await fetchFoodsFromBackend(search);
      if (cancelled) return;
      setFoods(mapBackendFoodsToLegacyShape(apiFoods));
      setIsLoading(false);
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [open, search]);

  // حساب حي (فوري) لقيم الطعام حسب الكمية المدخلة
  const livePortion = selectedFood
    ? computeFoodPortion(selectedFood, quantity)
    : null;




   const toggleDay = (d) => {
    if (selectedDays.includes(d)) {
      if (selectedDays.length === 1) return; // يجب اختيار يوم واحد على الأقل
      setSelectedDays(selectedDays.filter(item => item !== d));
    } else {
      setSelectedDays([...selectedDays, d].sort((a,b)=>a-b));
    }
  };



 const toggleWeek = (w) => {
    if (selectedWeeks.includes(w)) {
      if (selectedWeeks.length === 1) return;
      setSelectedWeeks(selectedWeeks.filter(item => item !== w));
    } else {
      setSelectedWeeks([...selectedWeeks, w].sort((a,b)=>a-b));
    }
  };



const handleConfirmAdd = () => {
    if (!selectedFood) return;
    const foodToAdd = computeFoodPortion(selectedFood, quantity);
    // إرسال البيانات  للطعام والأيام والأسابيع
    onSelectFood(foodToAdd, selectedDays, selectedWeeks);
    onClose();
  };







  return (
    <Dialog 
      open={open} 
      onClose={onClose}
       maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: "24px", p: 1, bgcolor: "background.paper",
          minHeight: "550px"  } }}
    >
      <CustomDialogTitle>
        {t("title")}
        <IconButton onClick={onClose} size="small"><CancelIcon sx={{ color: "text.text3" }} /></IconButton>
      </CustomDialogTitle>


 <DialogContent sx={{ p: 4 }}>
        <Stack spacing={3}>
          <SearchField 
            fullWidth
            size="small"
            placeholder={t("searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ color: "text.text3", mr: 1  , mt:2}} />
            }}
          />





 <Stack spacing={2} sx={{ maxHeight: "200vh", overflowY: "auto", pr: 0.5 }}>
            {isLoading ? (
              <Typography variant="body2" color="text.text3" align="center" sx={{ py: 3, fontStyle: "italic" }}>
                {t("searching")}
              </Typography>
            ) : foods.length === 0 ? (
              <Typography variant="body2" color="text.text3" align="center" sx={{ py: 3, fontStyle: "italic" }}>
                {t("noResults")}
              </Typography>
            ) : foods.map((food) => {
              const isChosen = selectedFood?.id === food.id;
              const per100 = food.per_100g || {};
              return (
                <FoodItemCard
                  key={food.id}

                  sx={{ borderColor: isChosen ? theme.palette.primary.main : theme.palette.divider }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body1" fontWeight="bold" color="text.text1">{food.name}</Typography>
                    <Typography variant="caption" color="text.text3" display="block" sx={{ mb: 1 }}>{t("per100g")}</Typography>

                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ gap: 0.8 }}>
                      <MacroBadge colorType="fat">{t("fatGrams", { value: per100.fat ?? 0 })}</MacroBadge>
                      <MacroBadge colorType="carb">{t("carbGrams", { value: per100.carbs ?? 0 })}</MacroBadge>
                      <MacroBadge colorType="protein">{t("proteinGrams", { value: per100.protein ?? 0 })}</MacroBadge>
                      <MacroBadge colorType="fiber">{t("fiberGrams", { value: per100.fiber ?? 0 })}</MacroBadge>
                      <MacroBadge colorType="kcal">{t("kcalValue", { value: per100.calories ?? 0 })}</MacroBadge>
                    </Stack>
                  </Box>

                     <IconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFood(food); 
                    }}
                    sx={{ 
                      width: 40, 
                      height: 40, 
                      borderRadius: "50%", 
                      bgcolor: isChosen ? theme.palette.primary.main : alpha(theme.palette.primary.main, 0.1), 
                      color: isChosen ? theme.palette.text.text5 : theme.palette.primary.main,
                      transition: "all 0.2s ease-in-out",
                      "&:hover": {
                        bgcolor: theme.palette.primary.main,
                        color:  theme.palette.text.text5 ,
                      }
                    }}
                  >
                    <AddIcon sx={{ fontSize: 22 }} />
                  </IconButton>
                </FoodItemCard>
              );
            })}
          </Stack>





          {/* حقل كمية حرة (غرام) + حساب حي - بس لما الصنف من الباك اند الحقيقي */}
          {selectedFood?.per_100g && (
            <Stack spacing={1.5} sx={{ pt: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
              <Typography variant="caption" fontWeight="bold" color="text.text3">
                {t("quantityGrams")}
              </Typography>
              <TextField
                type="number"
                size="small"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                inputProps={{ min: "1", step: "1" }}
                sx={{ maxWidth: "140px" }}
              />
              {livePortion && (
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ gap: 0.8 }}>
                  <MacroBadge colorType="fat">{t("fatGrams", { value: livePortion.fat })}</MacroBadge>
                  <MacroBadge colorType="carb">{t("carbGrams", { value: livePortion.carb })}</MacroBadge>
                  <MacroBadge colorType="protein">{t("proteinGrams", { value: livePortion.protein })}</MacroBadge>
                  <MacroBadge colorType="fiber">{t("fiberGrams", { value: livePortion.fiber })}</MacroBadge>
                  <MacroBadge colorType="kcal">{t("kcalValue", { value: livePortion.kcal })}</MacroBadge>
                </Stack>
              )}
            </Stack>
          )}

          {/* خيارات تكرار الطعام على الأيام والأسابيع  */}
          {selectedFood && (
            <Stack spacing={2} sx={{ pt: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="caption" fontWeight="bold" color="text.text3">{t("repeatOnDays")}</Typography>
                  <Button size="small" onClick={() => setSelectedDays([1,2,3,4,5,6,7])} sx={{ fontSize: "0.7rem", py: 0, textTransform: "none" }}>{t("selectAllDays")}</Button>
                </Stack>

     <Stack direction="row" spacing={0.6} justifyContent="space-between">
                  {[1,2,3,4,5,6,7].map(d => (
                    <Button 
                      key={d} 
                      size="small" 
                      variant={selectedDays.includes(d) ? "contained" : "outlined"}
                      onClick={() => toggleDay(d)}
                      sx={{ minWidth: "32px", height: "32px", p: 0, borderRadius: "8px", fontSize: "0.75rem", fontWeight: "bold" }}
                    >
                      D{d}
                    </Button>
                  ))}
                </Stack>
              </Box>

              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="caption" fontWeight="bold" color="text.text3">{t("repeatOnWeeks")}</Typography>
                  <Button size="small" onClick={() => setSelectedWeeks([1,2,3,4])} sx={{ fontSize: "0.7rem", py: 0, textTransform: "none" }}>{t("selectAllWeeks")}</Button>
                </Stack>





                 <Stack direction="row" spacing={0.8} sx={{ overflowX: "auto" }}>
                  {[1,2,3,4].map(w => (
                    <Button 
                      key={w} 
                      size="small" 
                      variant={selectedWeeks.includes(w) ? "contained" : "outlined"}
                      onClick={() => toggleWeek(w)}
                      sx={{ minWidth: "45px", height: "32px", p: 0, borderRadius: "8px", fontSize: "0.75rem", fontWeight: "bold" }}
                    >
                      W{w}
                    </Button>
                  ))}
                </Stack>
              </Box>

              <Button 
                variant="contained" 
                fullWidth 
                onClick={handleConfirmAdd}
                sx={{ borderRadius: "12px", textTransform: "none", fontWeight: "bold", mt: 1 }}
              >
                {t("addToProgram", { name: selectedFood.name })}
              </Button>
            </Stack>
          )}

        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default AddFoodModal;