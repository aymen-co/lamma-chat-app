import React, { useState, useRef, useMemo, useEffect } from "react";
import {
  WifiOff, AlertCircle,
} from "lucide-react";
import { THEME, FONT_IMPORT } from "./styles/theme.js";
import { CATEGORIES } from "./data/constants.js";
import { PEOPLE, ME, INITIAL_ROOMS, INITIAL_CONVERSATIONS, INITIAL_NOTIFICATIONS } from "./data/fallback.js";
import { makeRoom } from "./lib/rooms.js";
import { directory, setDirectory, personById } from "./data/people.js";
import { api, session } from "./api/client.js";
import { EmptyState } from "./components/ui.jsx";
import { BottomNav } from "./components/BottomNav.jsx";
import { SplashScreen, OnboardingScreen, LoginScreen, OtpScreen, UsernameSetupScreen, InterestsScreen } from "./pages/AuthPages.jsx";
import { HomeScreen, ExploreScreen, CategoryRoomsScreen, MyRoomsScreen } from "./pages/HomePages.jsx";
import { RoomScreen, ParticipantsScreen, RoomInfoScreen, ManageRoomScreen } from "./pages/RoomPages.jsx";
import { CreateRoomScreen } from "./pages/CreateRoomPage.jsx";
import { SearchScreen } from "./pages/SearchPage.jsx";
import { MessagesScreen, DMScreen, NotificationsScreen } from "./pages/MessagePages.jsx";
import { ProfileScreen, EditProfileScreen, FriendsScreen, PersonProfileScreen } from "./pages/ProfilePages.jsx";
import { SettingsScreen, BlockedUsersScreen, PlaceholderScreen, ReportScreen } from "./pages/SettingsPages.jsx";

setDirectory(PEOPLE, ME);

