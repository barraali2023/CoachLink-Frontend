import { apiOrigin, socketOrigin } from "./../../../../utils/origins";
import axios from "axios";
import { authHeader, getApiErrorMessage } from "../../../../utils/auth";

const BACKEND_URL = apiOrigin;

// ============================================================================
// قائمة المحادثات الحقيقية - GET /api/chat/conversations/ (ConversationListView)
// ============================================================================
export const fetchConversationsFromBackend = async () => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/chat/conversations/`, {
      headers: authHeader(),
    });
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return [];
  }
};

// المحول (adapter): استجابة ConversationListView الحقيقية
//   [{ id, other_user:{id,name,image}, is_active, last_message:{preview,sent_at,has_attachment}, updated_at }]
// id هون = other_user.id (User.id تبع اللاعب)، conversationId = ChatConversation.id
// الحقيقي - لازم يترسل لـ /messages/ ولفتح اتصال الـ WebSocket بعدين.
export const mapBackendConversationsToLegacyShape = (apiConversations) => {
  return (apiConversations || []).map((c) => ({
    id: c.other_user.id,
    name: c.other_user.name,
    avatar: c.other_user.image,
    isActive: c.is_active,
    conversationId: c.id,
    lastMessageId: c.last_message ? new Date(c.last_message.sent_at).getTime() : 0,
  }));
};

// ============================================================================
// لاعبو الكوتش النشطين حالياً - لدمجهم بقائمة المحادثات (نفس /api/coach/my-players/)
// ============================================================================
// ChatConversation بينخلق بس عند أول رسالة (SendMessageView.get_or_create) - فلاعب
// مشترك جديد ما بعتلو حدا رسالة بعد ما رح يظهر أبداً بـ fetchConversationsFromBackend
// فوق. لازم "نخترعلو" مكان بالقائمة يدوياً حتى الكوتش يقدر يبلش يحكي معو.
export const fetchActivePlayersForChatFromBackend = async () => {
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

// user_id (User.id الحقيقي) أضيف حديثاً لـ CoachPlayerCardSerializer خصيصاً
// لهاي الشاشة (راجع users/serializers/coach_serializers.py) - قبلها كان
// بس card.player = PlayerProfile.id، مش صالح لـ receiver_id.
// بنفلتر status === "active" بس - نفس قيد "بس المشترك بخطة نشطة يقدر يبلش
// تواصل جديد" يلي الباك اند بيفرضو فعلياً بـ SendMessageView (403 غير هيك).
export const mapBackendActivePlayersForChatToLegacyShape = (apiResponse) => {
  const cards = apiResponse?.players_cards || [];
  return cards
    .filter((card) => card.status === "active")
    .map((card) => ({
      id: card.user_id,
      name: card.full_name,
      avatar: card.image_profile_url,
      isActive: true,
      conversationId: null,
      lastMessageId: 0,
    }));
};

// ============================================================================
// رسائل محادثة وحدة - GET /api/chat/conversations/<conversationId>/messages/
// ============================================================================
export const fetchConversationMessagesFromBackend = async (conversationId) => {
  try {
    const response = await axios.get(
      `${BACKEND_URL}/api/chat/conversations/${conversationId}/messages/`,
      { headers: authHeader() }
    );
    return response.data;
  } catch (error) {
    // eslint-disable-next-line no-console
    
    return [];
  }
};

// المحول (adapter): استجابة ConversationMessagesView الحقيقية
//   [{ id, chat, sent_by, content, attachment, attachment_type, status, sent_at }]
// لنفس شكل الرسائل القديم يلي الشاشة مبنية عليه: { id, senderId, receiverId,
// text, media, mediaType, time, status }. الباك اند ما بيرجع receiverId
// صراحة (المحادثة نفسها هي الحاوية) - فبنستنتجه: الطرف التاني لو أنا
// المرسل، وإلا أنا. attachment جاي كـ رابط مطلق كامل (context={'request'}
// انمرر بالباك اند) - يصير يترسم مباشرة بـ <img src=.../> بدون أي بادئة.
export const mapBackendMessagesToLegacyShape = (apiMessages, myUserId, otherUserId) => {
  return (apiMessages || []).map((m) => ({
    id: m.id,
    senderId: m.sent_by,
    receiverId: m.sent_by === myUserId ? otherUserId : myUserId,
    text: m.content || "",
    media: m.attachment || null,
    mediaType: m.attachment_type || null,
    time: new Date(m.sent_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    status: m.status,
  }));
};

// ============================================================================
// إرسال رسالة حقيقية - POST /api/chat/messages/ (SendMessageView)
// ============================================================================
// multipart/form-data إجباري (مش JSON عادي) لأنو ممكن فيها ملف مرفق حقيقي
// (File خام، مش Base64) - attachment/attachment_type اختياريين، لازم يكون
// في content أو attachment (يتحقق منها الباك اند SendMessageInputSerializer).
export const sendMessageToBackend = async ({ receiver_id, content, attachment, attachment_type }) => {
  try {
    const form = new FormData();
    form.append("receiver_id", receiver_id);
    if (content) form.append("content", content);
    if (attachment) form.append("attachment", attachment);
    if (attachment_type) form.append("attachment_type", attachment_type);

    const response = await axios.post(`${BACKEND_URL}/api/chat/messages/`, form, {
      headers: { ...authHeader(), "Content-Type": "multipart/form-data" },
    });
    return { ok: true, data: response.data };
  } catch (error) {
    return { ok: false, message: getApiErrorMessage(error, "Failed to send message. Please try again.") };
  }
};

// ============================================================================
// اتصال WebSocket اللحظي بمحادثة وحدة - ws://host/ws/chat/<conversationId>/?token=...
// ============================================================================
// التوكن بيترسل كـ query param (مش Authorization header) لأنو المتصفح ما
// بيسمح تحط headers مخصصة وقت فتح اتصال WebSocket (راجع chats/middleware.py
// بالباك اند - JWTAuthMiddleware بيقرا نفس هاد الـ query param بالضبط).
// شكل الرسالة الواردة (event.data بعد JSON.parse) مطابق تماماً لـ
// ChatMessageSerializer، فتقدر تمررها مباشرة لـ mapBackendMessagesToLegacyShape.
export const connectChatWebSocket = (conversationId, onNewMessage) => {
  const token = localStorage.getItem("access_token") || sessionStorage.getItem("access_token");
  const socket = new WebSocket(`${socketOrigin}/ws/chat/${conversationId}/?token=${token}`);
  socket.onmessage = (event) => {
    const newMessage = JSON.parse(event.data);
    onNewMessage(newMessage);
  };
  socket.onerror = (err) => {
    // eslint-disable-next-line no-console
    
  };
  return socket;
};
