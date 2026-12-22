import { apiOrigin } from "./../../../../utils/origins";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// ============================================================================
// جلب داشبورت الكوتش من الباك اند (Stub حالياً - بدون أي اتصال حقيقي)
// ============================================================================
// TODO(backend): لما يجهز الربط الفعلي، استبدل جسم الدالة تحت بطلب axios/fetch
// حقيقي: GET /api/coach/dashboard/  (CoachDashboardView، محمية بـ IsVerifiedCoach)
export const fetchCoachDashboardFromBackend = async () => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/coach/dashboard/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

// المحول (adapter): استجابة CoachDashboardView الحقيقية
//   { full_name, status, totalplayer, activeplayer, expiring_soon, revenue,
//     recent_activity: [{type, player_name, player_image, message, timestamp}] }
// لنفس شكل {fullCoach, stats, recentActivity} القديم يلي DashboardCoach.jsx
// مبني عليه - هيك ما بدنا نغيّر منطق العرض بالشاشة إطلاقاً. لاحظ: الباك
// اند بيرجع الأربعة مصادر كاملة (بعكس الموك يلي بس مصدرين متوفرين).
export const mapBackendCoachDashboardToLegacyShape = (apiResponse) => {
  if (!apiResponse) return null;

  return {
    fullCoach: { full_name: apiResponse.full_name, status: apiResponse.status },
    stats: {
      total: apiResponse.totalplayer,
      active: apiResponse.activeplayer,
      expiringSoon: apiResponse.expiring_soon,
      revenue: parseFloat(apiResponse.revenue) || 0,
    },
    recentActivity: (apiResponse.recent_activity || []).map((a) => ({
      type: a.type,
      name: a.player_name,
      image: a.player_image,
      message: a.message,
      timestamp: a.timestamp,
    })),
  };
};
