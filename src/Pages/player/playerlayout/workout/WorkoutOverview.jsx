import React, { useMemo } from "react";

import {
  Box,
  Typography,
  Card,
  Button,
  Stack,
  alpha,
  styled,
  LinearProgress,
  useTheme,
} from "@mui/material";
import { computeWorkoutDayStatuses } from "./api-Workout";
import { useTranslation } from "react-i18next";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LocalCafeIcon from "@mui/icons-material/LocalCafe";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";

const DayCard = styled(Card)(({ theme, status }) => ({
  padding: theme.spacing(3),
  borderRadius: "20px",
  width: "30%",
  textAlign: "center",
  backgroundColor: theme.palette.background.paper,
  border:
    status === "completed"
      ? `2px solid ${theme.palette.aprove}`
      : `1px solid ${theme.palette.divider}`,
  boxShadow: theme.palette.boxShadow.MuiCard,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "stretch",

  minHeight: "200px",
  transition: "0.3s",
}));

const WeekTab = styled(Button)(({ theme, active }) => ({
  borderRadius: "12px",
  padding: "8px 24px",
  textTransform: "none",
  fontWeight: "bold",
  backgroundColor: active
    ? theme.palette.primary.main
    : alpha(theme.palette.primary.main, 0.08),
  color: active ? "#fff" : theme.palette.text.text2,
  "&:hover": { backgroundColor: theme.palette.primary.main },
}));

