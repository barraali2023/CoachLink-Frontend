import React, { useState, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Box,
  Typography,
  Avatar,
  TextField,
  InputAdornment,
  IconButton,
  Stack,
  Divider,
  Button,
  styled,
  alpha,
  useTheme,
} from "@mui/material";

import {
  fetchConversationsFromBackend,
  mapBackendConversationsToLegacyShape,
  fetchActivePlayersForChatFromBackend,
  mapBackendActivePlayersForChatToLegacyShape,
  fetchConversationMessagesFromBackend,
  mapBackendMessagesToLegacyShape,
  sendMessageToBackend,
  connectChatWebSocket,
} from "./api-MessageCoach";
import { sendPlayerInvitationToBackend } from "../componCoach/api-InvitePlayerModal";

import InvitePlayerModal from "../componCoach/InvitePlayerModal";
import CloseIcon from "@mui/icons-material/Close";

import SearchIcon from "@mui/icons-material/Search";
import SendIcon from "@mui/icons-material/Send";
import ForumIcon from "@mui/icons-material/Forum"; // أيقونة بديلة للرسالة الفارغة
import { useOutletContext } from "react-router-dom";

import AddIcon from "@mui/icons-material/Add";
import CheckIcon from "@mui/icons-material/Check"; // صح واحد
import DoneAllIcon from "@mui/icons-material/DoneAll"; // صحين
const MainChatWrapper = styled(Box)(({ theme }) => ({
  display: "flex",
  // height:"100%",
  height: "calc(100vh - 5vh)",
  backgroundColor: theme.palette.background.paper,
  borderRadius: "24px",
  overflow: "hidden",
  border: `1px solid ${theme.palette.divider}`,
  boxShadow:
    theme.palette.boxShadow?.MuiCard || "0px 4px 20px rgba(0,0,0,0.05)",
}));

const SidebarContainer = styled(Box)(({ theme }) => ({
  width: "15%",
  display: "flex",
  flexDirection: "column",
  borderRight: `1px solid ${theme.palette.divider}`,
  transition: "width 0.3s ease",
  // في الشاشات الأصغر من sm (600px)
  [theme.breakpoints.down("sm")]: {
    width: "80px",
  },

}));

const ChatWindow = styled(Box)(({ theme }) => ({
  flexGrow: 1,
  display: "flex",
  flexDirection: "column",
  backgroundColor: alpha(theme.palette.background.default, 0.5),
}));

const MessageList = styled(Box)({
  flexGrow: 1,
  padding: "24px",
  overflowY: "auto",
  display: "flex",
  flexDirection: "column",
  gap: "16px",
});

const ContactItem = styled(Box, {
  shouldForwardProp: (prop) => prop !== "active",
})(({ theme, active }) => ({
  padding: "16px 20px",
  display: "flex",
  alignItems: "center",
  gap: "16px",
  cursor: "pointer",
  transition: "all 0.2s ease",
  backgroundColor: active
    ? alpha(theme.palette.primary.main, 0.1)
    : "transparent",
  borderLeft: active
    ? `4px solid ${theme.palette.primary.main}`
    : "4px solid transparent",
  "&:hover": {
    backgroundColor: alpha(theme.palette.primary.main, 0.05),
  },

  [theme.breakpoints.down("sm")]: {
    justifyContent: "center", // توسيط الأفاتار
    padding: "12px 0",
    gap: 0,
  },



}));

const Bubble = styled(Box, {
  shouldForwardProp: (prop) => prop !== "isCoach",
})(({ theme, isCoach }) => ({
  maxWidth: "75%",
  padding: "12px 20px",
  fontSize: "0.95rem",
  lineHeight: 1.5,
  borderRadius: isCoach ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
  backgroundColor: isCoach
    ? theme.palette.primary.main
    : theme.palette.background.paper,
  color: isCoach ? "#ffffff" : theme.palette.text.primary,
  boxShadow: isCoach ? "none" : "0px 4px 12px rgba(0,0,0,0.05)",
  alignSelf: isCoach ? "flex-end" : "flex-start",
}));

const EmptyContainer = styled(Box)({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  height: "100%",
  textAlign: "center",
  padding: "40px",
});

