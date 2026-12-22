import { fetchNutritionProfileFromBackend } from "../player/playerlayout/nutiritionProgramPlayer/api-NutiritionProgramPlayer";

export { fetchNutritionProfileFromBackend };

const dayIndexOf = (weekNum, dayNum) => (weekNum - 1) * 7 + dayNum;

// نفس حساب current_day_index() الحقيقي بالباك اند (NutritionPlan.current_day_index،
// nutritions/models.py) بس محسوب هون بالساعات المنقضية من start_at - نفس
// القيمة بالضبط يلي الباك اند استخدمها فعلياً وقت الـ backfill
// (logs/views/nutritionlog_views.py، backfill_missed_nutrition_logs).
const computeCurrentDayIndex = (startAt) => {
  const hoursElapsed = (Date.now() - new Date(startAt).getTime()) / (1000 * 60 * 60);
  return Math.floor(hoursElapsed / 24) + 1;
};

// ============================================================================
// المحول (adapter) لتبويب Nutrition بصفحة البروفايل المشتركة (NutritionTab.jsx)
// ============================================================================
// استجابة NutritionProfileView الحقيقية: { plan: NutritionPlanSerializer|null,
// logs: NutritionLogSerializer[] } - logs هون تشمل **كل** سجلات تنفيذ الخطة
// من أول يوم لتاريخ اليوم (مش بس اليوم الحالي)، وأي وجبة فاتت وما تشيّكت
// عندها أصلاً سجل truant تلقائي (backfill سيرفر-سايد) - فمعنا كل المعلومات
// اللازمة لحساب الإحصائيات/الـ heatmap/السجل التاريخي محلياً، بدون أي
// endpoint إضافي.
//
// كل وجبة بالخطة (meal) توصف بحالة واحدة من ثلاث:
//   - "Planned": الوجبة فاضية من المدرب (ما حط فيها أي طعام) - أو اليوم لسا
//     ما وصل/هو اليوم الحالي وما تشيّكت هالوجبة بعد
//   - "Checked": في NutritionLog بحالة complete لهاي الوجبة
//   - "Missed": في NutritionLog بحالة truant (يوم فات ما تشيّكت فيه الوجبة)
export const mapBackendNutritionAnalyticsToLegacyShape = (apiResponse) => {
  const plan = apiResponse?.plan;
  const logs = apiResponse?.logs || [];

  if (!plan) {
    return { program: null, stats: null, heatmap: [], history: [] };
  }

  const logsByMealId = {};
  logs.forEach((log) => {
    logsByMealId[log.meal] = log;
  });

  const currentDayIndex = computeCurrentDayIndex(plan.start_at);
  const weeks = [...plan.weeks].sort((a, b) => a.number_week - b.number_week);

  const heatmap = [];
  const history = [];

  // تراكمات لحساب بطاقة الإحصائيات العلوية
  let reachedDaysCount = 0;
  let daysWithMealsCount = 0; // من reachedDaysCount - بس الأيام يلي فيها فعلياً أكل حطو المدرب
  let dueMealsCount = 0; // وجبات غير فارغة ومستحقة (اليوم الحالي أو قبلو)
  let completeMealsCount = 0;
  let calorieDaysSum = 0;
  let fiberDaysSum = 0;
  let proteinGoalMetDays = 0;

  weeks.forEach((week) => {
    const days = [...week.days].sort((a, b) => a.number_day - b.number_day);
    const heatmapDays = [];

    days.forEach((day) => {
      const dayIdx = dayIndexOf(week.number_week, day.number_day);
      const isReached = dayIdx <= currentDayIndex;
      const meals = [...day.meals].sort((a, b) => a.meal_number - b.meal_number);

      const mealStatuses = meals.map((meal) => {
        const isEmpty = !meal.foods || meal.foods.length === 0;
        const log = logsByMealId[meal.id];
        let cellStatus;
        if (isEmpty) cellStatus = "Planned";
        else if (log?.status === "complete") cellStatus = "Checked";
        else if (log?.status === "truant") cellStatus = "Missed";
        else cellStatus = "Planned"; // اليوم الحالي، لسا ما تشيّكت
        return { isEmpty, log, cellStatus };
      });

      const nonEmptyMeals = mealStatuses.filter((m) => !m.isEmpty);

      // --- حالة اليوم على الـ heatmap ---
      let dayStatus;
      if (!isReached || nonEmptyMeals.length === 0) {
        dayStatus = "PLANNED";
      } else {
        const completeCount = nonEmptyMeals.filter((m) => m.cellStatus === "Checked").length;
        const missedCount = nonEmptyMeals.filter((m) => m.cellStatus === "Missed").length;
        if (completeCount === nonEmptyMeals.length) dayStatus = "COMPLETED";
        else if (completeCount === 0 && missedCount === 0) dayStatus = "PLANNED"; // اليوم الحالي، ولا وجبة بعد
        else if (completeCount === 0) dayStatus = "MISSED";
        else dayStatus = "PARTIAL";
      }
      heatmapDays.push({ dayNum: day.number_day, status: dayStatus });

      // --- صف السجل التاريخي (بس للأيام يلي وصلت فعلاً) + تراكم الإحصائيات ---
      if (isReached) {
        const rowStatus =
          nonEmptyMeals.length === 0
            ? "EMPTY"
            : nonEmptyMeals.every((m) => m.cellStatus === "Checked")
              ? "PERFECT"
              : "PARTIAL";

        history.push({
          date: `Week ${week.number_week} - Day ${day.number_day}`,
          breakfast: mealStatuses[0]?.cellStatus,
          lunch: mealStatuses[1]?.cellStatus,
          dinner: mealStatuses[2]?.cellStatus,
          status: rowStatus,
        });

        reachedDaysCount += 1;
        if (nonEmptyMeals.length > 0) daysWithMealsCount += 1;
        dueMealsCount += nonEmptyMeals.length;
        completeMealsCount += nonEmptyMeals.filter((m) => m.cellStatus === "Checked").length;

        const dayCalories = nonEmptyMeals.reduce(
          (sum, m) => sum + (m.cellStatus === "Checked" ? Number(m.log?.calories_total || 0) : 0), 0,
        );
        const dayProtein = nonEmptyMeals.reduce(
          (sum, m) => sum + (m.cellStatus === "Checked" ? Number(m.log?.protein || 0) : 0), 0,
        );
        const dayFiber = nonEmptyMeals.reduce(
          (sum, m) => sum + (m.cellStatus === "Checked" ? Number(m.log?.fiber || 0) : 0), 0,
        );

        calorieDaysSum += dayCalories;
        fiberDaysSum += dayFiber;
        if (Number(plan.protein_target) > 0 && dayProtein >= Number(plan.protein_target)) {
          proteinGoalMetDays += 1;
        }
      }
    });

    heatmap.push({ weekNum: week.number_week, days: heatmapDays });
  });

  const stats = {
    targetCalories: Number(plan.calories_target) || 0,
    avgCalories: daysWithMealsCount > 0 ? Math.round(calorieDaysSum / daysWithMealsCount) : 0,
    compliancePercent: dueMealsCount > 0 ? Math.round((completeMealsCount / dueMealsCount) * 100) : 0,
    proteinGoalMetDays,
    totalDays: reachedDaysCount,
    fiberAvg: daysWithMealsCount > 0 ? Math.round(fiberDaysSum / daysWithMealsCount) : 0,
  };

  const program = {
    id: plan.id,
    name: plan.name,
    weeksCount: weeks.length,
  };

  return { program, stats, heatmap, history: history.reverse() };
};
