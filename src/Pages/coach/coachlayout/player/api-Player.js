import { apiOrigin } from "./../../../../utils/origins";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// 🟢 دالة ذكية لحساب وتقدير الأيام المتبقية ديناميكياً للاعب الجديد النشط
const calculateDaysLeft = (sub) => {
  if (sub.daysLeft !== undefined && sub.daysLeft !== null && Number(sub.daysLeft) !== 0) {
    return Number(sub.daysLeft);
  }

  // أ) حساب الأيام المتبقية بناءً على تاريخ النهاية end_date إن وجد
  if (sub.end_date) {
    const end = new Date(sub.end_date);
    const today = new Date();
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }

  // ب) تقدير الأيام بناءً على مدة باقة الاشتراك المشتراة (مثلاً: 1 Month تعطي 30 يوماً)
  if (sub.duration) {
    const durationStr = String(sub.duration).toLowerCase();
    if (durationStr.includes("1") || durationStr.includes("one") || durationStr.includes("month")) return 30;
    if (durationStr.includes("2") || durationStr.includes("two")) return 60;
    if (durationStr.includes("3") || durationStr.includes("three")) return 90;
  }

  return 30; // القيمة الافتراضية لأي مشترك جديد نشط
};



// ============================================================================
// جلب لاعبي الكوتش من الباك اند الحقيقي - GET /api/coach/my-players/
// (CoachMyPlayers، IsVerifiedCoach فقط)
// ============================================================================
export const fetchMyPlayersFromBackend = async () => {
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

// المحول (adapter): استجابة CoachMyPlayers الحقيقية
//   { coach_id, statistics: { totalplayer, activeplayer,
//       new_players_this_month, expired_subscriptions },
//     players_cards: [ { player, image_profile_url, full_name, goal,
//       start_date, end_date, status } ] }
// (coach_id أضيف 2026-08-16 لسد فجوة كانت موجودة - راجع users/views/
// coach_views.py، CoachMyPlayers.get بالباك اند)
// لنفس شكل { detailedPlayers, stats, coachId } يلي Player.jsx مبني عليه أصلاً
// (كان اسمو موك getDetailedPlayersAndStats قبل الربط) - بفرق تسمية واحد
// متعمد ومهم (اقرأ تحت).
//
// ⚠️ playerProfileId مش userId: بالموك القديم، حقل userId كان فعلياً
// User.id (حساب المستخدم العام). بالباك اند الحقيقي، card.player هو
// PlayerProfile.id (سجل اللاعب الرياضي) - نوع مختلف تماماً، حسب
// CoachPlayerCardSerializer. تأكدنا (من وثائق /api/player/profile-overview/
// بملف Postman): "pk = PlayerProfile.id" - يعني هاي بالضبط القيمة
// الصحيحة يلي المفروض تنبعت لصفحة بروفايل اللاعب، فسميناها بالاسم
// الصحيح بدل ما نكرر تسمية userId المضلّلة.
//
// **مهم وقت الربط الفعلي بـ Player.jsx**: لازم تبدّل كل استخدام
// لـ player.userId (بمكانين: handleViewProfile وsubscriptionPlans) ليصير
// player.playerProfileId بدلها - وإلا رح تبعت User.id لصفحة بتتوقع
// PlayerProfile.id وينكسر التنقل. راجعنا التعليقات مكان الاستخدام
// بـ Player.jsx نفسها (دوّرها).
//
// daysLeft بتنحسب محلياً بنفس calculateDaysLeft() فوق (start_date/end_date
// موجودين بالاستجابة الحقيقية، نفس الحقول يلي الدالة أصلاً بتتوقعها).
export const mapBackendMyPlayersToLegacyShape = (apiResponse) => {
  if (!apiResponse) return { detailedPlayers: [], stats: { total: 0, active: 0, expired: 0 }, coachId: null };

  const cards = apiResponse.players_cards || [];
  const stats = apiResponse.statistics || {};

  const detailedPlayers = cards.map((card) => ({
    playerProfileId: card.player, // = PlayerProfile.id - مش userId! (راجع التعليق فوق)
    name: card.full_name,
    image: card.image_profile_url,
    goal: card.goal || "General Fitness",
    daysLeft: calculateDaysLeft({ end_date: card.end_date }),
    status: card.status,
  }));

  return {
    detailedPlayers,
    stats: {
      total: stats.totalplayer ?? 0,
      active: stats.activeplayer ?? 0,
      expired: stats.expired_subscriptions ?? 0,
    },
    coachId: apiResponse.coach_id ?? null,
  };
};