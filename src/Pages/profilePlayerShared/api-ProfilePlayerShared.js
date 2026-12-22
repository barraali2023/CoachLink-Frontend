import { apiOrigin } from "./../../utils/origins";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../utils/auth";

const BACKEND_URL = apiOrigin;

// ============================================================================
// جلب "نظرة عامة" على بروفايل اللاعب من الباك اند (Stub حالياً - بدون أي
// اتصال حقيقي) - تيوب البروفايل + الهيدر الثابت (ProfilePlayerShared.jsx)
// ============================================================================
// TODO(backend): لما يجهز الربط الفعلي، استبدل جسم الدالة تحت بطلب axios/fetch
// حقيقي: GET /api/player/profile-overview/<player_id>/  (PlayerProfileOverviewView)
// وحط هون بس رابط الـ endpoint - مرر النتيجة على mapBackendProfileOverviewToLegacyShape
// تحت، والباقي (ProfilePlayerShared.jsx، ProfileTab.jsx) بيشتغل بدون أي تعديل إضافي.
export const fetchPlayerProfileOverviewFromBackend = async (playerId) => {
  try {
    const response = await axios.get(
      `${apiOrigin}/api/player/profile-overview/${playerId}/`,
      { headers: authHeader() }
    );
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

// المحول (adapter) بيحوّل شكل استجابة PlayerProfileOverviewView الحقيقي
// (name, image, bio, coach_name, plan_name, age, height_cm, weight_kg,
// weight_change_kg, training_age_years, goal, health_status, has_injuries,
// injury_details, active_workout_name, total_weeks_count, completed_weeks_count,
// workout_progress_percent, active_nutrition_name, active_nutrition_kcal,
// carbs_percent, protein_percent, fat_percent) لنفس شكل getPlayerProfileDetails()
// القديم يلي ProfilePlayerShared.jsx وProfileTab.jsx مبنيين عليه أصلاً.
// playerId/userId لازم يترسلو من الكولر (مش موجودين باستجابة الباك اند
// نفسها - الـ endpoint بياخد pk بالمسار أصلاً فما داعي يرجعو بالـ body).
// weight_kg/weight_change_kg/active_nutrition_kcal بترجع كـ string من
// الباك اند (DecimalField) - لهيك parseFloat على كل وحدة منهم.
export const mapBackendProfileOverviewToLegacyShape = (apiResponse, playerId, userId = playerId) => {
  if (!apiResponse) return null;

  const changeNum = apiResponse.weight_change_kg != null ? parseFloat(apiResponse.weight_change_kg) : 0;
  let weightChange = "0.0 kg ";
  if (changeNum > 0) weightChange = `+${changeNum.toFixed(1)} kg `;
  else if (changeNum < 0) weightChange = `${changeNum.toFixed(1)} kg `;

  return {
    userId,
    id: playerId,
    name: apiResponse.name,
    image: apiResponse.image || "",
    bio: apiResponse.bio || null,
    age: apiResponse.age,
    height: apiResponse.height_cm,
    weight: apiResponse.weight_kg != null ? parseFloat(apiResponse.weight_kg).toFixed(1) : "0.0",
    weightChange,
    trainingAge: apiResponse.training_age_years,
    goal: apiResponse.goal,
    healthStatus: apiResponse.health_status,
    hasInjuries: apiResponse.has_injuries,
    injuryDetails: apiResponse.injury_details,
    coachName: apiResponse.coach_name,
    planName: apiResponse.plan_name,
    totalWeeksCount: apiResponse.total_weeks_count,
    completedWeeksCount: apiResponse.completed_weeks_count,
    workoutProgressPercent: apiResponse.workout_progress_percent,
    activeWorkoutName: apiResponse.active_workout_name || "No active workout plan",
    activeNutritionName: apiResponse.active_nutrition_name || "No active nutrition plan",
    activeNutritionKcal: apiResponse.active_nutrition_kcal != null ? parseFloat(apiResponse.active_nutrition_kcal) : null,
    carbsPercent: apiResponse.carbs_percent,
    proteinPercent: apiResponse.protein_percent,
    fatPercent: apiResponse.fat_percent,
  };
};

// ============================================================================
// إرسال/جلب الوزن من الباك اند - POST /api/health-log/weight-log/ (LogWeightView، IsPlayer)
// ============================================================================
// body: { weight_kg }  (نفس شكل DailyPhysicalHealthSerializer.Meta.fields)
export const sendWeightLogToBackend = async (payload) => {
  try {
    await axios.post(`${BACKEND_URL}/api/health-log/weight-log/`, payload, {
      headers: authHeader(),
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, message: getApiErrorMessage(error, "Failed to save your weight. Please try again.") };
  }
};

// المحول (adapter) بيحوّل شكل استجابة WeightProfileView الحقيقي:
//   { weight_goal_kg, logs: [ { id, weight_kg, date_day } ] }
// لنفس شكل القديم يلي WeightTab.jsx مبني عليه: array من
// { id, weight, change, isLoss, notes, date }. الحقول
// change/isLoss مش موجودة بالباك اند - بنحسبها هون بمقارنة كل سجل بيلي قبلو
// زمنياً (logs مرتبة الأحدث أولاً - نفس الترتيب يلي الشاشات متوقعاه).
export const mapBackendWeightProfileToLegacyShape = (apiResponse) => {
  const apiLogs = apiResponse?.logs || [];

  const logs = apiLogs.map((log, index) => {
    const currentW = parseFloat(log.weight_kg);
    const olderLog = apiLogs[index + 1]; // السجل الأقدم يلي بعدو بالمصفوفة
    const olderW = olderLog ? parseFloat(olderLog.weight_kg) : currentW;
    const diff = currentW - olderW;

    return {
      id: log.id,
      weight: currentW.toFixed(1),
      change: diff > 0 ? `+${diff.toFixed(1)} kg` : `${diff.toFixed(1)} kg`,
      isLoss: diff <= 0,
      notes: "",
      date: new Date(log.date_day).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };
  });

  return { weightGoalKg: apiResponse?.weight_goal_kg ?? null, logs };
};

// جلب بروفايل الوزن من الباك اند (Stub حالياً - بدون أي اتصال حقيقي)
// TODO(backend): لما يجهز الربط الفعلي، استبدل جسم الدالة تحت بطلب axios/fetch حقيقي:
//   GET /api/health-log/weight-tap/<player_id>/   (WeightProfileView)
// وحط هون بس رابط الـ endpoint - مرر النتيجة على mapBackendWeightProfileToLegacyShape
// فوق، والباقي (WeightTab.jsx، DashboardPlayer.jsx) بيشتغل بدون أي تعديل إضافي.
export const fetchWeightProfileFromBackend = async (playerId) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/health-log/weight-tap/${playerId}/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

const defaultMeasurements = {
  date: "-- -- ----",
  chest: "0",
  waist: "0",
  hips: "0",
  biceps: "0",
  thighs: "0"
};

// ============================================================================
// إرسال قياسات الجسم للباك اند - POST /api/health-log/measurements-log/ (LogBodyMeasurementsView، IsPlayer)
// ============================================================================
// body: { measurements: [ { muscle_name, value_cm } ] }
// muscle_name القيم المتاحة بالباك اند مطابقة تماماً لأسماء حقول formData
// بـ LogMeasurementsModal.jsx (chest, waist, hips, biceps, thighs) - تحويل
// مباشر بدون أي Mapping إضافي.
export const sendBodyMeasurementsToBackend = async (formData) => {
  const payload = {
    measurements: Object.entries(formData).map(([muscle_name, value_cm]) => ({
      muscle_name,
      value_cm: parseFloat(value_cm),
    })),
  };
  try {
    await axios.post(`${BACKEND_URL}/api/health-log/measurements-log/`, payload, {
      headers: authHeader(),
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, message: getApiErrorMessage(error, "Failed to save your measurements. Please try again.") };
  }
};

// المحول (adapter) بيحوّل شكل استجابة BodyMeasurementsProfileView الحقيقي:
//   { date, chest, waist, hips, biceps, thighs } - أصلاً نفس الشكل المسطّح
// يلي getLatestBodyMeasurements() القديمة بترجعه (الباك اند بيجمع آخر قيمة
// لكل عضلة لحالها ويرجعها مسطحة - راجع BodyMeasurementsProfileView). بس
// بنعمل تحويل بسيط للأرقام (الباك اند بيرجعهن كـ string من DecimalField)
// وتنسيق التاريخ.
export const mapBackendBodyMeasurementsToLegacyShape = (apiResponse) => {
  if (!apiResponse) return defaultMeasurements;

  const toNum = (v) => (v === null || v === undefined ? "0" : parseFloat(v).toFixed(1));

  return {
    date: apiResponse.date
      ? new Date(apiResponse.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : defaultMeasurements.date,
    chest: toNum(apiResponse.chest),
    waist: toNum(apiResponse.waist),
    hips: toNum(apiResponse.hips),
    biceps: toNum(apiResponse.biceps),
    thighs: toNum(apiResponse.thighs),
  };
};

// جلب بروفايل قياسات الجسم من الباك اند - GET /api/health-log/measurements-tap/<player_profile_id>/
export const fetchBodyMeasurementsProfileFromBackend = async (playerId) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/health-log/measurements-tap/${playerId}/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

