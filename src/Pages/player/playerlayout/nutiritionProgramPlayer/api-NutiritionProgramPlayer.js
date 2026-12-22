import { apiOrigin } from "./../../../../utils/origins";
import axios from "axios";
import defaultData from "../../../../data/db-backend.json";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// دالة تحليل آمنة من localStorage
export const getSafeLocalStorageItem = (key) => {
  const val = localStorage.getItem(key);
  if (!val) return null;
  try {
    return JSON.parse(val);
  } catch (e) {
    return val; 
  }
};

// دالة مساعدة لحساب عدد الأسابيع
const getWeeksFromDuration = (durationStr) => {
  if (!durationStr) return 4; 
  const d = durationStr.toLowerCase();
  if (d.includes("1 month") || d.includes("4 weeks")) return 4;
  if (d.includes("2 month") || d.includes("8 weeks")) return 8;
  if (d.includes("3 month") || d.includes("12 weeks")) return 12;
  return 4; 
};

// 1. جلب البرنامج الغذائي للاعب (محدثة لمنع إضافة معرّف المدرب أثناء البحث)
export const getNutritionProgramForPlayer = (playerData) => {
  const currentUserId = getSafeLocalStorageItem("currentUserId");
  const possibleIds = new Set();

  // 🚨 التعديل الجوهري: نعتمد فقط على ID اللاعب إذا تم تمرير playerData لمنع خلطه بـ ID المدرب
  if (playerData) {
    if (playerData.userId) {
      possibleIds.add(String(playerData.userId));
      possibleIds.add(Number(playerData.userId));
    }
    if (playerData.id) {
      possibleIds.add(String(playerData.id));
      possibleIds.add(Number(playerData.id));
    }
  } else if (currentUserId) {
    // فقط إذا لم توجد playerData (أي اللاعب هو من يفتح الصفحة بنفسه)، نلجأ للـ currentUserId
    possibleIds.add(String(currentUserId));
    possibleIds.add(Number(currentUserId));
  }

  if (possibleIds.size === 0) return null;

  // جلب ملفات اللاعبين الإضافية للربط بين المعرفات
  const playersExtra = getSafeLocalStorageItem("player_data_storage") || defaultData.player_data || [];
  
  playersExtra.forEach((p) => {
    const matchesUser = possibleIds.has(String(p.userId)) || possibleIds.has(Number(p.userId));
    const matchesProfile = possibleIds.has(String(p.id)) || possibleIds.has(Number(p.id));
    
    if (matchesUser || matchesProfile) {
      if (p.id) {
        possibleIds.add(String(p.id));
        possibleIds.add(Number(p.id));
      }
      if (p.userId) {
        possibleIds.add(String(p.userId));
        possibleIds.add(Number(p.userId));
      }
    }
  });

  const savedPrograms = getSafeLocalStorageItem("nutrition_programs") || [];

  const foundProgram = savedPrograms.find((p) => {
    return (
      possibleIds.has(p.playerId) || 
      possibleIds.has(String(p.playerId)) || 
      possibleIds.has(Number(p.playerId))
    );
  });

  if (!foundProgram) return null;

  // فحص هل يحتوي البرنامج على أي طعام حقيقي مضاف لـ "هبة"؟
  const hasMeals = foundProgram.schedule && Object.keys(foundProgram.schedule).some((weekKey) => {
    const days = foundProgram.schedule[weekKey] || [];
    return days.some((day) => day.meals && day.meals.some((meal) => meal.items && meal.items.length > 0));
  });

  return hasMeals ? foundProgram : null;
};

// 2. جلب سجل التقدم اليومي
export const getPlayerNutritionProgress = (playerId) => {
  const currentUserId = getSafeLocalStorageItem("currentUserId");
  const targetId = playerId || currentUserId;

  if (!targetId) return {};
  return getSafeLocalStorageItem(`nutrition_progress_${targetId}`) || {};
};

