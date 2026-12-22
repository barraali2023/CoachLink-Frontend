// import data from "../../../data/db-backend.json";
import data from "../../../../data/db-backend.json";

// 1. دالة لتهيئة البيانات في المرة الأولى
export const initializeStorage = () => {
  if (!localStorage.getItem("users_storage")) {
    localStorage.setItem("users_storage", JSON.stringify(data.users));
  }
  if (!localStorage.getItem("coaches_storage")) {
    localStorage.setItem("coaches_storage", JSON.stringify(data.coaches_data));
  }
};

// 2. دالة جلب بيانات المستخدم والمدرب بواسطة الـ ID
export const getCoachAndUserData = (currentId) => {
  const numericCurrentId = Number(currentId);
  const savedUsers = JSON.parse(localStorage.getItem("users_storage")) || data.users;
  const savedCoaches = JSON.parse(localStorage.getItem("coaches_storage")) || data.coaches_data;

  const matchedUser = savedUsers.find((u) => Number(u.id) === numericCurrentId);
  const matchedCoach = savedCoaches.find((c) => Number(c.userId) === numericCurrentId);

  return { matchedUser, matchedCoach };
};

// 3. دالة تحديث بيانات المدرب في الـ LocalStorage
export const updateCoachInStorage = (updatedCoach) => {
  const savedCoaches = JSON.parse(localStorage.getItem("coaches_storage")) || data.coaches_data;
  const updatedList = savedCoaches.map((c) => 
    c.userId === updatedCoach.userId ? updatedCoach : c
  );
  localStorage.setItem("coaches_storage", JSON.stringify(updatedList));
};