const CustomSearchField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    backgroundColor: alpha(theme.palette.divider, 0.05),
    "& fieldset": { border: "none" },
  },
}));

const NoResultsContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: theme.spacing(4, 2),
  textAlign: "center",
  flexGrow: 1,
}));

const PreviewContainer = styled(Box)(({ theme }) => ({
  position: "relative",
  padding: "8px",
  backgroundColor: alpha(theme.palette.primary.main, 0.05),
  borderRadius: "12px",
  marginBottom: "8px",
  display: "inline-block",
  maxWidth: "200px",
}));

const MessageCoach = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const context = useOutletContext();
  const coachData = context?.userData; // بيانات المستخدم الحالي (User.id الحقيقي بـ coachData.id)
  const coachId = coachData?.id;
  const theme = useTheme();

  const { t } = useTranslation("translation", { keyPrefix: "messageCoach" });


  // محادثات حقيقية عندها ChatConversation فعلي + لاعبين نشطين لسا ما
  // بعتلهم حدا رسالة (ما عندهم محادثة بعد) - contacts تحت بتدمجهم مع بعض
  const [conversations, setConversations] = useState([]);
  const [activePlayersNoConvo, setActivePlayersNoConvo] = useState([]);

  const [activeContactId, setActiveContactId] = useState(null); // = User.id تبع اللاعب النشط حالياً
  const [currentChatMessages, setCurrentChatMessages] = useState([]);

  const [textInput, setTextInput] = useState("");
  const [pendingFile, setPendingFile] = useState(null); // File خام (مش Base64)
  const [pendingFilePreview, setPendingFilePreview] = useState(null); // object URL للمعاينة بس
  const [pendingFileType, setPendingFileType] = useState(null); // image أو video
  const [isSending, setIsSending] = useState(false);

  const [isLoading, setIsLoading] = useState(true); // حالة تحميل البيانات

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const [openInviteModal, setOpenInviteModal] = useState(false);

  // جلب قائمة المحادثات الحقيقية + اللاعبين النشطين اللي ما عندهم محادثة
  // بعد - دالة مشتركة نعيد نداءها بعد كل إرسال رسالة (نمط "إعادة التحميل
  // بعد الحفظ" المتبع بباقي المشروع) حتى تنعكس آخر رسالة/ترتيب القائمة.
  const loadContacts = async () => {
    const [rawConversations, rawPlayers] = await Promise.all([
      fetchConversationsFromBackend(),
      fetchActivePlayersForChatFromBackend(),
    ]);
    setConversations(mapBackendConversationsToLegacyShape(rawConversations));
    setActivePlayersNoConvo(mapBackendActivePlayersForChatToLegacyShape(rawPlayers));
  };

  useEffect(() => {
    if (!coachId) return;
    (async () => {
      await loadContacts();
      setIsLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coachId]);

  // دمج المحادثات الحقيقية مع اللاعبين النشطين اللي لسا ما عندهم محادثة
  // (بدون تكرار - لو ظهر اللاعب بالمحادثات الحقيقية أصلاً منستبعده من
  // القائمة الثانية) وترتيب الكل حسب وقت آخر رسالة (الأحدث بالأول)
  const contacts = useMemo(() => {
    const convoIds = new Set(conversations.map((c) => c.id));
    const extra = activePlayersNoConvo.filter((p) => !convoIds.has(p.id));
    return [...conversations, ...extra].sort((a, b) => b.lastMessageId - a.lastMessageId);
  }, [conversations, activePlayersNoConvo]);

  // اختيار أول جهة اتصال تلقائياً لما توصل القائمة لأول مرة
  useEffect(() => {
    if (!activeContactId && contacts.length > 0) {
      setActiveContactId(contacts[0].id);
    }
  }, [contacts, activeContactId]);

  //  احتساب قائمة اللاعبين المفلترة تفاعلياً بداخل useMemo لتحديد هل توجد نتائج للبحث أم لا
  const filteredSearchContacts = useMemo(() => {
    return contacts.filter((c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [contacts, searchTerm]);

  const selectedContact = contacts.find((c) => c.id === activeContactId);

  // جلب رسائل المحادثة الحقيقية لما تتغير جهة الاتصال النشطة - لو لسا ما
  // في ChatConversation حقيقية (لاعب جديد ما بعتلو حدا رسالة بعد)،
  // conversationId بيكون null وبنكتفي بقائمة فاضية بدون أي نداء شبكة
  useEffect(() => {
    const conversationId = selectedContact?.conversationId;
    if (!conversationId) {
      setCurrentChatMessages([]);
      return;
    }
    let cancelled = false;
    (async () => {
      const raw = await fetchConversationMessagesFromBackend(conversationId);
      if (!cancelled) {
        setCurrentChatMessages(mapBackendMessagesToLegacyShape(raw, coachId, activeContactId));
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedContact?.conversationId]);

  // --- الاتصال اللحظي عبر WebSocket لمحادثة اللاعب النشطة حالياً ---
  // لما conversationId يصير موجود (فتحنا محادثة حقيقية أو تولّدت لأول
  // مرة بعد أول رسالة)، منضم لغرفتها ومنستقبل أي رسالة جديدة لحظياً -
  // بما فيها رسائلي أنا نفسي المرسلة من جهاز/تبويب تاني (الباك اند بيبث
  // لكل أعضاء الغرفة بدون استثناء)، لهيك فيه فحص تكرار بالـ id قبل الإضافة.
  useEffect(() => {
    const conversationId = selectedContact?.conversationId;
    if (!conversationId) return;

    const socket = connectChatWebSocket(conversationId, (newMessage) => {
      const mapped = mapBackendMessagesToLegacyShape([newMessage], coachId, activeContactId)[0];
      setCurrentChatMessages((prev) =>
        prev.some((m) => m.id === mapped.id) ? prev : [...prev, mapped],
      );
      // تحديث القائمة الجانبية (آخر رسالة/ترتيب) بأي رسالة جديدة وصلت
      loadContacts();
    });

    return () => socket.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedContact?.conversationId]);

  // دلة للنزول لآخر رسالة
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // استدعاء دالة عند تغير الرسائل
  useEffect(() => {
    scrollToBottom();
  }, [currentChatMessages]); // سيعمل الكود كلما تغيرت قائمة الرسائل

  // دالة لحذف الملف المختار قبل الإرسال
  const clearPendingFile = () => {
    if (pendingFilePreview) URL.revokeObjectURL(pendingFilePreview);
    setPendingFile(null);
    setPendingFilePreview(null);
    setPendingFileType(null);
  };

  // وظيفة الإرسال الحقيقية (REST -> SendMessageView) - بعد النجاح منعيد
  // تحميل قائمة جهات الاتصال (بترجّع conversationId الحقيقي لو هاي أول
  // رسالة لجهة اتصال جديدة، وبتحدّث ترتيب/معاينة القائمة الجانبية)
  const handleSend = async () => {
    if ((!textInput.trim() && !pendingFile) || !activeContactId || !coachId || isSending)
      return;
    // حماية إضافية (الحقل والزر أصلاً معطّلين بالواجهة) - بس اشتراك نشط
    // فيه الكوتش يبعت رسالة، متل ما بيتحقق منه الباك اند فعلياً بـ SendMessageView
    if (selectedContact && selectedContact.isActive === false) return;

    setIsSending(true);
    const result = await sendMessageToBackend({
      receiver_id: activeContactId,
      content: textInput.trim(),
      attachment: pendingFile,
      attachment_type: pendingFileType,
    });
    setIsSending(false);

    if (!result.ok) {

      alert(t("errorSend"));
      return;
    }

    setTextInput("");
    clearPendingFile();
    await loadContacts();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // حد أقصى 5 ميجا بايت (نفس الحد القديم)
    if (file.size > 5 * 1024 * 1024) {
      alert(t("fileTooLarge"));

      return;
    }

    setPendingFile(file);
    setPendingFilePreview(URL.createObjectURL(file));
    setPendingFileType(file.type.startsWith("video") ? "video" : "image");
    // لإعادة تعيين قيمة المدخل حتى نتمكن من اختيار نفس الملف مرة أخرى إذا حذفناه
    e.target.value = null;
  };

  // دالة معالجة إرسال الدعوة - الباك اند بيبعت إيميل حقيقي للاعب المدعو
  // (نفس sendPlayerInvitationToBackend المستخدمة أصلاً بصفحة My Players)
  const handleSendPlayerInvitation = async (playerEmail) => {
    const result = await sendPlayerInvitationToBackend(playerEmail);

    alert(result.message);

    if (result.success) {
      setOpenInviteModal(false);
    }
  };

  if (!coachData || isLoading) return null;

  // حالة 1: الواجهة الفارغة (Empty State)

  if (contacts.length === 0) {
    return (
      <EmptyContainer>
        <Box sx={{ width: 300, mb: 4 }}>
          <ForumIcon
            sx={{
              fontSize: 80,
              color: alpha(theme.palette.primary.main, 0.2),
              mb: 2,
            }}
          />
        </Box>

        <Typography variant="h4" fontWeight="800" gutterBottom>
          {t("emptyTitle")}
        </Typography>
        <Typography
          variant="body1"
          color="text.text3"
          sx={{ mb: 4, maxWidth: 450 }}
        >
          {t("emptySub")}
        </Typography>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ py: 1.5, px: 4, borderRadius: "12px", fontWeight: "bold" }}
          onClick={() => setOpenInviteModal(true)}
        >
          {t("inviteBtn")}
        </Button>

        <InvitePlayerModal
          open={openInviteModal}
          onClose={() => setOpenInviteModal(false)}
          onSend={handleSendPlayerInvitation}
        />
      </EmptyContainer>
    );
  }

  // حالة 2: واجهة المحادثة النشطة

  return (
    <MainChatWrapper>
      {/* القائمة الجانبية (Sidebar) */}
      <SidebarContainer>
        <Box sx={{ p: 3, display: { xs: 'none', sm: 'block' } }} >
          <CustomSearchField
            fullWidth
            size="small"
            placeholder={t("searchPlaceholder")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "text.text3" }} />
                </InputAdornment>
              ),
            }}
          />
        </Box>
        <Divider sx={{ display: { xs: 'none', sm: 'block' } }} />

        <Box
          sx={{
            overflowY: "auto",
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/*  فلترة قائمة اللاعبين الظاهرين بناءً على الاسم المكتوب بالبحث */}

          {filteredSearchContacts.length === 0 ? (
            <NoResultsContainer>
              <Box
                component="img"
                // نضع صورة البطة اللطيفة المفتشة
                src="https://cdn-icons-png.flaticon.com/512/7486/7486744.png"
                sx={{ width: 100, height: 100, mb: 2, opacity: 0.8 }}
              />
              <Typography
                variant="body1"
                fontWeight="bold"
                sx={{ color: "text.text1", mb: 0.5 }}
              >

                {t("noResultsTitle")}
              </Typography>
              <Typography variant="body2" sx={{ color: "text.text3", px: 2 }}>

                {t("noResultsSub", { term: searchTerm })}
              </Typography>
            </NoResultsContainer>
          ) : (
            filteredSearchContacts.map((c) => (
              <ContactItem
                key={c.id}
                active={activeContactId === c.id}
                onClick={() => setActiveContactId(c.id)}
              >
                <Avatar src={c.avatar} />
                <Box sx={{ flexGrow: 1, overflow: "hidden", display: { xs: 'none', sm: 'block' } }}>
                  <Typography variant="subtitle2" fontWeight="bold">
                 
{c.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    noWrap
                    display="block"
                    color="text.text3"
                  >
                    {t("clickToChat")}
                  </Typography>
                </Box>
              </ContactItem>
            ))
          )}
        </Box>
      </SidebarContainer>

      {/* منطقة الدردشة */}

      <ChatWindow>
        <Box
          sx={{
            p: 2,
            backgroundColor: theme.palette.background.paper,
            display: "flex",
            alignItems: "center",
            gap: 2,
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Avatar src={selectedContact?.avatar} />
          <Box>
            <Typography variant="subtitle2" fontWeight="bold">
              
{t("coachPrefix")} {selectedContact?.name}
            </Typography>
          </Box>
        </Box>

        <MessageList>
          {currentChatMessages.map((m) => {
            const isCoach = m.senderId === Number(coachId);
            return (
              <Box
                key={m.id}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: isCoach ? "flex-end" : "flex-start",
                }}
              >
                <Bubble isCoach={isCoach}>
                  {/* عرض الملف أولاً إذا وجد */}
                  {/* عرض الصورة */}
                  {m.mediaType === "image" && (
                    <Box
                      component="img"
                      src={m.media}
                      sx={{
                        maxWidth: "100%",
                        borderRadius: "8px",
                        mb: m.text ? 1 : 0,
                      }}
                    />
                  )}
                  {/* عرض الفيديو */}
                  {m.mediaType === "video" && (
                    <video
                      width="100%"
                      controls
                      style={{
                        borderRadius: "8px",
                        marginBottom: m.text ? "8px" : "0",
                      }}
                    >
                      <source src={m.media} />
                    </video>
                  )}

                  {m.text && <Typography variant="body2">{m.text}</Typography>}
                </Bubble>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={0.5}
                  sx={{ mt: 0.5, px: 1 }}
                >
                  <Typography variant="caption" color="text.secondary">
                    {m.time}
                  </Typography>

                  {/* إظهار الصح فقط إذا كنت أنا مرسل الرسالة */}
                  {isCoach && (
                    <Box
                      component="span"
                      sx={{ display: "flex", alignItems: "center" }}
                    >
                      {m.status === "read" ? (
                        <DoneAllIcon
                          sx={{ fontSize: 16, color: "#2196f3" }}
                        /> // صحين أزرق
                      ) : m.status === "delivered" ? (
                        <DoneAllIcon
                          sx={{ fontSize: 16, color: "text.secondary" }}
                        /> // صحين رمادي
                      ) : (
                        <CheckIcon
                          sx={{ fontSize: 16, color: "text.secondary" }}
                        /> // صح واحد رمادي
                      )}
                    </Box>
                  )}
                </Stack>
              </Box>
            );
          })}

          <div ref={messagesEndRef} />
        </MessageList>
        {/* منطقة الإدخال */}

        <Box
          sx={{
            p: 2,
            bgcolor: "background.paper",
            borderTop: `1px solid ${theme.palette.divider}`,
          }}
        >
          {/* اشتراك اللاعب مع الكوتش مش نشط حالياً - المحادثة القديمة بتضل
              تنعرض للقراءة بس، ما فيه يبعت رسالة جديدة (نفس القيد يلي
              الباك اند بيتحقق منه فعلياً بـ SendMessageView/403) */}
          {selectedContact?.isActive === false && (
            <Typography variant="caption" sx={{ display: "block", mb: 1, color: "text.text3", fontStyle: "italic" }}>
              {t("inactiveWarning")}
            </Typography>
          )}
          {/* --- قسم المعاينة قبل الإرسال --- */}
          {pendingFile && (
            <PreviewContainer>
              <IconButton
                size="small"
                onClick={clearPendingFile}
                sx={{
                  position: "absolute",
                  top: -10,
                  right: -10,
                  bgcolor: "error.main",
                  color: "white",
                  "&:hover": { bgcolor: "error.dark" },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>

              {pendingFileType === "image" ? (
                <img
                  src={pendingFilePreview}
                  alt="Preview"
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit: "cover",
                    borderRadius: "8px",
                  }}
                />
              ) : (
                <video width="100" style={{ borderRadius: "8px" }}>
                  <source src={pendingFilePreview} />
                </video>
              )}
            </PreviewContainer>
          )}

          <Stack direction="row" spacing={1} alignItems="center">
            <input
              type="file"
              hidden
              ref={fileInputRef}
              accept="image/*,video/*"
              onChange={handleFileChange}
            />

            <TextField
              fullWidth
              placeholder={t("inputPlaceholder")}
              size="small"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSend()}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
              disabled={selectedContact?.isActive === false}
            />

            {/* زر إضافة وسائط */}
            <IconButton onClick={() => fileInputRef.current.click()} disabled={selectedContact?.isActive === false}>
              <AddIcon />
            </IconButton>

            <IconButton
              onClick={handleSend}
              color="primary"
              disabled={(!textInput.trim() && !pendingFile) || selectedContact?.isActive === false || isSending}
            >
              <SendIcon />
            </IconButton>
          </Stack>
        </Box>
      </ChatWindow>
    </MainChatWrapper>
  );
};

export default MessageCoach;
