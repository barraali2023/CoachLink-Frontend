import { apiOrigin } from "./../../../../utils/origins";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

//  دالة تصفير وإرجاع حالة اليوم المكتمل للاعب إلى قيد التنفيذ (Pending) عند تعديل المدرب عليه
export const resetPlayerDayProgress = (selectedPlayer, weekId, dayId) => {
  if (!selectedPlayer || !weekId || !dayId) return;

  // إيجاد الـ userId الحقيقي للاعب لضمان تصفير المفتاح الصحيح progress_userId بالمتصفح
  const playersExtra = JSON.parse(localStorage.getItem("player_data_storage")) || [];
  const playerRecord = playersExtra.find(
    (p) => String(p.id) === String(selectedPlayer) || String(p.userId) === String(selectedPlayer)
  );
  const targetPlayerUserId = playerRecord ? playerRecord.userId : selectedPlayer;

  const progressKey = `progress_${targetPlayerUserId}`;
  const progress = JSON.parse(localStorage.getItem(progressKey)) || {};

  // إذا كان اليوم مسجلاً كـ مكتمل، نعيده تلقائياً لـ قيد التنفيذ (in-progress)
  if (progress[weekId] && progress[weekId][dayId]) {
    progress[weekId][dayId] = "in-progress"; // العودة للـ Pending
    localStorage.setItem(progressKey, JSON.stringify(progress));
  }
};


//  دالة لفحص حالة إنجاز اليوم للاعب الحالي (مكتمل، جاري، أو لم يبدأ) من اجل اذا كان مبتدا بتسحي يومساته او مكتمل لا يمكن للمدرب حذف التمرين 
export const checkPlayerDayProgress = (selectedPlayer, weekId, dayId) => {
  if (!selectedPlayer || !weekId || !dayId) return "not-started";

  // إيجاد الـ userId الحقيقي للاعب
  const playersExtra = JSON.parse(localStorage.getItem("player_data_storage")) || [];
  const playerRecord = playersExtra.find(
    (p) => String(p.id) === String(selectedPlayer) || String(p.userId) === String(selectedPlayer)
  );
  const targetPlayerUserId = playerRecord ? playerRecord.userId : selectedPlayer;

  const progressKey = `progress_${targetPlayerUserId}`;
  const progress = JSON.parse(localStorage.getItem(progressKey)) || {};

  // يرجع الحالة المسجلة (completed, in-progress) أو يرجع افتراضياً "لم يبدأ"
  return progress[weekId]?.[dayId] || "not-started";
};

// 3. إرسال البرنامج الكامل للباك اند - POST /api/programs/create/
// (CoachCreateProgramView، IsVerifiedCoach فقط). الشكل يلي بتستقبلو هاي
// الدالة (apiPayload) مطابق تماماً لـ CreateProgramSerializer بالباك اند
// (Django): { playerId, name, number_of_months, weeks: [...] }. الباك اند
// برفض الطلب (400) لو اللاعب المختار ما عندو اشتراك نشط مع هالكوتش
// بالتحديد - بترجع الرسالة عبر result.message لتنعرض للمستخدم مباشرة.
export const sendProgramToBackend = async (apiPayload) => {
  try {
    const response = await axios.post(`${BACKEND_URL}/api/programs/create/`, apiPayload, {
      headers: authHeader(),
    });
    return { ok: true, plan: response.data };
  } catch (error) {
    // 400 الأكثر شيوعاً هون: "اللاعب ما عندو اشتراك نشط مع هالكوتش" - لازم تنعرض حرفياً
    return { ok: false, message: getApiErrorMessage(error, "Failed to save the program. Please try again.") };
  }
};

// ============================================================================
// تعديل برنامج تدريبي موجود - GET/PATCH /api/programs/players/<player_id>/program/
// (CoachEditeProgame، IsVerifiedCoach). ⚠️ بعكس Create: هاد الرابط ما بيقبل
// number_of_months ولا playerId بالـ body (المدة ثابتة من أول إنشاء، وplayerId
// جاي من الـ URL أصلاً) - وما بيسمح بإضافة أسابيع جديدة، بس تعديل التمارين
// جوا الأسابيع/الأيام الموجودة (يرفض بـ 400 لو أي رقم أسبوع/يوم مش موجود
// أصلاً بالبرنامج).
export const fetchExistingProgramFromBackend = async (playerId) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/programs/players/${playerId}/program/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