const WorkoutOverview = ({
  program,
  logs,
  selectedWeek,
  setSelectedWeek,
  onStartWorkout,
}) => {
  const theme = useTheme();
  const { t } = useTranslation("translation", { keyPrefix: "workout" });

  // حالة كل يوم (rest/planned/continue/complete/grace_used/truant) محسوبة
  // حقيقياً من البرنامج + السجلات الفعلية القادمة من الباك اند
  const dayStatusMap = useMemo(
    () => computeWorkoutDayStatuses(program, logs),
    [program, logs]
  );

  const daysInWeek = program.schedule[selectedWeek] || [];


// حساب التقدم الإجمالي الفعلي للخطة بالكامل (عبر كافة الأسابيع مع استثناء أيام الراحة)
 const { totalWorkoutDays, completedWorkoutDays } = useMemo(() => {
    let total = 0;
    let completed = 0;

    // تصفح كافة أسابيع البرنامج التدريبي بالكامل
    Object.keys(program.schedule).forEach((weekNum) => {
      const weekDays = program.schedule[weekNum] || [];

      weekDays.forEach((day) => {
        const isRest = day.items.length === 0 || (day.items.length === 1 && day.items[0].name === "Rest");

        // نحسب فقط الأيام التي تحتوي على تمارين فعلية (نستثني أيام الراحة)
        if (!isRest && day.items.length > 0) {
          total++; // زيادة عداد الأيام الفعلية بالخطة كلها

          // فحص هل أكمل اللاعب هذا اليوم فعلياً (محسوبة من سجلات الباك اند)؟
          if (dayStatusMap[`${weekNum}-${day.id}`] === "complete") {
            completed++;
          }
        }
      });
    });

 return { totalWorkoutDays: total, completedWorkoutDays: completed };
  }, [program.schedule, dayStatusMap]);




 // حساب النسبة المئوية الإجمالية للخطة التدريبية كاملة
  const progressPercent = totalWorkoutDays > 0 
    ? Math.round((completedWorkoutDays / totalWorkoutDays) * 100) 
    : 0;

  return (
    <Box
      sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 3 }}
    >
      {/* 1. قسم التقدم العلوي */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
          mb: 1,
        }}
      >
        <Box>
          <Typography
            variant="overline"
            sx={{ color: "text.text3", fontWeight: "bold" }}
          >
            {t("currentProgress")}
          </Typography>
          <Typography
            variant="h4"
            sx={{ color: "text.text1", fontWeight: 800 }}
          >
            {progressPercent}%
            <Typography
              component="span"
              variant="h6"
              sx={{ color: "text.text3" }}
            >
              {" "}
              {t("complete")}
            </Typography>
          </Typography>
        </Box>
        <Box sx={{ width: "300px" }}>
          <LinearProgress
            variant="determinate"
            value={progressPercent}
            sx={{ height: 8, borderRadius: 5 }}
          />
        </Box>
      </Box>

      {/* 2. أزرار الأسابيع */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          mb: 2,
          overflowX: "auto",
          pb: 1,
          width: "100%",
        }}
      >
        {Object.keys(program.schedule).map((week) => (
          <WeekTab
            key={week}
            active={selectedWeek === week}
            onClick={() => setSelectedWeek(week)}
          >
            {t("week", { num: week })}
          </WeekTab>
        ))}
      </Box>

      {/* 3. كروت الأيام */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 4, width: "100%" }}>
        {daysInWeek.map((day) => {
          const rawStatus = dayStatusMap[`${selectedWeek}-${day.id}`];
          const currentStatus =
            rawStatus === "complete"
              ? "completed"
              : rawStatus === "continue" || rawStatus === "grace_used" || rawStatus === "truant"
              ? "in-progress"
              : undefined;

          const isRest = day.items.length === 0 || (day.items.length === 1 && day.items[0].name === "Rest");

          return (
            <DayCard key={day.id} status={currentStatus}>
              {currentStatus === "completed" ? (
                // --- شكل التمرين عند الاكتمال ---
                <Stack alignItems="center" spacing={1}>
                  <Box
                    sx={{
                      bgcolor: alpha(theme.palette.aprove, 0.1),
                      borderRadius: "50%",
                      display: "flex",
                      width: "60px",
                      height: "60px",
                      justifyContent: "center",
                      alignItems: "center",
                      alignSelf: "center", // يمنع تمدد الدائرة أفقياً ويجبرها على البقاء كدائرة كاملة
                      flexShrink: 0, //  يمنع انكماش الدائرة

                      mx: "auto",
                    }}
                  >
                    <CheckCircleIcon
                      sx={{ color: theme.palette.aprove, fontSize: 40 }}
                    />
                  </Box>
                  <Typography
                    variant="h6"
                    sx={{ color: "text.text1", fontWeight: 700 }}
                  >
                    {day.title}
                  </Typography>
                  <Typography
                    variant="button"
                    sx={{
                      color: theme.palette.aprove,
                      fontWeight: 800,
                      letterSpacing: 1,
                    }}
                  >
                    {t("completed")}
                  </Typography>
                </Stack>
              ) : isRest ? (
                // --كارت يوم الراحة   ---
                <Box
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    minHeight: "150px",
                    alignItems: "stretch",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      width: "100%",
                      mb: 1,
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{ color: "text.text1", fontWeight: 800 }}
                    >
                      {day.title} ({t("restSuffix")})
                    </Typography>
                    <LocalCafeIcon sx={{ color: "text.text3", fontSize: 22 }} />
                  </Box>

                  <Typography
                    variant="body2"
                    sx={{ color: "text.text3", mb: 3, textAlign: "left" }}
                  >
                    {t("restDesc")}
                  </Typography>

                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    sx={{
                      mt: "auto",
                      pt: 1,
                      borderTop: `1px solid ${theme.palette.divider}`,
                      width: "100%",
                    }}
                  >
                    <InfoOutlinedIcon
                      sx={{ color: "text.text4", fontSize: 16 }}
                    />
                    <Typography
                      variant="caption"
                      sx={{ color: "text.text4", fontWeight: "bold" }}
                    >
                      {t("restEssential")}
                    </Typography>
                  </Stack>
                </Box>
              ) : (
                // --- شكل التمرين عند عدم البدء أو البدء الجزئي ---
                <Box
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    minHeight: "150px",
                    alignItems: "stretch",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      width: "100%",
                      mb: 1,
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        color: "text.text1",
                        fontWeight: 800,
                        mb: 1,
                        textAlign: "left",
                      }}
                    >
                      {day.title}
                    </Typography>

                    <FitnessCenterIcon
                      sx={{ color: "text.text2", fontSize: 20 }}
                    />
                  </Box>

                  <Typography
                    variant="body2"
                    sx={{ color: "text.text3", mb: 3, textAlign: "left" }}
                  >
                    {t("exercises", { count: day.items.length })}
                  </Typography>

                  <Button
                    variant="contained"
                    fullWidth
                    disabled={day.items.length === 0}
                    sx={{
                      borderRadius: "12px",
                      height: "45px",
                      fontWeight: "bold",
                      textTransform: "none",
                      bgcolor:
                        currentStatus === "in-progress"
                          ? theme.palette.pending
                          : "primary.main",
                      "&:hover": {
                        bgcolor:
                          currentStatus === "in-progress"
                            ? theme.palette.pending
                            : "primary.main",
                        opacity: 0.9,
                      },
                    }}
                    onClick={() => onStartWorkout(day)}
                  >
                    {currentStatus === "in-progress"
                      ? t("continueWorkout")
                      : t("startWorkout")}
                  </Button>
                </Box>
              )}
            </DayCard>
          );
        })}
      </Box>
    </Box>
  );
};

export default WorkoutOverview;
