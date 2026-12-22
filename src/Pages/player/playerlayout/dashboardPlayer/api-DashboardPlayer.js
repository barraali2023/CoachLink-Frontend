import { apiOrigin } from "./../../../../utils/origins";
import axios from "axios";
import data from "../../../../data/db-backend.json";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

export const getDashboardData = (userId) => {
  const players = JSON.parse(localStorage.getItem("players_storage")) || data.player_data;
  const coaches = JSON.parse(localStorage.getItem("coaches_storage")) || data.coaches_data;
  const users = JSON.parse(localStorage.getItem("users_storage")) || data.users;
   const subscriptions = JSON.parse(localStorage.getItem("subscriptions_storage")) || data.subscriptions;

// العثور على اللاعب الحالي من سجل اللاعبين
  const currentPlayer = players.find(p => Number(p.userId) === Number(userId));
//  العثور على المدرب
  const currentCoach = coaches.find(c => Number(c.id) === Number(currentPlayer?.coachId));
  const coachUser = users.find(u => Number(u.id) === Number(currentCoach?.userId));
// العثور على اشتراك هذا اللاعب (لجلب اسم الباقة والمدة المتبقية)
  const subscription = subscriptions.find(s => Number(s.playerId) === Number(currentPlayer?.id));
// جلب اسم الباقة من قائمة باقات المدرب
 const activePackage = currentCoach?.packages?.find(p => Number(p.id) === Number(subscription?.packageId));


  return { currentPlayer, 
    currentCoach, 
    coachUser, 
    subscription,
    packageName: activePackage?.name || "No Plan"  };
};
// ============================================================================
// جلب داشبورت اللاعب من الباك اند (Stub حالياً - بدون أي اتصال حقيقي)
// ============================================================================
// TODO(backend): لما يجهز الربط الفعلي، استبدل جسم الدالة تحت بطلب axios/fetch
// حقيقي: GET /api/player/dashboard/   (PlayerDashboardView - محمية بـ IsPlayer،
// بترجع بيانات اللاعب المسجل دخولو حالياً بس، ما بتاخد player_id بالمسار).
export const fetchPlayerDashboardFromBackend = async () => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/player/dashboard/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

// المحول (adapter) بيحوّل شكل استجابة PlayerDashboardView الحقيقي:
//   { coach_name, coach_image, coach_id, package_name, days_left,
//     target_kcal, consumed_kcal, latest_weight_kg,
//     weight_logs: [ { id, weight_kg, date_day } ] }
// لنفس شكل getDashboardData()/nutritionStats/dynamicChartData القديم يلي
// DashboardPlayer.jsx مبني عليه أصلاً - هيك ما بدنا نغيّر منطق العرض بالشاشة،
// بس نمرر ناتج المحوّل هاد بدل البيانات المحلية.
export const mapBackendDashboardToLegacyShape = (apiResponse) => {
  if (!apiResponse) return null;

  const weightLogs = apiResponse.weight_logs || [];
  // عكس الترتيب (الباك اند بيرجعهن الأحدث أولاً، بينما المخطط البياني
  // محتاجهن من الأقدم للأحدث - نفس نمط getWeightLogs() القديم بالضبط)
  const dynamicChartData = [...weightLogs].reverse().map((log) => ({
    v: parseFloat(log.weight_kg),
  }));

  return {
    playerProfileId: apiResponse.player_profile_id,
    coachUser: apiResponse.coach_name
      ? { full_name: apiResponse.coach_name, image: apiResponse.coach_image }
      : null,
    currentCoach: apiResponse.coach_id ? { id: apiResponse.coach_id } : null,
    // coach_user_id (User.id الحقيقي تبع الكوتش) - لازم لشاشة المراسلة
    // (SendMessageView.receiver_id بده User.id مش CoachProfile.id)
    coachUserId: apiResponse.coach_user_id ?? null,
    packageName: apiResponse.package_name,
    subscription: { daysLeft: apiResponse.days_left },
    nutritionStats: {
      consumedKcal: parseFloat(apiResponse.consumed_kcal) || 0,
      targetKcal: parseFloat(apiResponse.target_kcal) || 0,
    },
    latestWeight: apiResponse.latest_weight_kg != null
      ? parseFloat(apiResponse.latest_weight_kg).toFixed(1)
      : null,
    dynamicChartData,
  };
};