export const sendProgramEditToBackend = async (playerId, apiPayload) => {
  try {
    const response = await axios.patch(`${BACKEND_URL}/api/programs/players/${playerId}/program/`, apiPayload, {
      headers: authHeader(),
    });
    return { ok: true, plan: response.data };
  } catch (error) {
    return { ok: false, message: getApiErrorMessage(error, "Failed to update the program. Please try again.") };
  }
};

// المحول المشترك: بيحوّل مصفوفة weeks (سواء من رد شاشة التعديل GET، يلي
// بيستخدم اسم youtubeLink مباشرة، أو من رد Create/Edit الكامل يلي بيستخدم
// video_url) لنفس شكل programWeeks المحلي يلي CreateProgram.jsx مبني عليه.
// كل تمرين بيحمل backendId (الـ id الحقيقي بقاعدة البيانات) منفصل عن id
// المستخدم كـ React key - عشان لما نبعت تعديل لاحق، نميّز التمارين الموجودة
// (لازم ترجع بنفس id الها) عن تمارين جديدة أضافها المدرب بهالجلسة (بلا id).
const mapExerciseFromApi = (ex) => ({
  id: ex.id,
  backendId: ex.id,
  api_id_exercise: ex.api_id_exercise,
  name: ex.name,
  sets: ex.sets,
  reps: ex.reps,
  weight: ex.weight,
  youtubeLink: ex.youtubeLink ?? ex.video_url ?? "",
});

export const mapBackendWeeksToLegacyShape = (apiWeeks) => {
  const weeks = {};
  (apiWeeks || []).forEach((week) => {
    weeks[week.number_week] = (week.days || [])
      .slice()
      .sort((a, b) => a.number_day - b.number_day)
      .map((day) => ({
        id: day.number_day,
        title: day.name_day || `Day ${day.number_day}`,
        items: (day.exercises || []).map(mapExerciseFromApi),
      }));
  });
  return weeks;
};

// المحول: رد GET (شاشة التعديل) - { has_plan, plan: { name, weeks } }
export const mapBackendExistingProgramToLegacyShape = (apiResponse) => {
  if (!apiResponse?.has_plan || !apiResponse?.plan) {
    return { hasPlan: false, programName: "", programWeeks: {} };
  }
  return {
    hasPlan: true,
    programName: apiResponse.plan.name || "",
    programWeeks: mapBackendWeeksToLegacyShape(apiResponse.plan.weeks),
  };
};

// ============================================================================
// جلب اللاعبين الفعليين المرتبطين بهالكوتش من الباك اند
// ============================================================================
// GET /api/coach/my-players/  (CoachMyPlayers، نفس الـ endpoint المستخدم
// بشاشة My Players - راجع Pages/coach/coachlayout/player/api-Player.js).
// هون بس محتاجين قائمة مبسّطة {id, name} للـ Select، فلترة على
// status==="active" بس (اللاعبين المنتهي اشتراكهم ما لازم يظهروا
// بخيارات إنشاء برنامج جديد).
export const fetchActivePlayersFromBackend = async () => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/coach/my-players/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

// المحول: نفس apiResponse.players_cards تبع CoachMyPlayers، بس مبسّط لشكل
// {id, name} يلي الـ Select هون بيحتاجه - id هون هو PlayerProfile.id
// (card.player)، بالضبط نفس القيمة يلي CreateProgramSerializer.playerId
// بالباك اند متوقعها (PrimaryKeyRelatedField على PlayerProfile) - يعني
// بلا حاجة لأي تحويل إضافي وقت الإرسال.
export const mapBackendActivePlayersToLegacyShape = (apiResponse) => {
  const cards = apiResponse?.players_cards || [];
  return cards
    .filter((card) => card.status === "active")
    .map((card) => ({
      id: card.player,
      name: card.full_name,
    }));
};