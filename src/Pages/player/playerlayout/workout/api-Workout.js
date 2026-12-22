import { apiOrigin } from "./../../../../utils/origins";
// هاد ملف api  لكل ملفات ال workout
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// إرسال تنفيذ التمارين للباك اند - POST /api/workout-log/workout-log/ (LogWorkoutView، IsPlayer)
// الشكل يلي بتجهزه هاي الدالة مطابق تماماً لـ LogWorkoutView بالباك اند (Django):
//   { exercise: [ { program_day_exercise_id, note, sets: [ { set_number, reps, weight } ] } ] }
// ⚠️ المفتاح "exercise" مفرد وليس "exercises" - هيك بالضبط request.data.get('exercise').
export const sendWorkoutCompletionToBackend = async (payload) => {
  try {
    await axios.post(`${BACKEND_URL}/api/workout-log/workout-log/`, payload, {
      headers: authHeader(),
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, message: getApiErrorMessage(error, "Failed to save your workout. Please try again.") };
  }
};

// ============================================================================
// تجهيز قراءة برنامج اللاعب من الباك اند الحقيقي (WorkoutProfileView)
// ============================================================================
// المحول (adapter) تحت بيحوّل شكل استجابة الباك اند الحقيقي:
//   { program: { weeks: [ { number_week, days: [ { number_day, name_day,
//       exercises: [ { id, api_id_exercise, name, video_url, weight, sets, reps } ] } ] } ] },
//     logs: [ { id, program_day_exercise, note, status, date_day,
//       set_logs: [ { set_number, reps, weight } ] } ] }
// لنفس الشكل القديم يلي كل شاشات الفرونت (WorkoutOverview, ActiveWorkoutSession,
// WorkoutsTab) مبنية عليه أصلاً (schedule مفهرس برقم الأسبوع، logs مجمّعة لكل يوم).
// هيك ما بدنا نغيّر منطق العرض بالشاشات - بس نمرر البيانات الحقيقية من خلاله.
export const mapBackendWorkoutProfileToLegacyShape = (apiResponse, playerId) => {
  const apiProgram = apiResponse?.program;
  const apiLogs = apiResponse?.logs || [];

  if (!apiProgram) {
    return { program: null, logs: [] };
  }

  // 1) نبني schedule (object مفهرس برقم الأسبوع) من weeks (array)، وبنفس الوقت
  //    نبني خريطة exerciseId -> (أسبوعه ويومه) لاستخدامها بتجميع اللوجات تحت.
  //    ملاحظة: يوم الراحة بالباك اند = exercises فاضية، وهاد أصلاً بينطبق مباشرة
  //    على شرط isRest الموجود بالشاشات (day.items.length === 0) بدون أي تعديل.
  const schedule = {};
  const exerciseLocationMap = {};

  apiProgram.weeks.forEach((week) => {
    schedule[week.number_week] = week.days.map((day) => {
      const items = day.exercises.map((ex) => {
        exerciseLocationMap[ex.id] = {
          week: week.number_week,
          dayId: day.number_day,
          dayTitle: day.name_day,
        };
        return {
          id: ex.id, // نفس id ProgramDayExercise الحقيقي - لازم يبقى هو نفسو
          // لأنو هو يلي بينبعت لاحقاً كـ program_day_exercise_id وقت التسجيل
          api_id_exercise: ex.api_id_exercise,
          name: ex.name,
          sets: ex.sets,
          reps: ex.reps,
          weight: ex.weight,
          youtubeLink: ex.video_url,
        };
      });
      return { id: day.number_day, title: day.name_day, items };
    });
  });

  const legacyProgram = {
    id: apiProgram.id,
    playerId,
    name: apiProgram.name,
    schedule,
    createdAt: apiProgram.created_at,
  };

  // 2) نجمع اللوجات (كل وحدة بالباك اند تخص تمرين واحد بس) تحت مستوى اليوم،
  //    لأنو الشاشات القديمة (خصوصاً WorkoutsTab.jsx) مبنية على "لوج واحد لليوم
  //    الكامل فيه كل تمارينو" - loggedSets/notes هلق أصلاً مفهرسين بمعرّف
  //    التمرين جوا كل لوج يومي، فمطابقين تماماً لما الشاشات متوقعاه.
  const dayLogsMap = {};

  apiLogs.forEach((log) => {
    const location = exerciseLocationMap[log.program_day_exercise];
    if (!location) return; // تمرين مش موجود ضمن البرنامج الحالي (نادر) - تجاهله بأمان

    const key = `${location.week}-${location.dayId}`;
    if (!dayLogsMap[key]) {
      dayLogsMap[key] = {
        id: `log-${key}`,
        playerId,
        week: location.week,
        dayId: location.dayId,
        dayTitle: location.dayTitle,
        exerciseName: location.dayTitle,
        loggedSets: {},
        notes: {},
        submittedAt: log.date_day,
      };
    }

    const setsForExercise = {};
    (log.set_logs || []).forEach((setLog) => {
      setsForExercise[setLog.set_number] = {
        reps: String(setLog.reps),
        weight: String(setLog.weight),
        completed: true,
      };
    });

    dayLogsMap[key].loggedSets[log.program_day_exercise] = setsForExercise;
    dayLogsMap[key].notes[log.program_day_exercise] = log.note || "";
  });

  return { program: legacyProgram, logs: Object.values(dayLogsMap) };
};

// ============================================================================
// حساب حالة كل يوم (راحة / مخطط / مستمر / مكتمل / رصيد راحة مستهلك / غياب)
// ============================================================================
// نسخة جافاسكريبت مطابقة تماماً لدالة compute_workout_day_statuses() بالباك اند
// (Back-End/logs/views/workoutlog_views.py) - نفس الشروط بالضبط. الباك اند
// أصلاً برجع حقل day_status جاهز ضمن WorkoutProfileView، بس الفرونت مكتفي
// ذاتياً وبيحسبها locally بنفس النتيجة من program/logs المجلوبين أصلاً.
//
// بترجع object مفهرس بـ "رقم_الأسبوع-رقم_اليوم" => إحدى القيم:
//   "rest" | "planned" | "continue" | "complete" | "grace_used" | "truant"
export const computeWorkoutDayStatuses = (program, logs) => {
  if (!program?.schedule || !program?.createdAt) return {};

  const startAt = new Date(program.createdAt).getTime();
  const hoursElapsed = (Date.now() - startAt) / (1000 * 60 * 60);
  const currentDayIndex = Math.floor(hoursElapsed / 24) + 1;

  const statusMap = {};

  Object.keys(program.schedule)
    .map(Number)
    .forEach((weekNum) => {
      const days = program.schedule[weekNum] || [];
      const isDayRest = (day) =>
        day.items.length === 0 || (day.items.length === 1 && day.items[0].name === "Rest");

      // رصيد أيام الراحة لهاد الأسبوع (نفس rest_credit بالباك اند)
      const restCredit = days.filter(isDayRest).length;
      let missedSoFar = 0;

      days.forEach((day) => {
        const key = `${weekNum}-${day.id}`;

        if (isDayRest(day)) {
          statusMap[key] = "rest";
          return;
        }

        const dayIndex = (weekNum - 1) * 7 + Number(day.id);
        if (dayIndex > currentDayIndex) {
          statusMap[key] = "planned";
          return;
        }

        // هل كل تمارين هاد اليوم متسجلة؟ (نفس all_logged بالباك اند، بس هون
        // بنتأكد من وجود قيم فعلية بالـ loggedSets بدل exists() على الداتابيز)
        const dayLog = logs.find(
          (log) => Number(log.week) === Number(weekNum) && String(log.dayId) === String(day.id)
        );
        const allLogged = day.items.every((item) => {
          const sets = dayLog?.loggedSets?.[item.id];
          return sets && Object.values(sets).some((s) => s?.reps || s?.weight);
        });

        if (dayIndex === currentDayIndex) {
          statusMap[key] = allLogged ? "complete" : "continue";
        } else if (allLogged) {
          statusMap[key] = "complete";
        } else {
          missedSoFar += 1;
          statusMap[key] = missedSoFar <= restCredit ? "grace_used" : "truant";
        }
      });
    });

  return statusMap;
};

// جلب بروفايل تمارين اللاعب من الباك اند - GET /api/workout-log/workout-tap/<player_profile_id>/
// (WorkoutProfileView، IsAuthenticated + فحص يدوي: اللاعب نفسو أو كوتشو المشترك معو).
// ⚠️ playerId هون لازم يكون PlayerProfile.id (مش User.id) - راجع player_profile_id
// المضاف حديثاً باستجابة GET /api/player/dashboard/.
export const fetchWorkoutProfileFromBackend = async (playerId) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/workout-log/workout-tap/${playerId}/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return null;
  }
};
