import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Box, Typography, Avatar, TextField, InputAdornment, IconButton,
  Stack, Divider, styled, alpha, useTheme
} from "@mui/material";
import { useOutletContext } from "react-router-dom";
import { useTranslation } from "react-i18next";


import SearchIcon from "@mui/icons-material/Search";
import SendIcon from "@mui/icons-material/Send";
import ForumIcon from "@mui/icons-material/Forum";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import {
  fetchConversationsFromBackend,
  mapBackendConversationsToLegacyShape,
  fetchCurrentCoachForChatFromBackend,
  fetchConversationMessagesFromBackend,
  mapBackendMessagesToLegacyShape,
  sendMessageToBackend,
  connectChatWebSocket,
} from "./api-MessagesPlayer";


import CheckIcon from '@mui/icons-material/Check'; // صح واحد
import DoneAllIcon from '@mui/icons-material/DoneAll'; // صحين

const MainChatWrapper = styled(Box)(({ theme }) => ({
  display: "flex",
    height: "calc(100vh - 5vh)",

  backgroundColor: theme.palette.background.paper,
  borderRadius: "24px",
  overflow: "hidden",
  border: `1px solid ${theme.palette.divider}`,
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
  backgroundColor: alpha(theme.palette.background.default, 0.4),
}));

const MessageList = styled(Box)({
  flexGrow: 1,
  padding: "20px",
  overflowY: "auto",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
});

const ContactItem = styled(Box, { shouldForwardProp: (prop) => prop !== "active" })(({ theme, active }) => ({
  padding: "12px 16px",
  display: "flex",
  alignItems: "center",
  gap: "12px",
  cursor: "pointer",
  backgroundColor: active ? alpha(theme.palette.primary.main, 0.08) : "transparent",
  borderLeft: active ? `4px solid ${theme.palette.primary.main}` : "4px solid transparent",
  "&:hover": { backgroundColor: alpha(theme.palette.primary.main, 0.04) },


  [theme.breakpoints.down("sm")]: {
    justifyContent: "center", // توسيط الأفاتار
    padding: "12px 0",
    gap: 0,
  },

}));

const Bubble = styled(Box, { shouldForwardProp: (prop) => prop !== "isMe" })(({ theme, isMe }) => ({
  maxWidth: "70%",
  padding: "10px 16px",
  borderRadius: isMe ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
  backgroundColor: isMe ? theme.palette.primary.main : theme.palette.background.paper,
  color: isMe ? "#fff" : theme.palette.text.primary,
  alignSelf: isMe ? "flex-end" : "flex-start",
  boxShadow: isMe ? "none" : "0px 2px 8px rgba(0,0,0,0.05)",
}));

