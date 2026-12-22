import { apiOrigin } from "./../../../../utils/origins";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// إرسال دعوة اللاعب من الباك اند الحقيقي
// POST /api/coach/invite-player/  (PlayerInvitationView، IsVerifiedCoach فقط)
// body: { email }  (نفس النص يلي المستخدم يكتبو بالمودال مباشرة، بدون تعديل)
// الباك اند بيبعت إيميل حقيقي للاعب المدعو.
export const sendPlayerInvitationToBackend = async (email) => {
  try {
    const response = await axios.post(
      `${BACKEND_URL}/api/coach/invite-player/`,
      { email },
      { headers: authHeader() }
    );
    return { success: true, message: response.data.message };
  } catch (error) {
    return { success: false, message: getApiErrorMessage(error, "Failed to send invitation.") };
  }
};