export default function App() {
  const [dark, setDark] = useState(false);
  const [stack, setStack] = useState([{ screen: "splash" }]);
  const [toast, setToast] = useState(null);
  const [offlineDemo, setOfflineDemo] = useState(false);
  const toastTimer = useRef(null);

  // `live` is true while the app is signed in to the API. Otherwise it runs on
  // the static preview data below, exactly as the original front-end did.
  const [live, setLive] = useState(false);
  const [otp, setOtp] = useState({ phone: "", devCode: "" });

  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [myRoomIds, setMyRoomIds] = useState(["r1", "r5"]);
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [friends, setFriends] = useState(["u1", "u4", "u6"]);
  const [friendRequests, setFriendRequests] = useState(["u5", "u9"]);
  const [followers, setFollowers] = useState(["u1", "u2", "u3", "u7"]);
  const [following, setFollowing] = useState(["u1", "u4"]);
  const [blocked, setBlocked] = useState([]);
  const [me, setMe] = useState(ME);
  const [interests, setInterests] = useState([]);
  directory.me = me;

  const theme = dark ? THEME.dark : THEME.light;
  const cssVars = useMemo(() => ({
    "--bg": theme.bg, "--surface": theme.surface, "--surfaceAlt": theme.surfaceAlt, "--border": theme.border,
    "--ink": theme.ink, "--inkSoft": theme.inkSoft, "--muted": theme.muted, "--primary": theme.primary,
    "--primarySoft": theme.primarySoft, "--primaryText": theme.primaryText, "--accent": theme.accent,
    "--accentSoft": theme.accentSoft, "--danger": theme.danger, "--dangerSoft": theme.dangerSoft,
  }), [theme]);

  function showToast(msg) { setToast(msg); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(null), 2200); }

  const current = stack[stack.length - 1];
  const TAB_ROOTS = ["home", "explore", "myRooms", "messages", "notifications", "profile"];
  function nav(screen, params = {}) { if (TAB_ROOTS.includes(screen)) setStack([{ screen, params }]); else setStack((s) => [...s, { screen, params }]); }
  function back() { setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)); }
  function resetTo(screen, params = {}) { setStack([{ screen, params }]); }

  /* ---------- API sync ---------- */
  // Replace local state with what the server has.
  function applyBootstrap(b) {
    setDirectory(b.people, b.me);
    setMe(b.me); setInterests(b.me.interests || []);
    setRooms(b.rooms); setMyRoomIds(b.myRoomIds);
    setConversations(b.conversations); setNotifications(b.notifications);
    applySocial(b);
  }
  function applySocial(s) { setFriends(s.friends); setFriendRequests(s.friendRequests); setFollowers(s.followers); setFollowing(s.following); setBlocked(s.blocked); }
  function loadFallbackData() {
    setDirectory(PEOPLE, ME);
    setMe(ME); setInterests([]); setRooms(INITIAL_ROOMS); setMyRoomIds(["r1", "r5"]);
    setConversations(INITIAL_CONVERSATIONS); setNotifications(INITIAL_NOTIFICATIONS);
    applySocial({ friends: ["u1", "u4", "u6"], friendRequests: ["u5", "u9"], followers: ["u1", "u2", "u3", "u7"], following: ["u1", "u4"], blocked: [] });
  }
  async function reload() {
    try { applyBootstrap(await api.bootstrap()); } catch (e) { if (e.status === 401) signOut(); }
  }
  // Run an API call; on failure tell the user and resync from the server.
  async function call(fn) {
    try { return await fn(); } catch (e) { showToast(e.status === 0 ? "تعذّر الاتصال بالخادم" : e.message); reload(); return null; }
  }
  function signOut() { session.clear(); setLive(false); loadFallbackData(); resetTo("login"); }

  // Resume a saved session on load.
  useEffect(() => {
    if (!session.get()) return;
    api.bootstrap().then((b) => { applyBootstrap(b); setLive(true); resetTo("home"); }).catch((e) => { if (e.status === 401) session.clear(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sign-in: phone -> code -> (new accounts) username and interests.
  async function startLogin(phone) {
    if (!phone) { nav("otp"); return; }
    try {
      const r = await api.requestOtp(phone);
      setOtp({ phone, devCode: r.devCode || "" });
    } catch (e) {
      if (e.status !== 0) { showToast(e.message); return; }
      setOtp({ phone: "", devCode: "" }); // API not reachable: preview mode
    }
    nav("otp");
  }
  async function submitCode(code) {
    if (!otp.phone) return null; // not used in preview mode
    try {
      const r = await api.verifyOtp(otp.phone, code);
      session.set(r.token);
      applyBootstrap(await api.bootstrap());
      setLive(true);
      if (r.needsProfile) nav("usernameSetup"); else resetTo("home");
      return null;
    } catch (e) { return e.status === 0 ? "تعذّر الاتصال بالخادم" : "الرمز غير صحيح، حاول مرة أخرى"; }
  }
  async function saveProfileSetup(name, username) {
    if (live) {
      const r = await call(() => api.updateMe({ name, username }));
      if (!r) return;
      setMe(r.me);
    } else setMe((m) => ({ ...m, name }));
    nav("interestsSetup");
  }
  async function finishInterests() {
    if (live) { const r = await call(() => api.updateMe({ interests })); if (!r) return; await reload(); }
    resetTo("home");
  }

  /* ---------- people ---------- */
  function sendFriendRequest(userId) {
    showToast("تم إرسال طلب الصداقة");
    if (live) call(() => api.friendRequest(userId)).then((s) => s && applySocial(s));
  }
  function acceptFriendRequest(userId) {
    setFriendRequests((r) => r.filter((id) => id !== userId)); setFriends((f) => [...f, userId]); showToast("أصبحتما أصدقاء الآن");
    if (live) call(() => api.friendAccept(userId)).then((s) => s && applySocial(s));
  }
  function rejectFriendRequest(userId) {
    setFriendRequests((r) => r.filter((id) => id !== userId));
    if (live) call(() => api.friendReject(userId)).then((s) => s && applySocial(s));
  }
  function removeFriend(userId) {
    setFriends((f) => f.filter((id) => id !== userId)); showToast("تم إلغاء الصداقة");
    if (live) call(() => api.removeFriend(userId)).then((s) => s && applySocial(s));
  }
  function toggleFollow(userId) {
    const isFollowing = following.includes(userId);
    setFollowing((f) => (isFollowing ? f.filter((id) => id !== userId) : [...f, userId]));
    if (live) call(() => (isFollowing ? api.unfollow(userId) : api.follow(userId))).then((s) => s && applySocial(s));
  }
  function toggleBlock(userId) {
    const isBlocked = blocked.includes(userId);
    showToast(isBlocked ? "تم إلغاء الحظر" : "تم حظر المستخدم");
    setBlocked((b) => (isBlocked ? b.filter((id) => id !== userId) : [...b, userId]));
    if (live) call(() => (isBlocked ? api.unblock(userId) : api.block(userId))).then((s) => s && applySocial(s));
  }

  /* ---------- rooms ---------- */
  function putRoom(room) { setRooms((rs) => (rs.some((r) => r.id === room.id) ? rs.map((r) => (r.id === room.id ? room : r)) : [room, ...rs])); }
  // Run a room API call and replace the room with the server's version.
  async function roomCall(fn) { const r = await call(fn); if (r && r.room) putRoom(r.room); return r; }

  function joinRoom(roomId) {
    setMyRoomIds((ids) => (ids.includes(roomId) ? ids : [...ids, roomId]));
    if (live) roomCall(() => api.joinRoom(roomId));
  }
  function leaveRoom(roomId) {
    setMyRoomIds((ids) => ids.filter((id) => id !== roomId)); showToast("تم الخروج من الغرفة"); back();
    if (live) call(() => api.leaveRoom(roomId));
  }
  async function createRoom(data) {
    if (live) {
      const r = await roomCall(() => api.createRoom(data));
      if (!r) return;
      setMyRoomIds((ids) => [r.room.id, ...ids]); showToast("تم إنشاء الغرفة بنجاح");
      resetTo("myRooms"); nav("room", { roomId: r.room.id });
      return;
    }
    const id = "r" + (rooms.length + 1) + "_" + Date.now();
    const newRoom = makeRoom({ id, name: data.name || "غرفة بدون اسم", emoji: data.emoji || "💬", category: data.category || "general",
      description: data.description || "", members: 1, ownerId: "me", privacy: data.privacy, password: data.password,
      allowImages: data.allowImages, allowVoiceMsg: data.allowVoiceMsg, slowMode: data.slowMode, approvalToJoin: data.approvalToJoin,
      isVoice: data.allowVoice, participants: [{ userId: "me", role: "owner", speaking: false }],
      messages: [{ id: "m0", type: "system", text: "تم إنشاء الغرفة 🎉" }] });
    setRooms((r) => [newRoom, ...r]); setMyRoomIds((ids) => [id, ...ids]); showToast("تم إنشاء الغرفة بنجاح");
    resetTo("myRooms"); nav("room", { roomId: id });
  }
  function updateRoom(roomId, patch) { setRooms((rs) => rs.map((r) => (r.id === roomId ? { ...r, ...patch } : r))); }
  function saveRoomSettings(room, patch) {
    if (live) {
      roomCall(() => api.updateRoom(room.id, patch)).then((r) => { if (r) { showToast("تم حفظ إعدادات الغرفة"); back(); } });
      return;
    }
    updateRoom(room.id, patch); showToast("تم حفظ إعدادات الغرفة"); back();
  }
  function deleteRoom(room) {
    const done = () => { setRooms((rs) => rs.filter((r) => r.id !== room.id)); setMyRoomIds((ids) => ids.filter((id) => id !== room.id)); showToast("تم حذف الغرفة"); resetTo("myRooms"); };
    if (live) call(() => api.deleteRoom(room.id)).then((r) => r && done()); else done();
  }
  function changeRole(room, userId, role) {
    if (live) roomCall(() => api.changeRole(room.id, userId, role));
    else updateRoom(room.id, { participants: room.participants.map((p) => p.userId === userId ? { ...p, role } : p) });
  }
  function removeParticipant(room, userId) {
    if (live) roomCall(() => api.removeParticipant(room.id, userId));
    else updateRoom(room.id, { participants: room.participants.filter((p) => p.userId !== userId) });
  }
  function sendRoomMessage(roomId, text, replyTo) {
    if (live) { roomCall(() => api.sendMessage(roomId, text, replyTo)); return; }
    setRooms((rs) => rs.map((r) => r.id !== roomId ? r : { ...r, messages: [...r.messages, { id: "m" + Date.now(), userId: "me", text, time: "الآن", replyTo }] }));
  }
  function reactToMessage(roomId, msgId, emoji) {
    if (live) { roomCall(() => api.react(roomId, msgId, emoji)); return; }
    setRooms((rs) => rs.map((r) => r.id !== roomId ? r : { ...r, messages: r.messages.map((m) => m.id !== msgId ? m : { ...m, reactions: { ...(m.reactions || {}), [emoji]: ((m.reactions || {})[emoji] || 0) + 1 } }) }));
  }
  function deleteMessage(roomId, msgId) {
    showToast("تم حذف الرسالة");
    if (live) { roomCall(() => api.deleteMessage(roomId, msgId)); return; }
    setRooms((rs) => rs.map((r) => r.id !== roomId ? r : { ...r, messages: r.messages.filter((m) => m.id !== msgId) }));
  }
  function togglePin(roomId, msgId) {
    if (live) {
      const room = rooms.find((r) => r.id === roomId);
      roomCall(() => api.pin(roomId, room && room.pinnedId === msgId ? null : msgId));
      return;
    }
    setRooms((rs) => rs.map((r) => r.id !== roomId ? r : { ...r, pinnedId: r.pinnedId === msgId ? null : msgId }));
  }

  /* ---------- messages and notifications ---------- */
  function putConversation(conv) { setConversations((cs) => (cs.some((c) => c.id === conv.id) ? cs.map((c) => (c.id === conv.id ? conv : c)) : [conv, ...cs])); }
  function sendDM(convId, text) {
    if (live) { call(() => api.sendDM(convId, text)).then((r) => r && putConversation(r.conversation)); return; }
    setConversations((cs) => cs.map((c) => c.id !== convId ? c : { ...c, messages: [...c.messages, { id: "d" + Date.now(), from: "me", text, time: "الآن" }], unread: 0 }));
  }
  async function openOrCreateConversation(userId) {
    if (live) {
      const r = await call(() => api.openConversation(userId));
      if (!r) return;
      putConversation(r.conversation); nav("dm", { convId: r.conversation.id });
      return;
    }
    let conv = conversations.find((c) => c.userId === userId);
    if (!conv) { conv = { id: "c" + Date.now(), userId, messages: [], unread: 0 }; setConversations((cs) => [conv, ...cs]); }
    nav("dm", { convId: conv.id });
  }
  function markConvRead(convId) {
    setConversations((cs) => cs.map((c) => c.id === convId ? { ...c, unread: 0 } : c));
    if (live) call(() => api.readConversation(convId));
  }
  function markAllNotificationsRead() {
    setNotifications((n) => n.map((x) => ({ ...x, read: true })));
    if (live) call(() => api.markAllNotificationsRead());
  }
  function markNotifRead(id) {
    setNotifications((n) => n.map((x) => x.id === id ? { ...x, read: true } : x));
    if (live) call(() => api.markNotificationRead(id));
  }
  function submitReport(target, id, { reason, details }) {
    showToast("شكرًا لك، تم استلام بلاغك"); back();
    if (live) call(() => (target === "room" ? api.reportRoom(id, reason, details) : api.reportUser(id, reason, details)));
  }
  async function saveProfile(patch) {
    if (live) {
      const r = await call(() => api.updateMe(patch));
      if (!r) return;
      setMe(r.me);
    } else setMe((m) => ({ ...m, ...patch }));
    showToast("تم حفظ التغييرات"); back();
  }

  function renderScreen() {
    switch (current.screen) {
      case "splash": return <SplashScreen onStart={() => nav("onboarding")} onLogin={() => nav("login")} />;
      case "onboarding": return <OnboardingScreen onDone={() => nav("login")} />;
      case "login": return <LoginScreen onContinue={startLogin} />;
      case "otp": return <OtpScreen onVerified={() => nav("usernameSetup")} onBack={back} onSubmitCode={otp.phone ? submitCode : undefined} onResend={() => otp.phone && startLogin(otp.phone)} devCode={otp.devCode} />;
      case "usernameSetup": return <UsernameSetupScreen onNext={saveProfileSetup} />;
      case "interestsSetup": return <InterestsScreen selected={interests} setSelected={setInterests} onDone={finishInterests} />;

      case "home": return <HomeScreen me={me} rooms={rooms} interests={interests} onOpenRoom={(id) => nav("room", { roomId: id })}
        onSearch={() => nav("search")} onCreateRoom={() => nav("createRoom")} onCategory={(id) => nav("category", { categoryId: id })}
        onOpenPerson={(id) => nav("personProfile", { userId: id })} onOpenNotifications={() => nav("notifications")}
        friends={friends} notifCount={notifications.filter((n) => !n.read).length} />;

      case "explore": return <ExploreScreen rooms={rooms} onOpenRoom={(id) => nav("room", { roomId: id })} onSearch={() => nav("search")} onCategory={(id) => nav("category", { categoryId: id })} />;

      case "category": {
        const cat = CATEGORIES.find((c) => c.id === current.params.categoryId);
        const list = rooms.filter((r) => r.category === current.params.categoryId);
        return <CategoryRoomsScreen category={cat} rooms={list} onBack={back} onOpenRoom={(id) => nav("room", { roomId: id })} />;
      }

      case "myRooms": return <MyRoomsScreen rooms={rooms.filter((r) => myRoomIds.includes(r.id))} onOpenRoom={(id) => nav("room", { roomId: id })} onCreateRoom={() => nav("createRoom")} onExplore={() => nav("explore")} />;

      case "room": {
        const room = rooms.find((r) => r.id === current.params.roomId);
        if (!room) return <EmptyState icon={AlertCircle} title="الغرفة غير موجودة" subtitle="ربما تم حذف هذه الغرفة" />;
        return <RoomScreen room={room} me={me} onBack={back}
          onSend={(t, replyTo) => sendRoomMessage(room.id, t, replyTo)} onReact={(mid, e) => reactToMessage(room.id, mid, e)}
          onDelete={(mid) => deleteMessage(room.id, mid)} onPin={(mid) => togglePin(room.id, mid)}
          onOpenParticipants={() => nav("participants", { roomId: room.id })} onOpenInfo={() => nav("roomInfo", { roomId: room.id })}
          onOpenPerson={(id) => nav("personProfile", { userId: id })}
          isJoined={myRoomIds.includes(room.id)} onJoin={() => { joinRoom(room.id); showToast("انضممت إلى الغرفة"); }} />;
      }

      case "participants": {
        const room = rooms.find((r) => r.id === current.params.roomId);
        return <ParticipantsScreen room={room} onBack={back} onOpenPerson={(id) => nav("personProfile", { userId: id })}
          onChangeRole={(userId, role) => changeRole(room, userId, role)}
          onRemove={(userId) => removeParticipant(room, userId)} />;
      }

      case "roomInfo": {
        const room = rooms.find((r) => r.id === current.params.roomId);
        const myRole = room.participants.find((p) => p.userId === "me")?.role;
        return <RoomInfoScreen room={room} onBack={back} myRole={myRole} onOpenParticipants={() => nav("participants", { roomId: room.id })}
          onLeave={() => leaveRoom(room.id)} onReport={() => nav("report", { target: "room", id: room.id })} onManage={() => nav("manageRoom", { roomId: room.id })}
          onShare={() => showToast(`انضم لغرفة "${room.name}" على لَمّة 👋`)} onCopyLink={() => showToast("تم نسخ رابط الدعوة")} />;
      }

      case "manageRoom": {
        const room = rooms.find((r) => r.id === current.params.roomId);
        return <ManageRoomScreen room={room} onBack={back} onSave={(patch) => saveRoomSettings(room, patch)}
          onDelete={() => deleteRoom(room)} />;
      }

      case "createRoom": return <CreateRoomScreen onBack={back} onCreate={createRoom} />;
      case "search": return <SearchScreen rooms={rooms} onBack={back} onOpenRoom={(id) => nav("room", { roomId: id })} onOpenPerson={(id) => nav("personProfile", { userId: id })} />;
      case "messages": return <MessagesScreen conversations={conversations} onOpenDM={(id) => { markConvRead(id); nav("dm", { convId: id }); }} onSearch={() => nav("search")} />;

      case "dm": {
        const conv = conversations.find((c) => c.id === current.params.convId);
        const person = personById(conv.userId);
        return <DMScreen conv={conv} person={person} onBack={back} onSend={(t) => sendDM(conv.id, t)} onOpenPerson={() => nav("personProfile", { userId: person.id })} />;
      }

      case "notifications": return <NotificationsScreen notifications={notifications} onMarkAll={markAllNotificationsRead}
        onOpenItem={(n) => { markNotifRead(n.id); if (n.roomId) nav("room", { roomId: n.roomId }); else if (n.userId) nav("personProfile", { userId: n.userId }); }} />;

      case "profile": return <ProfileScreen me={me} interests={interests} friends={friends} following={following} rooms={rooms.filter((r) => myRoomIds.includes(r.id))}
        onEdit={() => nav("editProfile")} onSettings={() => nav("settings")} onOpenFriends={(tab) => nav("friends", { tab })} onOpenRoom={(id) => nav("room", { roomId: id })} />;

      case "editProfile": return <EditProfileScreen me={me} onBack={back} onSave={saveProfile} />;

      case "friends": return <FriendsScreen friends={friends} friendRequests={friendRequests} followers={followers} following={following}
        initialTab={current.params.tab || "friends"} onBack={back} onOpenPerson={(id) => nav("personProfile", { userId: id })}
        onAccept={acceptFriendRequest} onReject={rejectFriendRequest} onRemove={removeFriend} onToggleFollow={toggleFollow} />;

      case "personProfile": {
        const person = personById(current.params.userId);
        return <PersonProfileScreen person={person} onBack={back} isFriend={friends.includes(person.id)}
          isFollowing={following.includes(person.id)} isBlocked={blocked.includes(person.id)}
          onAddFriend={() => sendFriendRequest(person.id)} onRemoveFriend={() => removeFriend(person.id)} onToggleFollow={() => toggleFollow(person.id)}
          onMessage={() => openOrCreateConversation(person.id)} onBlock={() => toggleBlock(person.id)}
          onReport={() => nav("report", { target: "user", id: person.id })} onShare={() => showToast("تم نسخ رابط ملفك — تعالى لَمّة 👋")} />;
      }

      case "settings": return <SettingsScreen onBack={back} dark={dark} setDark={setDark} offlineDemo={offlineDemo} setOfflineDemo={setOfflineDemo}
        onLogout={signOut} onNav={(s) => nav(s)} blockedCount={blocked.length} mutedCount={0} />;

      case "settingsDetail": return <PlaceholderScreen title={current.params.title} onBack={back} />;
      case "blockedUsers": return <BlockedUsersScreen blocked={blocked} onBack={back} onUnblock={toggleBlock} />;
      case "report": return <ReportScreen onBack={back} onSubmit={(d) => submitReport(current.params.target, current.params.id, d)} />;
      default: return <EmptyState title="الشاشة غير موجودة" />;
    }
  }

  const showNav = TAB_ROOTS.includes(current.screen);

  return (
    <div dir="rtl" style={{ ...cssVars, fontFamily: "Tajawal, sans-serif", background: "var(--bg)", color: "var(--ink)", width: "100%", minHeight: "100vh", maxWidth: 460, margin: "0 auto", position: "relative", display: "flex", flexDirection: "column" }}>
      <style>{`
        ${FONT_IMPORT}
        * { box-sizing: border-box; }
        input::placeholder { color: var(--muted); }
        .lamma-pulse { animation: lammaPulse 1.6s ease-out infinite; }
        @keyframes lammaPulse { 0% { transform: scale(1); opacity: .8; } 100% { transform: scale(2.6); opacity: 0; } }
        .lamma-skeleton { background: linear-gradient(90deg, var(--surfaceAlt) 25%, var(--border) 37%, var(--surfaceAlt) 63%); background-size: 400% 100%; animation: lammaShimmer 1.4s ease infinite; }
        @keyframes lammaShimmer { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }
        .lamma-fade { animation: lammaFade .16s ease; }
        .lamma-mark-in { animation: lammaMarkIn .5s cubic-bezier(.2,.8,.2,1); }
        @keyframes lammaMarkIn { from { opacity: 0; transform: scale(.9); } to { opacity: 1; transform: scale(1); } }
        @keyframes lammaFade { from { opacity: 0; transform: translateY(3px);} to { opacity: 1; transform: translateY(0);} }
        .lamma-scroll::-webkit-scrollbar { display: none; }
        .lamma-press { transition: transform .08s ease, opacity .08s ease; }
        .lamma-press:active { transform: scale(.96); }
        .lamma-spin { animation: lammaSpin .7s linear infinite; }
        @keyframes lammaSpin { to { transform: rotate(360deg); } }
        .lamma-toast { animation: lammaToast .18s ease; }
        @keyframes lammaToast { from { opacity: 0; transform: translate(-50%, 6px);} to { opacity: 1; transform: translate(-50%, 0);} }
        button:focus-visible, input:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
      `}</style>

      {offlineDemo && current.screen !== "splash" && (
        <div style={{ background: "var(--dangerSoft)", color: "var(--danger)", fontSize: 12, fontWeight: 600, textAlign: "center", padding: "7px 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <WifiOff size={13} /> لا يوجد اتصال بالإنترنت — يتم عرض بيانات محفوظة مسبقًا
        </div>
      )}

      <div className="lamma-fade lamma-scroll" style={{ flex: 1, overflowY: "auto", paddingBottom: showNav ? 78 : 0 }} key={current.screen + JSON.stringify(current.params || {})}>
        {renderScreen()}
      </div>

      {showNav && <BottomNav current={current.screen} onNav={resetTo} notifCount={notifications.filter((n) => !n.read).length} dmUnread={conversations.reduce((a, c) => a + c.unread, 0)} />}

      {toast && (
        <div className="lamma-toast" style={{ position: "absolute", bottom: showNav ? 90 : 20, left: "50%", background: "var(--ink)", color: "var(--bg)", padding: "10px 18px", borderRadius: 12, fontSize: 13, fontWeight: 600, zIndex: 100, whiteSpace: "nowrap", boxShadow: "0 4px 14px rgba(0,0,0,.16)" }}>{toast}</div>
      )}
    </div>
  );
}

