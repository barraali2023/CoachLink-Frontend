import { apiOrigin } from "./../../../utils/origins";
import axios from "axios";
import data from "../../../data/db-backend.json";
import { authHeader, getApiErrorMessage } from "../../../utils/auth";

const BACKEND_URL = apiOrigin;

// 1. جلب البيانات الأولية وتهيئتها (تُستدعى عند فتح الصفحة)
export const getInitialCoaches = () => {
  const savedData = localStorage.getItem('coaches_storage');
  if (savedData) {
    return JSON.parse(savedData);
  } else {
    localStorage.setItem('coaches_storage', JSON.stringify(data.coaches_data));
    return data.coaches_data;
  }
};

// 2. دمج بيانات المدربين مع المستخدمين وحساب إحصائيات الفلاتر
export const getProcessedVerificationData = (coaches) => {
  const localUsers = JSON.parse(localStorage.getItem("users_storage")) || data.users;

  // الدمج والتصفية
  const mergedData = coaches
    .filter(coach => coach.status !== 'beforeupload')
    .map(coach => {
      const user = localUsers.find(u => u.id === coach.userId);
      return {
        ...coach,
        name: user ? user.full_name : "Unknown",
        email: user ? user.email : "No Email",
        image: user ? user.image : ""
      };
    });

  // حساب أعداد الفلاتر
  const counts = {
    All: mergedData.length,
    Pending: mergedData.filter(c => c.status === 'pending').length,
    Approved: mergedData.filter(c => c.status === 'aprove').length,
    Rejected: mergedData.filter(c => c.status === 'rejected').length,
  };

  return { mergedData, counts };
};

// 3. تحديث حالة المدرب (قبول أو رفض) وحفظها
export const updateCoachStatusInStorage = (coaches, id, newStatus, rejectionData = null) => {
  const updated = coaches.map(item => {
    if (item.id === id) {
      const updatedItem = { ...item, status: newStatus };
      // إذا كان هناك سبب للرفض، نقوم بإضافته
      if (rejectionData) {
        updatedItem.rejectionReason = rejectionData.reason;
        updatedItem.rejectionComments = rejectionData.comments;
      }
      return updatedItem;
    }
    return item;
  });

  localStorage.setItem('coaches_storage', JSON.stringify(updated));
  return updated; // إرجاع المصفوفة المحدثة للواجهة
};

// ============================================================================
// جلب/مراجعة الشهادات من الباك اند الحقيقي (Stub حالياً - بدون أي اتصال حقيقي)
// ============================================================================

export const fetchCertificatesFromBackend = async () => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/admin/certificates/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return [];
  }
};

// المحول (adapter): استجابة CertificateAuthenticationSerializer الحقيقية
//   [{ id, coach_profile: { id, full_name, email, image_profile_url },
//      certificate_pdf_url, verification_status, rejection_reason, note, verified_at }]
// لنفس شكل الجدول القديم (name/email/image/status/submitted_at/certificate_img).
//
// ملاحظة: coach_profile صار كائن متداخل (name/email/image) بعد ما تعدّل
// CertificateAuthenticationSerializer بالباك اند (كان رقم ID بس قبل هيك).
export const mapBackendCertificatesToLegacyShape = (apiCertificates) => {
  return (apiCertificates || []).map((c) => ({
    id: c.id,
    coachProfileId: c.coach_profile?.id,
    name: c.coach_profile?.full_name || "Unknown",
    email: c.coach_profile?.email || "No Email",
    image: c.coach_profile?.image_profile_url || "",
    certificate_img: c.certificate_pdf_url,
    status:
      c.verification_status === "accepted" ? "aprove" :
      c.verification_status === "rejected" ? "rejected" :
      "pending",
    rejectionReason: c.rejection_reason,
    rejectionNote: c.note,
    // created_at هو تاريخ رفع الشهادة الفعلي - verified_at بيضل null لحد ما
    // الأدمن يراجعها، فبنستخدمه فولباك بس (سجلات قديمة قبل إضافة created_at)
    submitted_at: c.created_at || c.verified_at,
  }));
};

// مراجعة شهادة (قبول/رفض) بالباك اند الحقيقي (Stub حالياً - بدون أي اتصال حقيقي)
// TODO(backend): POST /api/admin/certificates/review/  (نفس الـ endpoint فوق)
// body: { id, verification_status: "accepted" | "rejected", rejection_reason?, note? }
// rejection_reason لازم تكون بالضبط وحدة من: "Certificate photo is unclear /
// Serial number not visible" | "Invalid or forged credentials" | "Other"
// (إجبارية فقط لو verification_status = "rejected"). note نص حر اختياري
// (يترسل بالإيميل للكوتش كمان لو موجود) - بيستخدم بشكل رئيسي مع "Other"،
// بس مقبول مع أي سبب.
export const reviewCertificateOnBackend = async (payload) => {
  try {
    await axios.post(`${BACKEND_URL}/api/admin/certificates/review/`, payload, {
      headers: authHeader(),
    });
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return false;
  }
};