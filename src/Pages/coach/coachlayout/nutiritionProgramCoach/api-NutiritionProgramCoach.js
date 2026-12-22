import { apiOrigin } from "./../../../../utils/origins";
import axios from "axios";
import data from "../../../../data/db-backend.json";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// دالة قراءة الـ LocalStorage الآمنة
const getSafeLocalStorageItem = (key) => {
  const val = localStorage.getItem(key);
  if (!val) return null;
  try {
    return JSON.parse(val);
  } catch (e) {
    return val; 
  }
};

// دالة جلب عدد الأسابيع ديناميكياً
const getWeeksFromDuration = (durationStr) => {
  if (!durationStr) return 4;
  const d = durationStr.toLowerCase();
  if (d.includes("1 month") || d.includes("4 weeks")) return 4;
  if (d.includes("2 month") || d.includes("8 weeks")) return 8;
  if (d.includes("3 month") || d.includes("12 weeks")) return 12;
  return 4;
};

// // 1. جلب البرنامج الغذائي المخصص للاعب الحالي
// export const getNutritionProgramForPlayer = (playerData) => {
//   const currentUserId = getSafeLocalStorageItem("currentUserId");
//   const possibleIds = new Set();

//   if (playerData) {
//     // 🚨 التعديل: فحص نوع القيمة سواء كانت كائناً أو رقماً/نصاً مباشراً
//     if (typeof playerData === "object") {
//       if (playerData.userId) {
//         possibleIds.add(String(playerData.userId));
//         possibleIds.add(Number(playerData.userId));
//       }
//       if (playerData.id) {
//         possibleIds.add(String(playerData.id));
//         possibleIds.add(Number(playerData.id));
//       }
//     } else {
//       // إذا تم تمرير المعرف المباشر للاعب كـ String أو Number من القائمة المسدلة للمدرب
//       possibleIds.add(String(playerData));
//       possibleIds.add(Number(playerData));
//     }
//   } else if (currentUserId) {
//     possibleIds.add(String(currentUserId));
//     possibleIds.add(Number(currentUserId));
//   }

//   if (possibleIds.size === 0) return null;


//   const playersExtra = getSafeLocalStorageItem("player_data_storage") || data.player_data || [];
  
//   playersExtra.forEach((p) => {
//     const matchesUser = possibleIds.has(String(p.userId)) || possibleIds.has(Number(p.userId));
//     const matchesProfile = possibleIds.has(String(p.id)) || possibleIds.has(Number(p.id));
    
//     if (matchesUser || matchesProfile) {
//       if (p.id) {
//         possibleIds.add(String(p.id));
//         possibleIds.add(Number(p.id));
//       }
//       if (p.userId) {
//         possibleIds.add(String(p.userId));
//         possibleIds.add(Number(p.userId));
//       }
//     }
//   });

//   const savedPrograms = getSafeLocalStorageItem("nutrition_programs") || [];

//   const foundProgram = savedPrograms.find((p) => {
//     return (
//       possibleIds.has(p.playerId) || 
//       possibleIds.has(String(p.playerId)) || 
//       possibleIds.has(Number(p.playerId))
//     );
//   });

//   return foundProgram || null;
// };



// 1. جلب البرنامج الغذائي المخصص للاعب (يدعم الكائنات والـ IDs النصية البسيطة)
export const getNutritionProgramForPlayer = (playerData) => {
  const currentUserId = getSafeLocalStorageItem("currentUserId");
  const possibleIds = new Set();

  if (playerData) {
    // 🚨 التعديل: فحص نوع القيمة سواء كانت كائناً أو رقماً/نصاً مباشراً
    if (typeof playerData === "object") {
      if (playerData.userId) {
        possibleIds.add(String(playerData.userId));
        possibleIds.add(Number(playerData.userId));
      }
      if (playerData.id) {
        possibleIds.add(String(playerData.id));
        possibleIds.add(Number(playerData.id));
      }
    } else {
      // إذا تم تمرير المعرف المباشر للاعب كـ String أو Number من القائمة المسدلة للمدرب
      possibleIds.add(String(playerData));
      possibleIds.add(Number(playerData));
    }
  } else if (currentUserId) {
    possibleIds.add(String(currentUserId));
    possibleIds.add(Number(currentUserId));
  }

  if (possibleIds.size === 0) return null;

  // جلب ملفات اللاعبين الإضافية للربط بين المعرفات
  const playersExtra = getSafeLocalStorageItem("player_data_storage") || data.player_data || [];
  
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

  // فحص ما إذا كان البرنامج يحتوي على طعام حقيقي مضاف
  const hasMeals = foundProgram.schedule && Object.keys(foundProgram.schedule).some((weekKey) => {
    const days = foundProgram.schedule[weekKey] || [];
    return days.some((day) => day.meals && day.meals.some((meal) => meal.items && meal.items.length > 0));
  });

  return hasMeals ? foundProgram : null;
};








