import { apiOrigin } from "./../../../../utils/origins";
// api-CoachesList.js
// الفلترة والبحث مهم يضلو نتبهيلن
// الافضل الفلترة تكون باك
import axios from "axios";
import backendData from "../../../../data/db-backend.json";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// 1. دالة جلب البيانات من الـ LocalStorage أو الـ JSON
export const getRawMarketplaceData = () => {
  const usersData = JSON.parse(localStorage.getItem("users_storage")) || backendData.users;
  const coachesData = JSON.parse(localStorage.getItem("coaches_storage")) || backendData.coaches_data;
  return { usersData, coachesData };
};

// 2. دالة معالجة التصفية والبحث والترتيب
export const getProcessedCoachesList = (usersData, coachesData, searchTerm, sortBy) => {
  // تصفية المعتمدين فقط
  const approvedCoaches = coachesData.filter((coach) => coach.status === "aprove");

  // دمج بيانات المدرب مع تفاصيل حسابه
  const mergedData = approvedCoaches.map((coach) => {
    const user = usersData.find((u) => u.id === coach.userId);
    return {
      ...coach,
      full_name: user ? user.full_name : "Unknown",
      email: user ? user.email : "",
      image: user ? user.image : "",
    };
  });

  // فلترة محرك البحث
  const search = searchTerm.toLowerCase();
  let filtered = mergedData.filter((coach) => {
    const matchesSpec = coach.specialization 
      ? coach.specialization.some((spec) => spec.toLowerCase().includes(search)) 
      : false;

    return (
      coach.full_name.toLowerCase().includes(search) ||
      coach.email.toLowerCase().includes(search) ||
      matchesSpec
    );
  });

  // فرز الترتيب
  if (sortBy === "highest") {
    filtered = [...filtered].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }

  return filtered;
};

// ============================================================================
// بحث/جلب الكوتشات من الباك اند الحقيقي (Stub حالياً - بدون أي اتصال حقيقي)
// ============================================================================
// TODO(backend): GET /api/coach/cards/?search=<term>  (CoachListView،
// IsPlayer فقط - بيرجع بس الكوتشات verification_status=accepted). البحث
// نص واحد (search) بيتحقق مقابل full_name + specialization + email سوا
// بالباك اند - ما في فلترة منفصلة لكل حقل.
// ⚠️ لا يوجد أي دعم ترتيب (sort) بالباك اند إطلاقاً - الترتيب (highest/
// newest) لازم يضل يصير محلياً بالفرونت على نتيجة البحث الراجعة (تماماً
// متل getProcessedCoachesList فوق بس بعد إزالة جزء الفلترة المحلي، لأنو
// البحث هلق صاير سيرفر-سايد). created_at أضيف لـ CoachCardSerializer
// خصيصاً عشان يصير فرز "newest" ممكن محلياً (كان ناقص).
export const fetchCoachesFromBackend = async (searchTerm) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/coach/cards/`, {
      headers: authHeader(),
      params: searchTerm ? { search: searchTerm } : {},
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return [];
  }
};

// المحول (adapter): استجابة CoachCardSerializer الحقيقية
//   [{ id, full_name, specialization, experience_years, avr_rating,
//      Reviews, totalplayer, image_profile_url, created_at,
//      instagram_url, facebook_url, whatsapp_url, youtube_url }]
// لشكل الكرت القديم يلي CoachesList.jsx بيتوقعه (coach.full_name/
// specialization/rating/Reviews/experience/activeplayer/image/id).
export const mapBackendCoachesToLegacyShape = (apiCoaches) => {
  return (apiCoaches || []).map((c) => ({
    id: c.id,
    full_name: c.full_name,
    specialization: c.specialization,
    experience: c.experience_years,
    rating: c.avr_rating,
    Reviews: c.Reviews,
    activeplayer: c.totalplayer,
    image: c.image_profile_url,
    created_at: c.created_at,
    instagramUrl: c.instagram_url,
    facebookUrl: c.facebook_url,
    whatsappUrl: c.whatsapp_url,
    youtubeUrl: c.youtube_url,
  }));
};

// الكوتش بيكتب رابط السوشل ميديا حر بحقل نص (راجع EditProfile.jsx -
// placeholder "instagram.com/username" بس بدون أي إلزام بصيغة معينة)،
// فممكن يكتبها بدون "https://" بالأول. المتصفح بهالحالة بيتعامل معها
// كرابط نسبي داخل موقعنا (localhost:3000/instagram.com/username) بدل
// ما يفتحها كموقع خارجي - لازم نضيف الـ scheme يدوياً لو ناقص.
export const normalizeSocialUrl = (rawUrl) => {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

// نفس منطق الفرز المحلي الموجود فوق (highest/newest)، بس بدون خطوة
// الفلترة بالنص (البحث هلق سيرفر-سايد عبر fetchCoachesFromBackend) -
// تُستخدم بعد mapBackendCoachesToLegacyShape() وقت الربط الفعلي.
export const sortCoachesList = (coaches, sortBy) => {
  if (sortBy === "highest") {
    return [...coaches].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }
  if (sortBy === "newest") {
    return [...coaches].sort(
      (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
    );
  }
  return coaches;
};





