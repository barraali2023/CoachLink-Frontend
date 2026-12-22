import { apiOrigin } from "./../../../../utils/origins";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// ============================================================================
// جلب/إضافة/تعديل/حذف باقات الاشتراك من الباك اند الحقيقي (Stub حالياً - بدون أي اتصال حقيقي)
// ============================================================================
// ⚠️ ملاحظتين تصميم مهمتين (قرارات صاحب المشروع 2026-08-16):
//   1) name: كان مقيّد بقيمتين ثابتتين بس (Basic Plan / Premium Plan) عبر
//      choices بالموديل - اتوسّع ليصير نص حر (max_length=100) عبر migration
//      فعلية (subscriptions/migrations/0002_...) بما إنو القاعدة كانت فاضية.
//   2) duration وprice: الفرونت (SubscriptionPlans.jsx) عدّل ليصير duration
//      حقل رقمي حر (1-12 شهر، type="number") بدل Select بـ3 خيارات ثابتة،
//      وprice type="number" step="0.01" (عشري فعلي). الباك اند تبع الفرونت:
//      duration (number_month) أصلاً IntegerField بلا تعديل، وprice
//      اتعدّل من decimal_places=0 لـ decimal_places=2 (migration
//      subscriptions/migrations/0003_...، بما إنو القاعدة كانت فاضية).
//   النتيجة: duration وprice هلق متطابقين حرفياً نوع وشكل بين الفرونت
//   والباك اند - بلا أي تحويل/parsing بالـ adapter.

// TODO(backend): GET /api/subscriptions/packages/  (SubscriptionPackageView،
// IsVerifiedCoach فقط - بيرجع بس الباقات النشطة is_active=True لهالكوتش)
export const fetchSubscriptionPackagesFromBackend = async () => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/subscriptions/packages/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return [];
  }
};

// المحول (adapter): استجابة SubscriptionPackagesSerializer الحقيقية
//   [{ id, name, price, description, duration }]  (duration = عدد أشهر صحيح،
//   مصدره number_month بالموديل - مطابق حرفياً لشكل formData.duration
//   الرقمي الجديد بـ SubscriptionPlans.jsx، بلا أي تحويل)
export const mapBackendPackagesToLegacyShape = (apiPackages) => {
  return (apiPackages || []).map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    description: p.description,
    duration: p.duration,
  }));
};

// إضافة/تعديل باقة بالباك اند (Stub حالياً - بدون أي اتصال حقيقي)
// TODO(backend): إضافة جديدة → POST /api/subscriptions/packages/
//                تعديل موجودة  → PATCH /api/subscriptions/packages/<editId>/
//   body: { name, price, description, duration }  (نفس شكل formData تماماً)
export const sendSubscriptionPackageToBackend = async (formData, editId) => {
  const body = {
    name: formData.name,
    price: formData.price,
    description: formData.description,
    duration: formData.duration,
  };

  try {
    if (editId) {
      await axios.patch(`${BACKEND_URL}/api/subscriptions/packages/${editId}/`, body, {
        headers: authHeader(),
      });
    } else {
      await axios.post(`${BACKEND_URL}/api/subscriptions/packages/`, body, {
        headers: authHeader(),
      });
    }
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return false;
  }
};

// حذف باقة من الباك اند
// ملاحظة: لو الباقة إلها دفعات/اشتراكات فعلية مرتبطة فيها، الباك اند ما بيحذفها
// فعلياً - بيعطّلها بس (is_active=False) حتى ما ينكسر تاريخ الدفعات، وبيرجع
// deactivated:true بالـ response. بالحالتين الباقة لازم تختفي من القائمة عندنا
// (GET أصلاً بيفلتر is_active=True) فما في داعي نميّز الحالتين بالواجهة.
export const deleteSubscriptionPackageOnBackend = async (packageId) => {
  try {
    await axios.delete(`${BACKEND_URL}/api/subscriptions/packages/${packageId}/`, {
      headers: authHeader(),
    });
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return false;
  }
};