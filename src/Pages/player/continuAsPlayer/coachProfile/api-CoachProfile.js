import { apiOrigin } from "./../../../../utils/origins";
// api-CoachProfile.js
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// 2. التحقق من حساب المستخدم الحالي وصلاحياته كلاعب - لازم نقرا currentUser
// الحقيقي المخزّن وقت تسجيل الدخول (localStorage أو sessionStorage حسب
// "Remember me")، مش users_storage/db-backend.json الموك - وإلا ممكن يصير
// تطابق صدفة بالـ id مع حساب وهمي بالموك (نفس باغ "Ahmed" يلي صار
// بـ CoachLayout.jsx) ويرفض لاعب حقيقي مسجل دخول فعلياً.
export const checkPlayerAuth = () => {
  const rawCurrentUser = localStorage.getItem("currentUser") || sessionStorage.getItem("currentUser");
  const currentUser = rawCurrentUser ? JSON.parse(rawCurrentUser) : null;

  const isAuthorized = currentUser?.role === "player";
  return { isAuthorized };
};

// ============================================================================
// تفاصيل الكوتش + بدء الدفع الحقيقي عبر Stripe (Stub حالياً - بدون أي اتصال حقيقي)
// ============================================================================

// TODO(backend): GET /api/coach/<coachId>/  (CoachDetailView، IsPlayer فقط -
// بيرجع بس الكوتشات verification_status=accepted، غير هيك 404)
export const fetchCoachDetailFromBackend = async (coachId) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/coach/${coachId}/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

// المحول (adapter): استجابة CoachDetailSerializer الحقيقية
//   { id, full_name, specialization, bio, avr_rating, Reviews, totalplayer,
//     image_profile_url,
//     transformations: [{ id, before, after, duration, created_at }],
//     packages: [{ id, name, price, description, duration }],
//     ratings: [{ id, playerName, playerImage, rating, created_at }] }
// (bio أضيف حديثاً للـ serializer - كان ناقص بالكامل رغم إنو الصفحة
// بتعرضه. packages صارت ترجع duration مباشرة بعد ما بدّلنا السيريالايزر
// المستخدم بالباك اند لنفس السيريالايزر يلي شاشة SubscriptionPlans
// بتستخدمه - يعني بلا حاجة لأي rename هون، مطابق حرفياً لشكل
// coach.packages القديم. ratings أضيف حديثاً 2026-08-26 - قائمة تقييمات
// فردية بدون تعليق نصي، الموديل ما عندو حقل نصي أصلاً).
export const mapBackendCoachDetailToLegacyShape = (apiCoach) => {
  if (!apiCoach) return { coach: null, user: null, reviews: [] };
  return {
    coach: {
      id: apiCoach.id,
      specialization: apiCoach.specialization,
      bio: apiCoach.bio,
      rating: apiCoach.avr_rating,
      Reviews: apiCoach.Reviews,
      mockTransformations: apiCoach.transformations,
      packages: apiCoach.packages,
    },
    user: {
      full_name: apiCoach.full_name,
      image: apiCoach.image_profile_url,
    },
    reviews: (apiCoach.ratings || []).map((rev) => ({
      id: rev.id,
      playerName: rev.playerName,
      playerImage: rev.playerImage,
      rating: rev.rating,
      date: new Date(rev.created_at).toLocaleDateString("en-GB"),
    })),
  };
};

