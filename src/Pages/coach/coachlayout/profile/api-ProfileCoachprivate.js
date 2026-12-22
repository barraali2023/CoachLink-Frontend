import { apiOrigin } from "./../../../../utils/origins";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// ============================================================================
// جلب/تعديل بروفايل الكوتش المهني (Account Details + نافذة Edit Profile)
// ============================================================================

// GET /api/coach/profile/  (CoachProfileView، IsVerifiedCoach فقط)
export const fetchCoachProfileFromBackend = async () => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/coach/profile/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

// تعديل بروفايل الكوتش المهني - PATCH /api/coach/profile/
// (CoachProfessionalInformationSerializer: specialization, experience_years,
// bio, image_profile_url, instagram_url, facebook_url, whatsapp_url, youtube_url)
// multipart/form-data دايماً (حتى لو ما في صورة جديدة) - أبسط من تبديل
// Content-Type حسب الحالة، وDjango REST بيتعامل معها طبيعي بكل الأحوال.
// avatarFile: الملف الخام (raw File) لو المدرب غيّر صورتو، وإلا null.
export const updateCoachProfileOnBackend = async ({
  specialization,
  experience,
  bio,
  avatarFile,
  social,
}) => {
  const formData = new FormData();
  // partial=True بالباك اند - نبعت بس الحقول يلي إلها قيمة فعلية، ونسيب
  // الباقي بدون إرسال (مش فاضي) حتى ما نكسر experience_years (رقمي، ما
  // بيقبل نص فاضي) لو المدرب لسا ما عبّاها
  if (specialization) formData.append("specialization", specialization);
  if (experience !== "" && experience != null) formData.append("experience_years", experience);
  formData.append("bio", bio || "");
  formData.append("instagram_url", social.instagram || "");
  formData.append("facebook_url", social.facebook || "");
  formData.append("whatsapp_url", social.whatsapp || "");
  formData.append("youtube_url", social.youtube || "");
  if (avatarFile) {
    formData.append("image_profile_url", avatarFile);
  }

  try {
    await axios.patch(`${BACKEND_URL}/api/coach/profile/`, formData, {
      headers: authHeader(),
    });
    return true;
  } catch (error) {
    alert(getApiErrorMessage(error, "Failed to update profile. Please try again."));
    return false;
  }
};

// ============================================================================
// جلب/إضافة/حذف تحوّلات العملاء من الباك اند الحقيقي (Stub حالياً - بدون أي اتصال حقيقي)
// ============================================================================

// TODO(backend): GET /api/coach/transformations/  (CoachTransformationView، IsVerifiedCoach فقط)
export const fetchTransformationsFromBackend = async () => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/coach/transformations/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return [];
  }
};

// المحول (adapter): استجابة CoachTransformationSerializer الحقيقية
//   [{ id, before, after, duration, created_at }]
// ملاحظة: أسماء الحقول هون مطابقة حرفياً لشكل transformationsList القديم
// (item.id/before/after/duration) - ما في داعي أي تحويل تسمية، بعكس باقي
// الأقسام. before/after بيرجعوا كروابط كاملة جاهزة (context={'request':...}
// ممرّرة أصلاً بالباك اند).
export const mapBackendTransformationsToLegacyShape = (apiTransformations) => {
  return (apiTransformations || []).map((t) => ({
    id: t.id,
    before: t.before,
    after: t.after,
    duration: t.duration,
  }));
};

// إضافة تحوّل جديد بالباك اند (Stub حالياً - بدون أي اتصال حقيقي)
// TODO(backend): POST /api/coach/transformations/  - multipart/form-data:
//   before: <file>, after: <file>, duration: "3 Months" (نص حر)
// ⚠️ لازم الملف الخام (event.target.files[0]) مباشرة بـ FormData، مش الـ
// base64 (data URL) يلي handleFile حالياً بتحوله بـ FileReader.readAsDataURL
// للمعاينة بس - عند الربط الفعلي خزّن الملفين الخام بستيت منفصل عن الـ
// base64 المستخدم للعرض (نفس الدرس المطبق أصلاً بـ UploadCerf.jsx).
export const sendNewTransformationToBackend = async (beforeFile, afterFile, duration) => {
  const formData = new FormData();
  formData.append("before", beforeFile);
  formData.append("after", afterFile);
  formData.append("duration", duration);

  try {
    await axios.post(`${BACKEND_URL}/api/coach/transformations/`, formData, {
      headers: authHeader(),
    });
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return false;
  }
};

// حذف تحوّل من الباك اند
export const deleteTransformationOnBackend = async (transformationId) => {
  try {
    await axios.delete(`${BACKEND_URL}/api/coach/transformations/${transformationId}/`, {
      headers: authHeader(),
    });
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return false;
  }
};