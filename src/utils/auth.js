// دوال مساعدة مشتركة لكل الطلبات المحمية (Authorization header) ولقراءة أخطاء الباك اند

// بيقرا التوكن من localStorage أو sessionStorage (حسب حالة "Remember me" وقت تسجيل الدخول)
export const authHeader = () => {
  const token =
    localStorage.getItem("access_token") || sessionStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// بيستخرج رسالة خطأ مفهومة من رد الباك اند، سواء كانت بصيغة {error: "..."}
// أو صيغة أخطاء DRF القياسية {field_name: ["رسالة الخطأ"]}
export const getApiErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  const data = error?.response?.data;
  if (!data) return fallback;
  if (typeof data.error === "string") return data.error;
  if (typeof data.detail === "string") return data.detail;
  const firstFieldError = Object.values(data).find(
    (value) => Array.isArray(value) && typeof value[0] === "string",
  );
  return firstFieldError ? firstFieldError[0] : fallback;
};
