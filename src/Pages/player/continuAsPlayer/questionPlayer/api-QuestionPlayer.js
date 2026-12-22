import { apiOrigin } from "./../../../../utils/origins";
// api-QuestionPlayer.js
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// إرسال بيانات الاستبيان الرياضي للاعب (فورمة "What is your main goal?")
// TODO(backend): PATCH /api/player/fitnes/  (PlayerFitnessProfileViews، IsPlayer فقط)
// body مطابق حرفياً لأسماء حقول formData (goal بدل mainGoal بس):
//   { goal, weight, height, trainingExperience, healthStatus, hasInjuries, injuryDetails }
export const sendPlayerFitnessProfileToBackend = async (formData) => {
  const body = {
    goal: formData.mainGoal,
    weight: formData.weight,
    height: formData.height,
    trainingExperience: formData.trainingExperience,
    healthStatus: formData.healthStatus,
    hasInjuries: formData.hasInjuries,
    injuryDetails: formData.hasInjuries ? formData.injuryDetails : "",
  };

  try {
    await axios.patch(`${BACKEND_URL}/api/player/fitnes/`, body, {
      headers: authHeader(),
    });
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return false;
  }
};
