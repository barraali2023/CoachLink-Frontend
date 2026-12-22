import { apiOrigin } from "./../../../../../../utils/origins";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// إرسال تقييم الكوتش للباك اند - POST /api/player/rate-coach/ (PlayerRateCoachView،
// IsPlayer + IsActivePlayerOfCoach - الباك اند بيتحقق من الاشتراك النشط
// تلقائياً قبل ما يوصل لأي كود، ما في داعي نتحقق منه هون بالفرونت).
// body: { coachId, rating } - بدون comment (الموديل CoachRating ما عندو
// حقل نصي أصلاً، وحقل التعليق انلغى بالكامل من RaitingAndReviews.jsx).
export const sendCoachRatingToBackend = async (payload) => {
  try {
    await axios.post(`${BACKEND_URL}/api/player/rate-coach/`, payload, {
      headers: authHeader(),
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, message: getApiErrorMessage(error, "Failed to submit your rating. Please try again.") };
  }
};























