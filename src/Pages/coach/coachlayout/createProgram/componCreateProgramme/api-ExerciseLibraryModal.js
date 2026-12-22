import { apiOrigin } from "./../../../../../utils/origins";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// ============================================================================
// بحث التمارين من الباك اند الحقيقي - GET /api/programs/exercises/?search=<term>
// (ExerciseSearchView، IsVerifiedCoach فقط - بروكسي بيخبي مفتاح ExerciseDB
// السري، ما تحطش أي مفتاح API هون بالفرونت إطلاقاً).
// ⚠️ لو search فاضي، الباك اند بيرجع قائمة عامة (مش بيرفض الطلب).
// ============================================================================
export const fetchExercisesFromBackend = async (searchTerm) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/programs/exercises/`, {
      headers: authHeader(),
      params: searchTerm ? { search: searchTerm } : {},
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return [];
  }
};

// المحول (adapter): استجابة ExerciseSearchView الحقيقية
//   [{ id, name, target, body_part, equipment }]
// ⚠️ فرق جوهري عن المكتبة المحلية القديمة: ما في حقل image إطلاقاً -
// ExerciseDB (المزوّد الخارجي) ما بيرجع صورة/gif مع نتيجة البحث. لهيك
// ExerciseLibraryModal.jsx صار فيه أيقونة افتراضية ثابتة (FitnessCenterIcon)
// مكان <img src={exercise.image}> لما exercise.image مش موجود.
export const mapBackendExercisesToLegacyShape = (apiExercises) => {
  return (apiExercises || []).map((ex) => ({
    id: ex.id,
    name: ex.name,
    target: ex.target,
    body_part: ex.body_part,
    equipment: ex.equipment,
    image: null, // ما في صورة حقيقية من الباك اند - راجع الملاحظة فوق
  }));
};