// 5. جلب إحصائيات التغذية الدائرية والعلوية
export const getNutritionDashboardStats = (playerData) => {
  const program = getNutritionProgramForPlayer(playerData);
  const targetId = playerData?.userId || playerData?.id || getSafeLocalStorageItem("currentUserId");
  const progress = getSafeLocalStorageItem(`nutrition_progress_${targetId}`) || {};

  let totalItemsCount = 0;
  let eatenItemsCount = 0;
  let totalKcalConsumed = 0;
  let totalKcalTarget = 0; 
  let daysMetProtein = 0;
  let totalDaysActive = 0;

  if (program && program.schedule) {
    Object.keys(program.schedule).forEach((weekNum) => {
      const daysList = program.schedule[weekNum] || [];
      daysList.forEach((day) => {
        totalDaysActive++;
        let dayTargetProtein = 0;
        let dayConsumedProtein = 0;

        if (day.meals) {
          day.meals.forEach((meal) => {
            if (meal.items) {
              meal.items.forEach((item) => {
                totalItemsCount++;
                totalKcalTarget += Number(item.kcal) || 0; 
                dayTargetProtein += Number(item.protein) || 0;
                
                const isEaten = progress[weekNum]?.[day.id]?.[item.uniqueId];
                if (isEaten) {
                  eatenItemsCount++;
                  totalKcalConsumed += Number(item.kcal) || 0;
                  dayConsumedProtein += Number(item.protein) || 0;
                }
              });
            }
          });
        }
        if (dayTargetProtein > 0 && dayConsumedProtein >= dayTargetProtein) {
          daysMetProtein++;
        }
      });
    });
  }

  const compliancePercent = totalItemsCount > 0 ? Math.round((eatenItemsCount / totalItemsCount) * 100) : 0;
  const avgCalories = totalDaysActive > 0 ? Math.round(totalKcalConsumed / totalDaysActive) : 0;
  const targetCalories = totalDaysActive > 0 ? Math.round(totalKcalTarget / totalDaysActive) : 2000;

  return {
    compliancePercent,
    avgCalories: avgCalories || 0,
    targetCalories: targetCalories || 2000, 
    proteinGoalMetDays: daysMetProtein,
    totalDays: totalDaysActive || 30,
    fiberAvg: compliancePercent > 50 ? 32 : 12,
  };
};

// 6. جلب بيانات خريطة الالتزام (Heatmap)
export const getWeeklyComplianceHeatmap = (playerData) => {
  const program = getNutritionProgramForPlayer(playerData);
  const targetId = playerData?.userId || playerData?.id || getSafeLocalStorageItem("currentUserId");
  const progress = getSafeLocalStorageItem(`nutrition_progress_${targetId}`) || {};

  const heatmapWeeks = [];
  const totalWeeks = getWeeksFromDuration(program?.duration);

  const startDate = program?.createdAt ? new Date(program.createdAt) : new Date();
  const today = new Date();
  startDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffTime = today.getTime() - startDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const currentDayOfProgram = diffDays + 1; 

  for (let w = 1; w <= totalWeeks; w++) {
    const days = [];
    for (let d = 1; d <= 7; d++) {
      let status = "PLANNED"; 
      const dayIndexInProgram = (w - 1) * 7 + d; 

      if (program && program.schedule && program.schedule[w]) {
        const dayObj = program.schedule[w].find((day) => day.id === d);
        if (dayObj) {
          let totalItems = 0;
          let checkedItems = 0;

          dayObj.meals?.forEach((meal) => {
            meal.items?.forEach((item) => {
              totalItems++;
              if (progress[w]?.[d]?.[item.uniqueId]) {
                checkedItems++;
              }
            });
          });

          if (totalItems > 0) {
            if (dayIndexInProgram <= currentDayOfProgram) {
              if (checkedItems === totalItems) {
                status = "COMPLETED"; 
              } else if (checkedItems > 0 && checkedItems < totalItems) {
                status = "PARTIAL";   
              } else {
                if (dayIndexInProgram === currentDayOfProgram) {
                  status = "PLANNED"; 
                } else {
                  status = "MISSED";  
                }
              }
            } else {
              status = "PLANNED";
            }
          }
        }
      }
      days.push({ dayNum: d, status });
    }
    heatmapWeeks.push({ weekNum: w, days });
  }

  return heatmapWeeks;
};

// 7. جلب تاريخ جدول الوجبات
export const getDailyMealLogHistory = (playerData) => {
  const program = getNutritionProgramForPlayer(playerData);
  const targetId = playerData?.userId || playerData?.id || getSafeLocalStorageItem("currentUserId");
  const progress = getSafeLocalStorageItem(`nutrition_progress_${targetId}`) || {};

  const history = [];

  if (program && program.schedule) {
    Object.keys(program.schedule).forEach((weekNum) => {
      const daysList = program.schedule[weekNum] || [];
      daysList.forEach((day) => {
        const mealStatuses = { Breakfast: "Planned", Lunch: "Planned", Dinner: "Planned" };
        let checkedCount = 0;
        let totalCount = 0;

        day.meals?.forEach((meal, idx) => {
          const key = idx === 0 ? "Breakfast" : idx === 1 ? "Lunch" : "Dinner";
          let mealTotal = 0;
          let mealChecked = 0;

          meal.items?.forEach((item) => {
            totalCount++;
            mealTotal++;
            if (progress[weekNum]?.[day.id]?.[item.uniqueId]) {
              checkedCount++;
              mealChecked++;
            }
          });

          if (mealTotal > 0) {
            mealStatuses[key] = mealChecked === mealTotal ? "Checked" : "Unchecked";
          } else {
            mealStatuses[key] = "Empty";
          }
        });

        let dayStatus = "EMPTY"; 
        if (totalCount > 0) {
          if (checkedCount === totalCount) {
            dayStatus = "PERFECT"; 
          } else {
            dayStatus = "PARTIAL"; 
          }
        }

        history.push({
          date: `Week ${weekNum} - Day ${day.id}`,
          breakfast: mealStatuses.Breakfast,
          lunch: mealStatuses.Lunch,
          dinner: mealStatuses.Dinner,
          status: dayStatus
        });
      });
    });
  }

  return history.reverse();
};