// ----------------------------------------------------------------------------
// بدء الدفع الحقيقي وتحويل اللاعب لواجهة Stripe (Stub حالياً)
// ----------------------------------------------------------------------------
// هاد الجزء أهم شي بكل صفحة الكوتش بالنسبة لصاحبك - لأنو مختلف كلياً عن
// باقي أزرار "Submit" بالمشروع: هون مش رح نبعت الطلب ونستنى JSON عادي
// ونحدّث الشاشة، إنما رح "نطلع" المستخدم بالكامل من موقعنا لموقع Stripe
// (صفحة دفع مستضافة عندهم بالكامل - Stripe Checkout)، وبعدين Stripe هو
// يلي رح يرجّعو عنا لصفحة نجاح/إلغاء. خطوات الربط الفعلي بالتفصيل:
//
// 1) لما اللاعب يضغط "Subscribe Now" (بعد اختيار باقة selectedPackage)،
//    ابعت POST حقيقي:
//      axios.post(`${BACKEND_URL}/api/subscriptions/create/`,
//        { package_id: selectedPackage.id },
//        { headers: authHeader() })
//    (CreatePaymentAPIView، صلاحية IsPlayer فقط - وبيرفض لو عند اللاعب
//    اشتراك نشط أصلاً بأي كوتش، برسالة 400 واضحة لازم تتعرض للمستخدم).
//
// 2) الباك اند بيرجع (status 201):
//      { checkout_url: "https://checkout.stripe.com/c/pay/...",
//        payment_id: 17 }
//    checkout_url هاد رابط خارجي كامل مستضاف عند Stripe نفسها - مش راوت
//    داخلي بمشروعنا إطلاقاً.
//
// 3) ⚠️ الخطوة الحرجة: التنقل لازم يكون full-page redirect حقيقي، مش
//    react-router! يعني:
//      window.location.href = response.data.checkout_url;
//    (navigate() من react-router-dom ما بيشتغل هون لأنو بيتعامل بس مع
//    مسارات داخل الـ SPA تبعنا - checkout_url رابط خارجي بالكامل).
//    بعد هالسطر المتصفح بيطلع فعلياً من localhost:3000 ويروح لموقع
//    Stripe - يعني أي state بالـ React (زي selectedPackage) رح تنمسح،
//    وهاد طبيعي ومتوقع بهيك نوع تدفق (redirect flow).
//
// 4) المستخدم بيدخل بيانات بطاقته وبيدفع **على واجهة Stripe نفسها**، مش
//    عندنا إطلاقاً - إحنا ما منشوف رقم البطاقة ولا أي بيانات دفع حساسة.
//
// 5) بعد ما يخلص (نجاح أو إلغاء)، Stripe هو يلي بيعمل التحويل تلقائياً
//    (بدون أي تدخل من الفرونت) لواحد من هالرابطين (مبرمجين ثابتين
//    بالباك اند subscriptions/views.py، CreatePaymentAPIView):
//      نجاح:  http://localhost:3000/payment/success?session_id={ID}
//      إلغاء: http://localhost:3000/payment/cancel
//    لازم هالمسارين موجودين فعلياً بـ App.js (PaymentSuccess.jsx/
//    PaymentCancel.jsx بنفس مجلد الدفع - أضفناهم Stub جاهزين).
//
// 6) ⚠️ أهم نقطة يلي لازم يفهمها يلي رح يربط: صفحة PaymentSuccess ما
//    "بتفعّل" الاشتراك بنفسها بأي طلب أو زر - التفعيل الحقيقي بيصير
//    بالكامل خلف الكواليس عبر Stripe Webhook (stripe_webhook بـ
//    subscriptions/views.py، مسار /api/subscriptions/webhook/) لما
//    Stripe يبعت حدث checkout.session.completed مباشرة من سيرفرهم
//    لسيرفرنا (مش من متصفح المستخدم). يعني ممكن اللاعب يوصل لصفحة
//    /payment/success قبل ما الاشتراك يصير فعلياً active بالقاعدة
//    بأجزاء ثانية بسيطة - الصفحة لازم تكون رسالة تأكيد ودّية بس
//    ("جاري تفعيل اشتراكك...")، مش شاشة بتعتمد إنو الاشتراك لازم يكون
//    جاهز فوراً. راجع فقرة "شغل الـ webhook محلياً" بملف التوثيق لشرح
//    stripe listen.
export const createPaymentAndRedirectToStripe = async (packageId) => {
  try {
    const response = await axios.post(
      `${BACKEND_URL}/api/subscriptions/create/`,
      { package_id: packageId },
      { headers: authHeader() }
    );
    // full-page redirect حقيقي لموقع Stripe - مش react-router (راجع الشرح فوق، بند 3)
    window.location.href = response.data.checkout_url;
    return true;
  } catch (error) {
    alert(getApiErrorMessage(error, "Failed to start payment. Please try again."));
    return false;
  }
};