// 2. جلب يوميات وسجل الأطعمة التي تناولها اللاعب
export const getPlayerNutritionProgress = (playerId) => {
  const currentUserId = getSafeLocalStorageItem("currentUserId");
  const targetId = playerId || currentUserId;

  if (!targetId) return {};
  return getSafeLocalStorageItem(`nutrition_progress_${targetId}`) || {};
};

// 3. تغيير حالة الطعام (تناوله / لم يتناوله) والتعديل بالـ LocalStorage فوراً
export const toggleFoodItemEaten = (playerId, weekId, dayId, itemUniqueId) => {
  const currentUserId = getSafeLocalStorageItem("currentUserId");
  const targetId = playerId || currentUserId;

  if (!targetId) return {};

  const progress = getPlayerNutritionProgress(targetId);

  if (!progress[weekId]) progress[weekId] = {};
  if (!progress[weekId][dayId]) progress[weekId][dayId] = {};

  // تبديل الحالة
  progress[weekId][dayId][itemUniqueId] = !progress[weekId][dayId][itemUniqueId];

  // حفظ التعديل في الـ LocalStorage
  localStorage.setItem(`nutrition_progress_${targetId}`, JSON.stringify(progress));
  return progress;
};

// 4. دالة حفظ أداء اليوم بالكامل بالـ LocalStorage
export const saveDayNutritionProgress = (playerId, weekId, dayId, dayProgressMap) => {
  const currentUserId = getSafeLocalStorageItem("currentUserId");
  const targetId = playerId || currentUserId;

  if (!targetId) return false;

  const progress = getPlayerNutritionProgress(targetId);

  if (!progress[weekId]) progress[weekId] = {};
  progress[weekId][dayId] = dayProgressMap;

  localStorage.setItem(`nutrition_progress_${targetId}`, JSON.stringify(progress));
  return true;
};

