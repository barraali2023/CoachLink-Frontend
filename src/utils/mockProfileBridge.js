import backendData from "../data/db-backend.json";

// ===============================================================================
// جسر مؤقت بين التسجيل الحقيقي (Auth) وباقي صفحات الفروند يلي لسا مش مربوطة
// بالباك اند (Dashboard, Player list, بروفايل الكوتش...). الباك اند نفسه بينشئ
// CoachProfile/PlayerProfile الحقيقية تلقائياً وقت التسجيل - هاي الدوال بس بتحط
// نسخة محلية (localStorage) عشان الصفحات القديمة تضل شغالة لحد ما تنربط هي كمان.
//
// مهم: لازم نحافظ دايماً على الـ id الحقيقي الراجع من الباك اند بالضبط (بدون ما
// نستبدلو بعداد محلي وهمي)، وإلا أي طلب لاحق بيعتمد على player_id/coach_id
// الحقيقي (بروفايل، أوزان، تمارين...) رح ينكسر.
// ===============================================================================

export const saveUserToStorage = (newUser) => {
  const currentLocalUsers =
    JSON.parse(localStorage.getItem("users_storage")) || backendData.users;

  const updatedUsersList = [...currentLocalUsers, newUser];
  localStorage.setItem("users_storage", JSON.stringify(updatedUsersList));

  return newUser;
};

export const initiateCoachData = (newUserId) => {
  const currentCoaches =
    JSON.parse(localStorage.getItem("coaches_storage")) || backendData.coaches_data;

  // حساب الـ ID التالي لسجل المدرب المحلي (ما إلو علاقة بـ id المستخدم الحقيقي)
  const nextCoachId = currentCoaches.length > 0
    ? Math.max(...currentCoaches.map((c) => Number(c.id))) + 1
    : 1;

  const newCoachTemplate = {
    id: nextCoachId,
    userId: Number(newUserId),
    status: "beforeupload",
    submitted_at: new Date().toISOString(),
    certificate_img: "",
    specialization: [],
    mockTransformations: [],
    packages: [],
    rating: 0,
    Reviews: 0,
    bio: "",
    activeplayer: 0,
    experience: 0,
    totalplayer: 0,
    revenue: 0,
    social_links: { instagram: "", youtube: "", whatsapp: "", facebook: "" },
    isSurveyDone: false,
  };

  localStorage.setItem(
    "coaches_storage",
    JSON.stringify([...currentCoaches, newCoachTemplate]),
  );
};

export const initiatePlayerData = (newUserId) => {
  const currentPlayerRecords =
    JSON.parse(localStorage.getItem("player_data_storage")) || backendData.player_data;

  const nextPlayerRecordId = currentPlayerRecords.length > 0
    ? Math.max(...currentPlayerRecords.map((p) => Number(p.id))) + 1
    : 1;

  const newPlayerTemplate = {
    id: nextPlayerRecordId,
    userId: Number(newUserId),
    submitted_at: new Date().toISOString(),
    status: "active",
    goal: "",
    subscriptions: false,
  };

  const updatedPlayers = [...currentPlayerRecords, newPlayerTemplate];
  localStorage.setItem("player_data_storage", JSON.stringify(updatedPlayers));
};

// وظيفة التوجيه المشتركة بعد أي تسجيل جديد ناجح (Email/Password أو Google) -
// بتخزن الجلسة، بتبني الجسر المحلي، وبتوجه حسب الرتبة.
export const navigateAfterSignUp = (user, navigate) => {
  localStorage.setItem("currentUser", JSON.stringify(user));
  localStorage.setItem("currentUserId", JSON.stringify(user.id));

  if (user.role === "coach") {
    initiateCoachData(user.id);
    navigate("/coachlayout/profile-coach-private", { state: { userId: user.id } });
  } else {
    initiatePlayerData(user.id);
    navigate("/CoachesList");
    localStorage.removeItem("redirectAfterSignup");
  }
};
