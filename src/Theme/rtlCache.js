import createCache from "@emotion/cache";
import { prefixer } from "stylis";
import rtlPlugin from "stylis-plugin-rtl";

// كاش emotion مخصص للعربي - بيقلب خصائص CSS (margin-left <-> margin-right...)
// تلقائياً لكل الـ styled components والـ sx بالمشروع، بدون ما نلمس أي كومبوننت
export const cacheRtl = createCache({
  key: "muirtl",
  stylisPlugins: [prefixer, rtlPlugin],
});

// كاش عادي للإنجليزي (LTR) - نفس افتراضي MUI، بس صريح حتى نقدر نبدل بينهم
export const cacheLtr = createCache({
  key: "mui",
});
