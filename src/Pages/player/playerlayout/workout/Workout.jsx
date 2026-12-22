import React, { useState, useEffect, useCallback } from "react";
import { Box, Typography, Card, styled, alpha, useTheme } from "@mui/material";
import { useOutletContext } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { fetchWorkoutProfileFromBackend, mapBackendWorkoutProfileToLegacyShape } from "./api-Workout";
import EventNoteIcon from '@mui/icons-material/EventNote';
import WorkoutOverview from "./WorkoutOverview";
import ActiveWorkoutSession from "./ActiveWorkoutSession";




const EmptyStateCard = styled(Card)(({ theme }) => ({
  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
  padding: theme.spacing(8, 4), textAlign: 'center', maxWidth: '600px', margin: '100px auto',
  backgroundColor: theme.palette.background.paper, boxShadow: theme.palette.boxShadow.MuiCard,
  borderRadius: '24px', border: `1px solid ${theme.palette.divider}`,
}));



const Workout = () => {
  const { t } = useTranslation("translation", { keyPrefix: "workout" });
  const { playerProfileId } = useOutletContext();
  const [program, setProgram] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState("1");
  const [activeDay, setActiveDay] = useState(null);
const theme = useTheme ()

  const loadWorkoutProfile = useCallback(async () => {
    if (!playerProfileId) return;
    const apiResponse = await fetchWorkoutProfileFromBackend(playerProfileId);
    const mapped = mapBackendWorkoutProfileToLegacyShape(apiResponse, playerProfileId);
    setProgram(mapped.program);
    setLogs(mapped.logs);
    setLoading(false);
  }, [playerProfileId]);

  useEffect(() => {
    loadWorkoutProfile();
  }, [loadWorkoutProfile]);










  if (loading) return null;

  if (!program) {
    return (
      <Box sx={{ p: 4, minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
        <EmptyStateCard>
          <Box sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), p: 3, borderRadius: '50%', mb: 3 }}>
            <EventNoteIcon sx={{ fontSize: 60, color: theme.palette.primary.main, }} />
          </Box>
          <Typography variant="h5" sx={{ color: "text.text1", fontWeight: 800, mb: 2 }}>{t("comingSoonTitle")}</Typography>
          <Typography sx={{ color: "text.text3", maxWidth: '400px' }}>{t("comingSoonSub")}</Typography>
        </EmptyStateCard>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>



























      {!activeDay ? (
        <WorkoutOverview
          program={program}
          logs={logs}
          selectedWeek={selectedWeek}
          setSelectedWeek={setSelectedWeek}
          onStartWorkout={(day) => setActiveDay(day)}
        />
      ) : (
        <ActiveWorkoutSession
          activeDay={activeDay}
          logs={logs}
        selectedWeek={selectedWeek}
          onBack={() => setActiveDay(null)}
          onFinish={() => {
            setActiveDay(null);
            loadWorkoutProfile(); // إعادة تحميل البيانات الحقيقية من الباك اند بعد الحفظ
          }}
        />
      )}
    </Box>
  );
};

export default Workout;