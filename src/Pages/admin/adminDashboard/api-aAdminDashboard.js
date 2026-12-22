import { apiOrigin } from "./../../../utils/origins";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../utils/auth";

const BACKEND_URL = apiOrigin;

// ============================================================================
// جلب داشبورد الأدمن من الباك اند الحقيقي - GET /api/admin/dashboard/ (AdminDashboardView، IsAdmin)
// ============================================================================
export const fetchAdminDashboardFromBackend = async () => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/admin/dashboard/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

// المحول (adapter): استجابة AdminDashboardSerializer الحقيقية
//   { total_users, total_coaches, total_players, active_subscriptions,
//     waiting_certificates, user_growth: [{ month: "2026-03", new_users: 12 }, ...] }
// لنفس شكل { stats, chartData } يلي AdminDashboard.jsx مبني عليه أصلاً.
export const mapBackendAdminDashboardToLegacyShape = (apiResponse) => {
  if (!apiResponse) return { stats: null, chartData: [] };
  return {
    stats: {
      totalUsers: apiResponse.total_users,
      coaches: apiResponse.total_coaches,
      players: apiResponse.total_players,
      pendingVerification: apiResponse.waiting_certificates,
      activeSubscriptions: apiResponse.active_subscriptions,
    },
    chartData: (apiResponse.user_growth || []).map((item) => ({
      time: item.month,
      users: item.new_users,
    })),
  };
};