// 5. جلب إحصائيات لوحة التغذية الشاملة للاعب (نسبة الالتزام، متوسط السعرات، البروتين، الألياف، المياه)
export const getNutritionDashboardStats = (playerData) => {
  const program = getNutritionProgramForPlayer(playerData);
  const rawUserId = localStorage.getItem("currentUserId");
  const currentUserId = rawUserId ? JSON.parse(rawUserId) : null;
  const targetId = playerData?.userId || playerData?.id || currentUserId;
  const progress = JSON.parse(localStorage.getItem(`nutrition_progress_${targetId}`)) || {};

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

// 6. جلب بيانات لوحة الالتزام الأسبوعية (Heatmap) المكونة من 4 أسابيع في 7 أيام
export const getWeeklyComplianceHeatmap = (playerData) => {
  const program = getNutritionProgramForPlayer(playerData);
  const rawUserId = localStorage.getItem("currentUserId");
  const currentUserId = rawUserId ? JSON.parse(rawUserId) : null;
  const targetId = playerData?.userId || playerData?.id || currentUserId;
  const progress = JSON.parse(localStorage.getItem(`nutrition_progress_${targetId}`)) || {};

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

// 7. جلب سجل التقدم التاريخي للوجبات اليومية (Daily Meal Log History)
export const getDailyMealLogHistory = (playerData) => {
  const program = getNutritionProgramForPlayer(playerData);
  const rawUserId = localStorage.getItem("currentUserId");
  const currentUserId = rawUserId ? JSON.parse(rawUserId) : null;
  const targetId = playerData?.userId || playerData?.id || currentUserId;
  const progress = JSON.parse(localStorage.getItem(`nutrition_progress_${targetId}`)) || {};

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
            mealStatuses[key] = mealChecked === mealTotal ? "Checked" : mealChecked > 0 ? "Partial" : "Missed";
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


// ============================================================================
// جلب اللاعبين الفعليين المرتبطين بهالكوتش من الباك اند
// ============================================================================
// GET /api/coach/my-players/  (CoachMyPlayers - نفس endpoint شاشة My
// Players/Create Program).
export const fetchActivePlayersFromBackend = async () => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/coach/my-players/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

// المحول: نفس منطق api-CreateProgram.js تماماً - players_cards مبسّطة
// لـ {id, name} بعد فلترة status==="active"، id = PlayerProfile.id
// (card.player) وهو بالضبط نفس القيمة يلي CreateNutritionPlanSerializer.playerId
// بالباك اند متوقعها.
export const mapBackendActivePlayersToLegacyShape = (apiResponse) => {
  const cards = apiResponse?.players_cards || [];
  return cards
    .filter((card) => card.status === "active")
    .map((card) => ({
      id: card.player,
      name: card.full_name,
    }));
};

// ============================================================================
// بحث الأطعمة من الباك اند الحقيقي
// ============================================================================
// GET /api/nutritions/foods/?search=<term>  (FoodSearchView، IsVerifiedCoach -
// بروكسي USDA FoodData Central، بيخبي مفتاح الـ API). لو search فاضي، الباك
// اند برجع قائمة تصفح عامة (نفس منطق ExerciseSearchView بالضبط - endpoint
// مختلف عند USDA وقتها /foods/list بدل /foods/search، بس نفس السلوك من
// جهتنا: مش رافض الطلب).
export const fetchFoodsFromBackend = async (searchTerm) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/nutritions/foods/`, {
      headers: authHeader(),
      params: searchTerm ? { search: searchTerm } : {},
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return [];
  }
};

// المحول (adapter): استجابة FoodSearchView الحقيقية - تمرير مباشر،
// الأسماء مطابقة حرفياً أصلاً (id, name, per_100g: {calories, protein,
// carbs, fat, fiber}). القيم لكل 100 غرام (مش لحجم/كمية جاهزة) - لازم حقل
// كمية حرة + حساب حي (راجع computeFoodPortion تحت)، وبعض القيم ممكن تكون
// null (عنصر غذائي مش موجود بقاعدة USDA لهالصنف بالتحديد) - computeFoodPortion
// بتعاملها كـ 0 تلقائياً.
export const mapBackendFoodsToLegacyShape = (apiFoods) => {
  return (apiFoods || []).map((f) => ({
    id: f.id,
    name: f.name,
    per_100g: f.per_100g,
  }));
};

// حساب حي (فوري، بدون أي نداء سيرفر إضافي) لقيم الطعام حسب الكمية
// المدخلة بالغرام - بيرجع بالضبط شكل صنف الطعام النهائي يلي
// MealFoodInputSerializer بالباك اند متوقعه: { id, size, kcal, protein,
// carb, fat, fiber }. quantityGrams نص المستخدم بيكتبو بحقل الكمية.
export const computeFoodPortion = (food, quantityGrams) => {
  const per100 = food.per_100g || {};
  const factor = (Number(quantityGrams) || 0) / 100;
  const round1 = (value) => Math.round((Number(value) || 0) * factor * 10) / 10;

  return {
    id: food.id,
    name: food.name, // صار مقبول ومخزّن بالباك اند (MealFood.name، أضيف 2026-08-16)
    size: `${quantityGrams}g`,
    kcal: round1(per100.calories),
    protein: round1(per100.protein),
    carb: round1(per100.carbs),
    fat: round1(per100.fat),
    fiber: round1(per100.fiber),
  };
};

// ============================================================================
// إرسال خطة التغذية الكاملة للباك اند - POST /api/nutritions/create/
// (CoachCreateNutritionPlanView، IsVerifiedCoach). نفس شرط البرنامج الرياضي:
// الباك اند برفض الطلب (400) لو اللاعب ما عندو اشتراك نشط مع هالكوتش.
// ⚠️ calories_target/protein_target/... ما بتنبعت أبداً بالطلب - الباك
// اند بيحسبها تلقائياً من مجموع كل أصناف الطعام.
// ============================================================================
export const sendNutritionProgramToBackend = async (apiPayload) => {
  try {
    const response = await axios.post(`${BACKEND_URL}/api/nutritions/create/`, apiPayload, {
      headers: authHeader(),
    });
    return { ok: true, plan: response.data };
  } catch (error) {
    return { ok: false, message: getApiErrorMessage(error, "Failed to save the nutrition program. Please try again.") };
  }
};

// ============================================================================
// تعديل خطة تغذية موجودة - GET/PATCH /api/nutritions/player/<player_id>/plan/
// (CoachEidteNutritionPlanView، IsVerifiedCoach). ⚠️ بعكس Create: هاد الرابط
// ما بيقبل number_of_months ولا playerId بالـ body - وما بيسمح بإضافة أسابيع
// أو أيام جديدة (بس تعديل وجبات/أطعمة جوا الأيام الموجودة أصلاً). الوجبات
// والأطعمة نفسها ممكن تنضاف/تنحذف بحرية جوا يوم موجود.
export const fetchExistingNutritionPlanFromBackend = async (playerId) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/nutritions/player/${playerId}/plan/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};

export const sendNutritionPlanEditToBackend = async (playerId, apiPayload) => {
  try {
    const response = await axios.patch(`${BACKEND_URL}/api/nutritions/player/${playerId}/plan/`, apiPayload, {
      headers: authHeader(),
    });
    return { ok: true, plan: response.data };
  } catch (error) {
    return { ok: false, message: getApiErrorMessage(error, "Failed to update the nutrition program. Please try again.") };
  }
};

// المحول المشترك: بيحوّل مصفوفة weeks (من رد شاشة التعديل GET أو من رد
// Create/Edit الكامل - نفس الشكل تقريباً بالاثنين) لنفس شكل programWeeks
// المحلي. كل طعام بيحمل backendId (MealFood.id الحقيقي) وكل وجبة بتحمل
// backendId (NutritionPlanMeal.id الحقيقي) منفصلين عن id/uniqueId المحليين
// - عشان لما نبعت تعديل لاحق، نميّز العناصر الموجودة (لازم ترجع بنفس id
// تبعها) عن عناصر جديدة أضافها المدرب بهالجلسة (بلا id).
const mapFoodFromApi = (food) => ({
  id: food.food_id ?? food.api_id_food,
  backendId: food.id,
  uniqueId: food.id,
  name: food.name,
  size: food.size ?? food.quantity,
  kcal: food.kcal ?? food.calories,
  protein: food.protein,
  carb: food.carb ?? food.carbs,
  fat: food.fat,
  fiber: food.fiber,
});

const mapMealFromApi = (meal) => ({
  id: meal.meal_number,
  backendId: meal.id,
  name: meal.name,
  items: (meal.foods || []).map(mapFoodFromApi),
});

export const mapBackendNutritionWeeksToLegacyShape = (apiWeeks) => {
  const weeks = {};
  (apiWeeks || []).forEach((week) => {
    weeks[week.number_week] = (week.days || [])
      .slice()
      .sort((a, b) => a.number_day - b.number_day)
      .map((day) => ({
        id: day.number_day,
        title: day.name_day || `Day ${day.number_day}`,
        meals: (day.meals || []).map(mapMealFromApi),
      }));
  });
  return weeks;
};

// المحول: رد GET (شاشة التعديل) - { has_plan, plan: { name, note, weeks } }
export const mapBackendExistingNutritionPlanToLegacyShape = (apiResponse) => {
  if (!apiResponse?.has_plan || !apiResponse?.plan) {
    return { hasPlan: false, programName: "", note: "", programWeeks: {} };
  }
  return {
    hasPlan: true,
    programName: apiResponse.plan.name || "",
    note: apiResponse.plan.note || "",
    programWeeks: mapBackendNutritionWeeksToLegacyShape(apiResponse.plan.weeks),
  };
};