// 8. إرسال وجبة مكتملة للباك اند (Stub حالياً - بدون أي اتصال حقيقي)
// TODO(backend): POST /api/nutritions-log/meal/   (LogMealCompletionView)
// body: { meal_id }   -- meal_id = NutritionPlanMeal.id، هاد الحقل الوحيد
// المطلوب. ⚠️ تصحيح مهم (2026-08-16، تأكدنا من logs/views/nutritionlog_views.py
// مباشرة): الباك اند ما بيقبل caloriesTotal/protein/carbs/fat/fiber/weekNumber/
// dayNumber كمدخلات إطلاقاً (كان مكتوب هيك بتعليق قديم هون - غلط) - هو نفسو
// بيحسب كل القيم الغذائية سيرفر-سايد من مجموع MealFood المرتبطة بالوجبة،
// وبيرفض الطلب (403) لو الخطة مش is_active أو الوجبة مش تبع اللاعب الحالي.
// أي حقول زيادة عن meal_id بالـ payload الحالي (لو موجودة) لازم تتشال وقت
// الربط الفعلي - ما إلها أي استخدام بالباك اند.
// (رابط الـ endpoint تم تصحيحه كمان 2026-08-16 - كان مكتوب غلط
// /api/logs/nutrition/ بنسخة سابقة)
export const sendMealCompletionToBackend = async (payload) => {
  try {
    await axios.post(`${BACKEND_URL}/api/nutritions-log/meal/`, payload, {
      headers: authHeader(),
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, message: getApiErrorMessage(error, "Failed to save this meal. Please try again.") };
  }
};

// ============================================================================
// جلب بروفايل التغذية (آخر خطة + كل سجلات تنفيذها) من الباك اند (Stub -
// ما كان في أي وعي بهالـ endpoint إطلاقاً بنسخة سابقة، أضيف 2026-08-16)
// ============================================================================
// TODO(backend): GET /api/nutritions-log/nutrition-tap/<player_id>/   (NutritionProfileView)
export const fetchNutritionProfileFromBackend = async (playerId) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/nutritions-log/nutrition-tap/${playerId}/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

// المحول (adapter): استجابة NutritionProfileView الحقيقية
//   { plan: NutritionPlanSerializer | null, logs: NutritionLogSerializer[] }
//   plan.weeks[].days[].meals[].foods[] = { id, api_id_food, name, quantity,
//     calories, protein, carbs, fat, fiber }  (id هون = MealFood.id الحقيقي)
// لنفس شكل { program, progress } يلي كل دوال الملف فوق (getWeeklyComplianceHeatmap،
// getNutritionDashboardStats، getCurrentDayNutritionStats...) مبنية عليه أصلاً
// عبر getNutritionProgramForPlayer/getPlayerNutritionProgress المحليتين - هيك
// ما بدنا نغيّر منطق أي دالة من هدول، بس نمرر ناتج المحوّل هاد بدل قراءة
// localStorage. نفس فلسفة mapBackendWorkoutProfileToLegacyShape بملف
// Pages/player/playerlayout/workout/api-Workout.js تماماً.
//
// ✅ فجوة اسم الطعام انحلّت (قرار صاحب المشروع 2026-08-16): أضيف حقل name
// لموديل MealFood بالباك اند (بدون migration - بانتظارك تشغّلها، نفس
// الأسلوب المتبع مع ProgramDayExercise.name سابقاً). MealFoodSerializer
// هلق بيرجع name مباشرة ضمن كل صنف طعام.
export const mapBackendNutritionProfileToLegacyShape = (apiResponse, playerId) => {
  const apiPlan = apiResponse?.plan;
  const apiLogs = apiResponse?.logs || [];

  if (!apiPlan) {
    return { program: null, progress: {} };
  }

  // 1) نبني schedule (object مفهرس برقم الأسبوع) من weeks (array)، وبنفس
  //    الوقت خريطة meal.id -> (أسبوعه ويومه) لتوزيع الـ logs تحت
  const schedule = {};
  const mealLocationMap = {};

  apiPlan.weeks.forEach((week) => {
    schedule[week.number_week] = week.days.map((day) => ({
      id: day.number_day,
      title: day.name_day,
      meals: day.meals.map((meal) => {
        mealLocationMap[meal.id] = { week: week.number_week, dayId: day.number_day };
        return {
          id: meal.id,
          name: meal.name,
          items: meal.foods.map((food) => ({
            id: food.api_id_food,
            uniqueId: food.id, // MealFood.id الحقيقي - يحل مكان uniqueId المحلي (Date.now()+random)
            name: food.name,
            size: food.quantity,
            kcal: Number(food.calories) || 0,
            protein: Number(food.protein) || 0,
            carb: Number(food.carbs) || 0,
            fat: Number(food.fat) || 0,
            fiber: Number(food.fiber) || 0,
          })),
        };
      }),
    }));
  });

  const legacyProgram = {
    id: apiPlan.id,
    playerId,
    name: apiPlan.name,
    note: apiPlan.note,
    numberOfMonths: null, // NutritionPlanSerializer ما بيرجع number_of_months مباشرة - بس start_at/end_at
    schedule,
    createdAt: apiPlan.start_at,
  };

  // 2) الـ logs بالباك اند مستوى "وجبة كاملة" (NutritionLog واحد لكل وجبة
  //    مُرسلة بالكامل)، مش لكل صنف لحاله زي localProgress المحلي. لما وجبة
  //    توصلها status=complete، منعتبر **كل** أصنافها متشيّكة (لأنو زر
  //    "Send Meal" أصلاً معطّل لحد ما كل الأصناف تتشيّك محلياً قبل الإرسال
  //    - راجع allItemsChecked بـ ActiveNutritionDay.jsx).
  const progress = {};

  apiLogs.forEach((log) => {
    if (log.status !== "complete") return;
    const location = mealLocationMap[log.meal];
    if (!location) return;

    const weekDays = schedule[location.week] || [];
    const dayObj = weekDays.find((d) => d.id === location.dayId);
    const mealObj = dayObj?.meals.find((m) => m.id === log.meal);
    if (!mealObj) return;

    if (!progress[location.week]) progress[location.week] = {};
    if (!progress[location.week][location.dayId]) progress[location.week][location.dayId] = {};

    mealObj.items.forEach((item) => {
      progress[location.week][location.dayId][String(item.uniqueId)] = true;
    });
  });

  return { program: legacyProgram, progress };
};

// 9. حساب رقم الأسبوع/اليوم "الحالي" بالخطة (Day1, Day2...) بدون أي ربط
// بتاريخ تقويمي حقيقي مخزّن - بينحسب رياضياً من عدد الأيام يلي عدّت من
// program.createdAt (نفس منطق الباك اند current_day_index() تماماً):
//   رقم_اليوم_بالخطة = (عدد الأيام المنقضية من تاريخ إنشاء الخطة) + 1
//   رقم_الأسبوع = صحيح_علوي((رقم_اليوم_بالخطة - 1) / 7) + 1
//   رقم_اليوم_بالأسبوع = ((رقم_اليوم_بالخطة - 1) % 7) + 1
// ⚠️ بتاخد program مباشرة (مش playerData) - المستخدم الوحيد لهاي الدالة
// (NutiritionProgramPlayer.jsx) عندو أصلاً الـ program الحقيقي المجلوب من
// الباك اند، فما داعي إعادة جلبه من جديد (نفس فلسفة computeWorkoutDayStatuses).
export const getCurrentDayNutritionStats = (program) => {
  const empty = { weekNumber: 1, dayNumber: 1, dayFound: false };

  if (!program || !program.schedule) return empty;

  const startDate = program.createdAt ? new Date(program.createdAt) : new Date();
  const today = new Date();
  startDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  const currentDayOfProgram = Math.max(diffDays + 1, 1); // ما ينزل تحت يوم 1

  const weekNumber = Math.floor((currentDayOfProgram - 1) / 7) + 1;
  const dayNumber = ((currentDayOfProgram - 1) % 7) + 1;

  const dayObj = program.schedule[weekNumber]?.find((d) => d.id === dayNumber);
  if (!dayObj) return { ...empty, weekNumber, dayNumber };

  return { weekNumber, dayNumber, dayFound: true };
};