const PreviewContainer = styled(Box)(({ theme }) => ({
  position: "relative",
  padding: "8px",
  backgroundColor: alpha(theme.palette.primary.main, 0.05),
  borderRadius: "12px",
  marginBottom: "8px",
  display: "inline-block",
  maxWidth: "150px",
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

const MessagesPlayer = () => {


const theme = useTheme();
const { t } = useTranslation("translation", { keyPrefix: "messagesPlayer" });
const { userData } = useOutletContext(); // بيانات المستخدم الحالي (User.id الحقيقي بـ userData.id)


  const [searchTerm, setSearchTerm] = useState("");

  // محادثة حقيقية عندها ChatConversation فعلي + كوتش اللاعب الحالي لو لسا
  // ما بعتلو رسالة (ما عندو محادثة بعد) - contacts تحت بتدمجهم مع بعض
  const [conversations, setConversations] = useState([]);
  const [currentCoachNoConvo, setCurrentCoachNoConvo] = useState(null);

  const [activeCoachId, setActiveCoachId] = useState(null); // = User.id تبع الكوتش النشط حالياً
  const [currentChatMessages, setCurrentChatMessages] = useState([]);

  const [textInput, setTextInput] = useState("");
  const [pendingFile, setPendingFile] = useState(null); // File خام (مش Base64)
  const [pendingFilePreview, setPendingFilePreview] = useState(null); // object URL للمعاينة بس
  const [pendingFileType, setPendingFileType] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const playerId = userData?.id;

  // جلب قائمة المحادثات الحقيقية + كوتش اللاعب الحالي لو ما عندو محادثة
  // بعد - دالة مشتركة نعيد نداءها بعد كل إرسال رسالة (نمط "إعادة التحميل
  // بعد الحفظ" المتبع بباقي المشروع) حتى تنعكس آخر رسالة/ترتيب القائمة.
  const loadContacts = async () => {
    const [rawConversations, coach] = await Promise.all([
      fetchConversationsFromBackend(),
      fetchCurrentCoachForChatFromBackend(),
    ]);
    setConversations(mapBackendConversationsToLegacyShape(rawConversations));
    setCurrentCoachNoConvo(coach);
  };

  // 1. جلب المحادثات عند تحميل الصفحة
  useEffect(() => {
    if (!userData) return;
    (async () => {
      await loadContacts();
      setIsLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userData]);


// 2. دمج المحادثة الحقيقية مع كوتش اللاعب الحالي لو لسا ما عندو محادثة
// (بدون تكرار) وترتيب الكل حسب وقت آخر رسالة (الأحدث بالأول)
  const contacts = useMemo(() => {
    const hasCurrentCoachConvo = currentCoachNoConvo
      ? conversations.some((c) => c.id === currentCoachNoConvo.id)
      : true;
    const extra = !hasCurrentCoachConvo && currentCoachNoConvo ? [currentCoachNoConvo] : [];
    return [...conversations, ...extra].sort((a, b) => b.lastMsgId - a.lastMsgId);
  }, [conversations, currentCoachNoConvo]);

  // اختيار أول جهة اتصال تلقائياً لما توصل القائمة لأول مرة
  useEffect(() => {
    if (!activeCoachId && contacts.length > 0) {
      setActiveCoachId(contacts[0].id);
    }
  }, [contacts, activeCoachId]);


  const filteredContacts = contacts.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const selectedCoach = contacts.find(c => c.id === activeCoachId);

  // جلب رسائل المحادثة الحقيقية لما تتغير جهة الاتصال النشطة - لو لسا ما
  // في ChatConversation حقيقية (كوتش ما بعتلو رسالة بعد)، conversationId
  // بيكون null وبنكتفي بقائمة فاضية بدون أي نداء شبكة
  useEffect(() => {
    const conversationId = selectedCoach?.conversationId;
    if (!conversationId) {
      setCurrentChatMessages([]);
      return;
    }
    let cancelled = false;
    (async () => {
      const raw = await fetchConversationMessagesFromBackend(conversationId);
      if (!cancelled) {
        setCurrentChatMessages(mapBackendMessagesToLegacyShape(raw, playerId, activeCoachId));
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCoach?.conversationId]);


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentChatMessages]);



  const clearPendingFile = () => {
    if (pendingFilePreview) URL.revokeObjectURL(pendingFilePreview);
    setPendingFile(null);
    setPendingFilePreview(null);
    setPendingFileType(null);
  };


  // وظيفة الإرسال الحقيقية (REST -> SendMessageView) - بعد النجاح منعيد
  // تحميل قائمة جهات الاتصال (بترجّع conversationId الحقيقي لو هاي أول
  // رسالة للكوتش، وبتحدّث ترتيب/معاينة القائمة الجانبية)
  const handleSend = async () => {
    if ((!textInput.trim() && !pendingFile) || !activeCoachId || !playerId || isSending) return;
    // حماية إضافية (الحقل والزر أصلاً معطّلين بالواجهة) - بس اشتراك نشط
    // فيه اللاعب يبعت رسالة، متل ما بيتحقق منه الباك اند فعلياً بـ SendMessageView
    if (selectedCoach && selectedCoach.isActive === false) return;

    setIsSending(true);
    const result = await sendMessageToBackend({
      receiver_id: activeCoachId,
      content: textInput.trim(),
      attachment: pendingFile,
      attachment_type: pendingFileType,
    });
    setIsSending(false);

    if (!result.ok) {
      alert(result.message);
      return;
    }

    setTextInput("");
    clearPendingFile();
    await loadContacts();
  };


  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert(t("fileTooLarge")); return; }

    setPendingFile(file);
    setPendingFilePreview(URL.createObjectURL(file));
    setPendingFileType(file.type.startsWith("video") ? "video" : "image");
    e.target.value = null;
  };


  // --- الاتصال اللحظي عبر WebSocket لمحادثة الكوتش النشطة حالياً ---
  // لما conversationId يصير موجود (فتحنا محادثة حقيقية أو تولّدت لأول مرة
  // بعد أول رسالة)، منضم لغرفتها ومنستقبل أي رسالة جديدة لحظياً - بما
  // فيها رسائلي أنا نفسي (الباك اند بيبث لكل أعضاء الغرفة بدون استثناء)،
  // لهيك فيه فحص تكرار بالـ id قبل الإضافة.
useEffect(() => {
  const conversationId = selectedCoach?.conversationId;
  if (!conversationId) return;

  const socket = connectChatWebSocket(conversationId, (newMessage) => {
    const mapped = mapBackendMessagesToLegacyShape([newMessage], playerId, activeCoachId)[0];
    setCurrentChatMessages((prev) =>
      prev.some((m) => m.id === mapped.id) ? prev : [...prev, mapped],
    );
    loadContacts();
  });

  return () => socket.close();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [selectedCoach?.conversationId]);



  if (isLoading) return null;



// واجهة فارغة إذا لم تكن هناك محادثات
  if (contacts.length === 0) {
    return (


      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <ForumIcon sx={{ fontSize: 80, color: 'divider', mb: 2 }} />
        <Typography variant="h5" fontWeight="bold">{t("emptyTitle")}</Typography>
        <Typography color="text.secondary">{t("emptySub")}</Typography>
      </Box>
    );
  }



  return (



 <MainChatWrapper>

{/* Sidebar - قائمة المدربين */}
<SidebarContainer>
<Box sx={{ p: 2 , display: { xs: 'none', sm: 'block' } }}>
          <TextField
            fullWidth size="small" placeholder={t("searchPlaceholder")}
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{ startAdornment:( <InputAdornment position="start"><SearchIcon sx={{ color: "text.secondary" }} /></InputAdornment> )}}
          />
        </Box>




<Divider  sx={{ display: { xs: 'none', sm: 'block' } }} />






        <Box
          sx={{
            overflowY: "auto",
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
          }}
        >
 {/* التحقق: هل توجد نتائج للبحث؟ */}


{filteredContacts.length === 0 ? (
      <NoResultsContainer>
        <Box
          component="img"
          src="https://cdn-icons-png.flaticon.com/512/7486/7486744.png" // صورة البطة المفتشة
          sx={{ width: 80, height: 80, mb: 2, opacity: 0.6 }}
        />
        <Typography variant="body2" fontWeight="bold" color="text.primary">
          {t("noCoachesFound")}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ px: 2 }}>
          {t("noResultsFor", { term: searchTerm })}
        </Typography>
      </NoResultsContainer>
    ) : (


   /* عرض قائمة المدربين المفلترة */




          filteredContacts.map((c) => (
            <ContactItem key={c.id} active={activeCoachId === c.id} onClick={() => setActiveCoachId(c.id)}>
              <Avatar src={c.avatar} />
              <Box  sx={{ overflow: 'hidden', display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="subtitle2" noWrap fontWeight="bold">{c.name}</Typography>
                <Typography variant="caption" color="text.secondary">{t("coachLabel")}</Typography>
              </Box>
            </ContactItem>
       ))
    )}
        </Box>
      </SidebarContainer>



  {/* Chat Window */}












 <ChatWindow>
        {/* Header */}
        <Box sx={{ p: 2, bgcolor: 'background.paper', display: 'flex', alignItems: 'center', gap: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Avatar src={selectedCoach?.avatar} />
          <Typography fontWeight="bold">{selectedCoach?.name}</Typography>
        </Box>



 {/* Messages */}
        <MessageList>
          {currentChatMessages.map((m) => {
            const isMe = Number(m.senderId) === Number(userData.id);
            return (
              <Box key={m.id} sx={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                <Bubble isMe={isMe}>
                  {m.mediaType === 'image' && <Box component="img" src={m.media} sx={{ maxWidth: '100%', borderRadius: '8px', mb: 1 }} />}
                  {m.mediaType === 'video' && <video width="100%" controls style={{ borderRadius: '8px' }}><source src={m.media} /></video>}
                  {m.text && <Typography variant="body2">{m.text}</Typography>}
                </Bubble>




          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.5, px: 1 }}>
  <Typography variant="caption" color="text.secondary">
    {m.time}
  </Typography>

  {/* إظهار الصح فقط إذا كنت أنا مرسل الرسالة */}
{isMe  && (
    <Box component="span" sx={{ display: 'flex', alignItems: 'center' }}>
      {m.status === "read" ? (
        <DoneAllIcon sx={{ fontSize: 16, color:"#2196f3"}} /> // صحين أزرق
      ) : m.status === "delivered" ? (
        <DoneAllIcon sx={{ fontSize: 16, color: "text.secondary" }} /> // صحين رمادي
      ) : (
        <CheckIcon sx={{ fontSize: 16, color:"text.secondary" }} /> // صح واحد رمادي
      )}
             </Box>
  )}
</Stack>







                  </Box>
                );
              })}

          <div ref={messagesEndRef} />
        </MessageList>












{/* Input Area */}
        <Box sx={{ p: 2, bgcolor: 'background.paper', borderTop: `1px solid ${theme.palette.divider}` }}>
          {/* اشتراك اللاعب مع هاد الكوتش مش نشط حالياً - المحادثة القديمة
              بتضل تنعرض للقراءة بس، ما فيه يبعت رسالة جديدة (نفس القيد
              يلي الباك اند بيتحقق منه فعلياً بـ SendMessageView/403) */}
          {selectedCoach?.isActive === false && (
            <Typography variant="caption" sx={{ display: 'block', mb: 1, color: 'text.secondary', fontStyle: 'italic' }}>
              {t("inactiveWarning")}
            </Typography>
          )}
          {pendingFile && (
            <PreviewContainer>
              <IconButton size="small" onClick={clearPendingFile} sx={{ position: 'absolute', top: -10, right: -10, bgcolor: 'error.main', color: '#fff', '&:hover': { bgcolor: 'error.dark' } }}>
                <CloseIcon fontSize="small" />
              </IconButton>
              {pendingFileType === 'image' ? <img src={pendingFilePreview} alt="pre" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }} /> : <Typography variant="caption">{t("videoSelected")}</Typography>}
            </PreviewContainer>
          )}
          <Stack direction="row" spacing={1} alignItems="center">
              <TextField
              fullWidth size="small" placeholder={t("inputPlaceholder")}
              value={textInput} onChange={(e) => setTextInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSend()}
              disabled={selectedCoach?.isActive === false}
            />
            <IconButton onClick={() => fileInputRef.current.click()} disabled={selectedCoach?.isActive === false}><AddIcon /></IconButton>
            <input type="file" hidden ref={fileInputRef} accept="image/*,video/*" onChange={handleFileChange} />

            <IconButton color="primary" onClick={handleSend} disabled={(!textInput.trim() && !pendingFile) || selectedCoach?.isActive === false || isSending}><SendIcon /></IconButton>
          </Stack>
        </Box>
      </ChatWindow>
    </MainChatWrapper>
  );
};




export default MessagesPlayer;
