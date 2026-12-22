import data from "../../../../data/db-backend.json"; // تأكد من صحة المسار حسب مشروعك

// 1. دالة لتهيئة البيانات في المرة الأولى
export const initializePlayerStorage = () => {
  // تهيئة المستخدمين إذا لم يكونوا موجودين
  if (!localStorage.getItem("users_storage")) {
    localStorage.setItem("users_storage", JSON.stringify(data.users));
  }
  // تهيئة بيانات اللاعبين
  if (!localStorage.getItem("players_storage")) {
    localStorage.setItem("players_storage", JSON.stringify(data.player_data));
  }
  // تهيئة الاشتراكات (اختياري لكن مفيد للاعب)
  if (!localStorage.getItem("subscriptions_storage")) {
    localStorage.setItem("subscriptions_storage", JSON.stringify(data.subscriptions));
  }
};

// 2. دالة جلب بيانات المستخدم واللاعب بواسطة الـ ID
export const getPlayerAndUserData = (currentUserId) => {
   if (!currentUserId) return { matchedUser: null, matchedPlayer: null };

  const numericId = Number(currentUserId);
  
  const savedUsers = JSON.parse(localStorage.getItem("users_storage")) || data.users;
  const savedPlayers = JSON.parse(localStorage.getItem("players_storage")) || data.player_data;



 const matchedUser = savedUsers.find((u) => Number(u.id) === numericId);
  const matchedPlayer = savedPlayers.find((p) => Number(p.userId) === numericId);

  return { 
    matchedUser: matchedUser || null, 
    matchedPlayer: matchedPlayer || null 
  };
  
};

// 3. دالة تحديث بيانات اللاعب في الـ LocalStorage
export const updatePlayerInStorage = (updatedPlayer) => {
  const savedPlayers = JSON.parse(localStorage.getItem("players_storage")) || data.player_data;
  const updatedList = savedPlayers.map((p) => 
    p.userId === updatedPlayer.userId ? updatedPlayer : p
  );
  localStorage.setItem("players_storage", JSON.stringify(updatedList));
};