import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Search, Home, Compass, MessageCircle, Bell, User, Plus, Send, Mic, MicOff,
  Smile, Paperclip, Image as ImageIcon, X, Settings, LogOut, UserPlus, UserCheck,
  UserX, Users, TrendingUp, Sparkles, Flame, Volume2, Hand, Crown, Shield,
  ShieldCheck, MoreVertical, Heart, Reply as ReplyIcon, Pin, Trash2, Flag, Ban, Copy, Share2,
  Check, Moon, Sun, Lock, Globe, Camera, ArrowRight,
  Phone, WifiOff, Inbox, AlertCircle, Radio, Edit2,
  ChevronLeft, Clock, EyeOff, HelpCircle, FileText, ShieldAlert, Trash, Loader2,
} from "lucide-react";

/* ============================== ثيم التصميم ============================== */
const THEME = {
  light: {
    bg: "#F6F4EF", surface: "#FFFFFF", surfaceAlt: "#EEEAE1", border: "#E3DED2",
    ink: "#262420", inkSoft: "#5C574C", muted: "#948E7E",
    primary: "#1F6F5C", primarySoft: "#E2EEEA", primaryText: "#FFFFFF",
    accent: "#C97A3B", accentSoft: "#F6E8D9",
    danger: "#B2453A", dangerSoft: "#F5E3E0",
  },
  dark: {
    bg: "#141613", surface: "#1C1E1A", surfaceAlt: "#262822", border: "#333529",
    ink: "#EFEDE6", inkSoft: "#C4C0B2", muted: "#837E6E",
    primary: "#3E9C82", primarySoft: "#1D2C26", primaryText: "#0C1512",
    accent: "#DDA35B", accentSoft: "#2F2717",
    danger: "#DD7468", dangerSoft: "#301E1B",
  },
};
const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Almarai:wght@400;700;800&family=Tajawal:wght@300;400;500;700&display=swap');`;
const AVATAR_PALETTE = ["#1F6F5C", "#C97A3B", "#7A4B6B", "#3A5A7A", "#8A5A3A", "#4E6B4A", "#6B4E4E"];
function colorFor(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = seed.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_PALETTE[Math.abs(h) % AVATAR_PALETTE.length];
}

/* ============================== بيانات تجريبية ============================== */
const CATEGORIES = [
  { id: "general", name: "دردشة عامة", emoji: "💬" },
  { id: "dating", name: "تعارف", emoji: "❤️" },
  { id: "games", name: "ألعاب", emoji: "🎮" },
  { id: "football", name: "كرة قدم", emoji: "⚽" },
  { id: "sports", name: "رياضة", emoji: "🏆" },
  { id: "movies", name: "أفلام ومسلسلات", emoji: "🎬" },
  { id: "music", name: "موسيقى", emoji: "🎵" },
  { id: "tech", name: "تقنية", emoji: "💻" },
  { id: "business", name: "ريادة أعمال", emoji: "📈" },
  { id: "discussions", name: "نقاشات", emoji: "🗣️" },
  { id: "news", name: "أخبار", emoji: "📰" },
  { id: "comedy", name: "كوميديا", emoji: "😂" },
  { id: "culture", name: "ثقافة", emoji: "📚" },
  { id: "education", name: "تعليم", emoji: "🎓" },
];

const PEOPLE = [
  { id: "u1", name: "سارة العتيبي", username: "sarah_o", bio: "بحب القهوة والنقاشات الطويلة ☕", online: true },
  { id: "u2", name: "خالد المصري", username: "khaled_m", bio: "مهندس برمجيات، من عشاق الكورة", online: true },
  { id: "u3", name: "منى الحربي", username: "mona_h", bio: "قارئة، ومهتمة بالثقافة والفن", online: false },
  { id: "u4", name: "يوسف بدر", username: "yousef_b", bio: "صاحب بودكاست عن ريادة الأعمال", online: true },
  { id: "u5", name: "ريم القحطاني", username: "reem_q", bio: "مصممة UI/UX", online: false },
  { id: "u6", name: "أحمد فتحي", username: "ahmed_f", bio: "معلق رياضي هاوي ⚽", online: true },
  { id: "u7", name: "لينا سمير", username: "lina_s", bio: "أحب الأفلام القديمة والموسيقى", online: false },
  { id: "u8", name: "عمر الزهراني", username: "omar_z", bio: "طالب هندسة، من محبي الألعاب", online: true },
  { id: "u9", name: "هدى ناصر", username: "hoda_n", bio: "كاتبة محتوى", online: false },
  { id: "u10", name: "فيصل الدوسري", username: "faisal_d", bio: "من محبي النقاشات الجادة", online: true },
];

const ME = { id: "me", name: "أنت", username: "my_username", bio: "أضف نبذة عنك هنا", friends: 3, followers: 128 };

function makeRoom(o) {
  return {
    members: 0, isLive: false, isVoice: false, privacy: "public", password: "",
    allowImages: true, allowVoiceMsg: true, slowMode: false, approvalToJoin: false,
    description: "", ownerId: "u1", participants: [], messages: [],
    ...o,
  };
}

const INITIAL_ROOMS = [
  makeRoom({ id: "r1", name: "سهرة عربية 🎙️", category: "general", emoji: "🎙️", members: 342, isLive: true, isVoice: true, ownerId: "u1",
    description: "لمّة صوتية كل مساء، احكي وشارك وسولف معانا.",
    participants: [
      { userId: "u1", role: "owner", speaking: true }, { userId: "u4", role: "admin", speaking: false },
      { userId: "u3", role: "member", speaking: false }, { userId: "u8", role: "member", speaking: false },
      { userId: "u9", role: "guest", speaking: false },
    ],
    messages: [
      { id: "m1", type: "system", text: "انضمت منى الحربي إلى الغرفة" },
      { id: "m2", userId: "u1", text: "مساء الخير عالكل، أهلاً وسهلاً باللي جايين جدد 🌙", time: "8:02 م", reactions: { "❤️": 4 } },
      { id: "m3", userId: "u4", text: "مساء النور، شكلها سهرة حلوة الليلة", time: "8:03 م" },
      { id: "m4", userId: "u3", text: "وينكم يا جماعة، اشتقنالكم", time: "8:05 م", reactions: { "🔥": 2 } },
    ] }),
  makeRoom({ id: "r2", name: "عشاق الكورة ⚽", category: "football", emoji: "⚽", members: 1204, isLive: true, ownerId: "u6",
    description: "كل اللي يحب الكورة يتفضل، تحليل مباريات ونقاش يومي.",
    participants: [{ userId: "u6", role: "owner" }, { userId: "u2", role: "admin" }, { userId: "u10", role: "member" }],
    messages: [
      { id: "m1", userId: "u6", text: "مين شاف المباراة أمبارح؟ 🔥", time: "6:40 م", reactions: { "⚽": 6 } },
      { id: "m2", userId: "u2", text: "والله كانت قوية، الشوط الثاني خصوصًا", time: "6:41 م" },
      { id: "m3", userId: "u10", text: "الحكم ظلم الفريق بصراحة 😤", time: "6:42 م" },
    ] }),
  makeRoom({ id: "r3", name: "دردشة مصرية 🇪🇬", category: "general", emoji: "🇪🇬", members: 876, ownerId: "u9",
    description: "لمّة كل المصريين وحبايبهم، هنا كل حاجة تتقال.",
    participants: [{ userId: "u9", role: "owner" }, { userId: "u7", role: "member" }],
    messages: [{ id: "m1", userId: "u9", text: "صباح الفل يا جدعان ☀️", time: "9:10 ص" }, { id: "m2", userId: "u7", text: "صباح النور والسرور 🌸", time: "9:12 ص" }] }),
  makeRoom({ id: "r4", name: "ليالي رمضان", category: "culture", emoji: "🌙", members: 540, ownerId: "u3",
    description: "أجواء رمضانية، فوازير وسوالف وذكريات.",
    participants: [{ userId: "u3", role: "owner" }],
    messages: [{ id: "m1", userId: "u3", text: "أجمل ذكرى رمضانية عندكم إيه؟", time: "امبارح" }] }),
  makeRoom({ id: "r5", name: "عالم الألعاب 🎮", category: "games", emoji: "🎮", members: 2310, isLive: true, isVoice: true, ownerId: "u8",
    description: "غيمرز بس! نقاش ألعاب، فرق، وبطولات.",
    participants: [{ userId: "u8", role: "owner", speaking: true }, { userId: "u2", role: "moderator", speaking: true }, { userId: "u6", role: "member", speaking: false }],
    messages: [{ id: "m1", userId: "u8", text: "مين عايز يعمل فريق للتورنمنت الجاي؟", time: "5:20 م", reactions: { "🎮": 3 } }, { id: "m2", userId: "u2", text: "أنا معاك، بس محتاجين هجوم قوي", time: "5:22 م" }] }),
  makeRoom({ id: "r6", name: "نتكلم في كل حاجة", category: "discussions", emoji: "🗣️", members: 431, ownerId: "u10",
    description: "مافي موضوع ممنوع، كل شي تحت الشمس نتكلم فيه باحترام.",
    participants: [{ userId: "u10", role: "owner" }, { userId: "u5", role: "member" }],
    messages: [{ id: "m1", userId: "u10", text: "إيش رأيكم بالعمل عن بعد مقابل الحضور اليومي؟", time: "1:15 م" }] }),
  makeRoom({ id: "r7", name: "سينما وحكاوي", category: "movies", emoji: "🎬", members: 298, ownerId: "u7",
    description: "لمن يحب الأفلام والمسلسلات، توصيات ونقد.",
    participants: [{ userId: "u7", role: "owner" }],
    messages: [{ id: "m1", userId: "u7", text: "شفتوا الفيلم الجديد؟ رأيكم فيه؟", time: "3:00 م" }] }),
  makeRoom({ id: "r8", name: "توك تك — ريادة أعمال", category: "business", emoji: "📈", members: 612, ownerId: "u4",
    description: "أفكار مشاريع، تجارب، ونصايح لكل رائد أعمال.",
    participants: [{ userId: "u4", role: "owner" }, { userId: "u1", role: "member" }],
    messages: [{ id: "m1", userId: "u4", text: "أكبر غلطة سويتوها في أول مشروع لكم؟", time: "11:30 ص", reactions: { "💡": 5 } }] }),
  makeRoom({ id: "r9", name: "موسيقى وسهر", category: "music", emoji: "🎵", members: 189, isLive: true, isVoice: true, ownerId: "u5",
    description: "نتبادل أغاني ونحكي عن الموسيقى العربية والعالمية.",
    participants: [{ userId: "u5", role: "owner", speaking: true }, { userId: "u3", role: "member", speaking: false }],
    messages: [{ id: "m1", userId: "u5", text: "شاركونا أغنية تسمعوها هالأيام 🎶", time: "9:00 م" }] }),
  makeRoom({ id: "r10", name: "تطوير وتقنية", category: "tech", emoji: "💻", members: 754, ownerId: "u2",
    description: "كل ما يخص البرمجة، الذكاء الاصطناعي، والتقنية.",
    participants: [{ userId: "u2", role: "owner" }, { userId: "u8", role: "member" }],
    messages: [{ id: "m1", userId: "u2", text: "أي لغة برمجة تنصحون فيها للمبتدئين سنة ٢٠٢٦؟", time: "2:45 م" }] }),
];

const INITIAL_CONVERSATIONS = [
  { id: "c1", userId: "u1", messages: [
    { id: "d1", from: "them", text: "أهلاً، شفت رسالتك بخصوص الغرفة", time: "أمس" },
    { id: "d2", from: "me", text: "أيوه، حابب أعرف متى ينزل البث الصوتي", time: "أمس" },
    { id: "d3", from: "them", text: "الساعة ٨ مساءً بإذن الله 🌙", time: "أمس" },
  ], unread: 0 },
  { id: "c2", userId: "u4", messages: [{ id: "d1", from: "them", text: "شكراً على الإضافة في غرفة ريادة الأعمال", time: "10:20 ص" }], unread: 1 },
  { id: "c3", userId: "u6", messages: [{ id: "d1", from: "me", text: "شفت المباراة أمبارح؟", time: "الإثنين" }, { id: "d2", from: "them", text: "لأ فاتتني، كانت حلوة؟", time: "الإثنين" }], unread: 2 },
];

const INITIAL_NOTIFICATIONS = [
  { id: "n1", type: "friend_request", userId: "u5", text: "أرسلت لك طلب صداقة", time: "قبل ٥ دقائق", read: false },
  { id: "n2", type: "mention", userId: "u1", roomId: "r1", text: "أشارت إليك في سهرة عربية 🎙️", time: "قبل ٣٠ دقيقة", read: false },
  { id: "n3", type: "room_invite", userId: "u8", roomId: "r5", text: "دعتك لغرفة عالم الألعاب 🎮", time: "قبل ساعة", read: false },
  { id: "n4", type: "reaction", userId: "u2", roomId: "r2", text: "تفاعل مع رسالتك بـ 🔥", time: "قبل ٣ ساعات", read: true },
  { id: "n5", type: "follow", userId: "u9", text: "بدأت متابعتك", time: "أمس", read: true },
  { id: "n6", type: "system", text: "تم تحديث سياسة الخصوصية الخاصة بالتطبيق", time: "قبل يومين", read: true },
];

const ROLE_LABEL = { owner: "مضيف", admin: "مشرف", moderator: "مراقب", member: "عضو", guest: "ضيف" };
const ROLE_ICON = { owner: Crown, admin: ShieldCheck, moderator: Shield, member: null, guest: null };
const REPORT_REASONS = ["محتوى مزعج (سبام)", "تحرش أو إساءة", "محتوى مسيء", "حساب وهمي", "محتوى غير لائق", "سبب آخر"];

/* ============================== مكوّنات مساعدة ============================== */
function personById(id) { return id === "me" ? ME : PEOPLE.find((p) => p.id === id); }

function Avatar({ person, size = 40, ring, showOnline }) {
  const name = person?.name || "?";
  const bg = colorFor(name);
  return (
    <div style={{ width: size, height: size, position: "relative", flexShrink: 0 }}>
      <div style={{
        width: size, height: size, borderRadius: "999px", background: bg,
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "#FFF", fontWeight: 700, fontSize: size * 0.4, fontFamily: "Almarai, sans-serif",
        boxShadow: ring ? `0 0 0 2px ${ring}` : "none",
      }}>
        {name.trim().charAt(0)}
      </div>
      {showOnline && person?.online && (
        <span style={{ position: "absolute", bottom: -1, left: -1, width: size * 0.28, height: size * 0.28, borderRadius: "999px", background: "#3E9C82", border: "2px solid var(--surface)" }} />
      )}
    </div>
  );
}

function RoomThumb({ room, size = 52 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: 14, background: "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.46, border: "1px solid var(--border)", flexShrink: 0 }}>
      {room.emoji}
    </div>
  );
}

function LiveDot({ label = "مباشر" }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, color: "var(--accent)", background: "var(--accentSoft)", padding: "3px 8px", borderRadius: 999 }}>
      <span style={{ position: "relative", width: 6, height: 6 }}>
        <span className="lamma-pulse" style={{ position: "absolute", inset: 0, borderRadius: 999, background: "var(--accent)" }} />
        <span style={{ position: "absolute", inset: 0, borderRadius: 999, background: "var(--accent)" }} />
      </span>
      {label}
    </span>
  );
}

function RoleBadge({ role }) {
  if (!role || role === "member" || role === "guest") return null;
  const Icon = ROLE_ICON[role];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: 10, fontWeight: 700, color: "var(--primary)", background: "var(--primarySoft)", padding: "1px 6px", borderRadius: 999 }}>
      {Icon && <Icon size={10} />} {ROLE_LABEL[role]}
    </span>
  );
}

function Button({ children, onClick, variant = "primary", size = "md", full, disabled, icon: Icon, loading }) {
  const base = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: "Tajawal, sans-serif", fontWeight: 700, border: "none", cursor: disabled ? "not-allowed" : "pointer", transition: "opacity .15s ease, transform .08s ease", opacity: disabled ? 0.5 : 1, width: full ? "100%" : "auto" };
  const sizes = { sm: { padding: "7px 12px", fontSize: 13, borderRadius: 10 }, md: { padding: "12px 16px", fontSize: 15, borderRadius: 12 } };
  const variants = {
    primary: { background: "var(--primary)", color: "var(--primaryText)" },
    secondary: { background: "var(--surfaceAlt)", color: "var(--ink)" },
    outline: { background: "transparent", color: "var(--primary)", border: "1.5px solid var(--primary)" },
    danger: { background: "var(--dangerSoft)", color: "var(--danger)" },
    ghost: { background: "transparent", color: "var(--inkSoft)" },
  };
  return (
    <button className="lamma-press" disabled={disabled || loading} onClick={onClick} style={{ ...base, ...sizes[size], ...variants[variant] }}>
      {loading ? <Loader2 size={16} className="lamma-spin" /> : Icon && <Icon size={17} />}
      {children}
    </button>
  );
}

function IconBtn({ icon: Icon, onClick, size = 38, active }) {
  return (
    <button className="lamma-press" onClick={onClick} style={{ width: size, height: size, borderRadius: 999, border: "none", cursor: "pointer", background: active ? "var(--primarySoft)" : "var(--surfaceAlt)", color: active ? "var(--primary)" : "var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <Icon size={size * 0.46} />
    </button>
  );
}

function TextField({ value, onChange, placeholder, type = "text", icon: Icon, dir = "rtl", maxLength, error }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--surfaceAlt)", border: `1px solid ${error ? "var(--danger)" : "var(--border)"}`, borderRadius: 12, padding: "12px 14px" }}>
        {Icon && <Icon size={18} color="var(--muted)" />}
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} type={type} dir={dir} maxLength={maxLength}
          style={{ border: "none", outline: "none", background: "transparent", flex: 1, fontFamily: "Tajawal, sans-serif", fontSize: 15, color: "var(--ink)", minWidth: 0 }} />
      </div>
      {error && <div style={{ fontSize: 11.5, color: "var(--danger)", marginTop: 5 }}>{error}</div>}
    </div>
  );
}

function Chip({ children, active, onClick, icon: Icon }) {
  return (
    <button className="lamma-press" onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", padding: "8px 14px", borderRadius: 999, fontFamily: "Tajawal, sans-serif", fontSize: 13.5, fontWeight: 600, border: active ? "1.5px solid var(--primary)" : "1.5px solid var(--border)", background: active ? "var(--primarySoft)" : "var(--surface)", color: active ? "var(--primary)" : "var(--inkSoft)", cursor: "pointer", flexShrink: 0 }}>
      {Icon && <Icon size={14} />} {children}
    </button>
  );
}

function ScreenHeader({ title, onBack, right, subtitle }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 16px 12px", background: "var(--surface)", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 20 }}>
      {onBack && <IconBtn icon={ArrowRight} onClick={onBack} size={34} />}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 16.5, color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1 }}>{subtitle}</div>}
      </div>
      {right}
    </div>
  );
}

function SectionTitle({ icon: Icon, children, action, onAction }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", marginBottom: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 15, color: "var(--ink)" }}>
        {Icon && <Icon size={16} color="var(--primary)" />} {children}
      </div>
      {action && <button onClick={onAction} style={{ border: "none", background: "none", color: "var(--primary)", fontFamily: "Tajawal, sans-serif", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>{action}</button>}
    </div>
  );
}

function EmptyState({ icon: Icon = Inbox, title, subtitle, action, onAction, onRetry }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "50px 30px", gap: 8 }}>
      <div style={{ width: 58, height: 58, borderRadius: 999, background: "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 6 }}>
        <Icon size={25} color="var(--muted)" />
      </div>
      <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 15, color: "var(--ink)" }}>{title}</div>
      {subtitle && <div style={{ fontSize: 13, color: "var(--muted)", maxWidth: 240, lineHeight: 1.6 }}>{subtitle}</div>}
      {onRetry && <div style={{ marginTop: 8 }}><Button size="sm" variant="secondary" onClick={onRetry}>إعادة المحاولة</Button></div>}
      {action && <div style={{ marginTop: 10 }}><Button size="sm" onClick={onAction}>{action}</Button></div>}
    </div>
  );
}

function Skeleton({ h = 14, w = "100%", r = 8 }) { return <div className="lamma-skeleton" style={{ height: h, width: w, borderRadius: r }} />; }

function RoomCard({ room, onClick, wide }) {
  return (
    <button className="lamma-press" onClick={onClick} style={{ textAlign: "right", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 13, cursor: "pointer", width: wide ? "100%" : 158, flexShrink: 0, display: "flex", flexDirection: "column", gap: 9 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <RoomThumb room={room} />
        {room.isLive && <LiveDot />}
      </div>
      <div>
        <div style={{ fontFamily: "Tajawal, sans-serif", fontWeight: 700, fontSize: 14, color: "var(--ink)", marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{room.name}</div>
        <div style={{ fontSize: 11.5, color: "var(--muted)", display: "flex", alignItems: "center", gap: 4 }}>
          <Users size={11} /> {room.members.toLocaleString("ar")} عضو
        </div>
      </div>
    </button>
  );
}

function RoomListRow({ room, onClick }) {
  return (
    <div onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid var(--border)" }}>
      <RoomThumb room={room} size={42} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: "Tajawal, sans-serif", fontWeight: 600, fontSize: 13.5, color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{room.name}</div>
        <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{room.members.toLocaleString("ar")} عضو {room.isVoice && "· صوتية"}</div>
      </div>
      {room.isLive ? <LiveDot /> : <ChevronLeft size={15} color="var(--muted)" />}
    </div>
  );
}

function PersonRow({ person, right, onClick, subtitleOverride }) {
  return (
    <div onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px", cursor: onClick ? "pointer" : "default" }}>
      <Avatar person={person} size={46} showOnline />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: "Tajawal, sans-serif", fontWeight: 700, fontSize: 14, color: "var(--ink)" }}>{person.name}</div>
        <div style={{ fontSize: 12, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{subtitleOverride || `@${person.username}`}</div>
      </div>
      {right}
    </div>
  );
}

/* ============================== التطبيق الرئيسي ============================== */
export default function App() {
  const [dark, setDark] = useState(false);
  const [stack, setStack] = useState([{ screen: "splash" }]);
  const [toast, setToast] = useState(null);
  const [offlineDemo, setOfflineDemo] = useState(false);
  const toastTimer = useRef(null);

  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [myRoomIds, setMyRoomIds] = useState(["r1", "r5"]);
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [friends, setFriends] = useState(["u1", "u4", "u6"]);
  const [friendRequests, setFriendRequests] = useState(["u5", "u9"]);
  const [followers] = useState(["u1", "u2", "u3", "u7"]);
  const [following, setFollowing] = useState(["u1", "u4"]);
  const [blocked, setBlocked] = useState([]);
  const [me, setMe] = useState(ME);
  const [interests, setInterests] = useState([]);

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

  function sendFriendRequest() { showToast("تم إرسال طلب الصداقة"); }
  function acceptFriendRequest(userId) { setFriendRequests((r) => r.filter((id) => id !== userId)); setFriends((f) => [...f, userId]); showToast("أصبحتما أصدقاء الآن"); }
  function rejectFriendRequest(userId) { setFriendRequests((r) => r.filter((id) => id !== userId)); }
  function removeFriend(userId) { setFriends((f) => f.filter((id) => id !== userId)); showToast("تم إلغاء الصداقة"); }
  function toggleFollow(userId) { setFollowing((f) => (f.includes(userId) ? f.filter((id) => id !== userId) : [...f, userId])); }
  function toggleBlock(userId) { setBlocked((b) => { const isBlocked = b.includes(userId); showToast(isBlocked ? "تم إلغاء الحظر" : "تم حظر المستخدم"); return isBlocked ? b.filter((id) => id !== userId) : [...b, userId]; }); }

  function joinRoom(roomId) { setMyRoomIds((ids) => (ids.includes(roomId) ? ids : [...ids, roomId])); }
  function leaveRoom(roomId) { setMyRoomIds((ids) => ids.filter((id) => id !== roomId)); showToast("تم الخروج من الغرفة"); back(); }
  function createRoom(data) {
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
  function sendRoomMessage(roomId, text, replyTo) {
    setRooms((rs) => rs.map((r) => r.id !== roomId ? r : { ...r, messages: [...r.messages, { id: "m" + Date.now(), userId: "me", text, time: "الآن", replyTo }] }));
  }
  function reactToMessage(roomId, msgId, emoji) {
    setRooms((rs) => rs.map((r) => r.id !== roomId ? r : { ...r, messages: r.messages.map((m) => m.id !== msgId ? m : { ...m, reactions: { ...(m.reactions || {}), [emoji]: ((m.reactions || {})[emoji] || 0) + 1 } }) }));
  }
  function deleteMessage(roomId, msgId) { setRooms((rs) => rs.map((r) => r.id !== roomId ? r : { ...r, messages: r.messages.filter((m) => m.id !== msgId) })); showToast("تم حذف الرسالة"); }
  function togglePin(roomId, msgId) { setRooms((rs) => rs.map((r) => r.id !== roomId ? r : { ...r, pinnedId: r.pinnedId === msgId ? null : msgId })); }

  function sendDM(convId, text) { setConversations((cs) => cs.map((c) => c.id !== convId ? c : { ...c, messages: [...c.messages, { id: "d" + Date.now(), from: "me", text, time: "الآن" }], unread: 0 })); }
  function openOrCreateConversation(userId) {
    let conv = conversations.find((c) => c.userId === userId);
    if (!conv) { conv = { id: "c" + Date.now(), userId, messages: [], unread: 0 }; setConversations((cs) => [conv, ...cs]); }
    nav("dm", { convId: conv.id });
  }
  function markConvRead(convId) { setConversations((cs) => cs.map((c) => c.id === convId ? { ...c, unread: 0 } : c)); }
  function markAllNotificationsRead() { setNotifications((n) => n.map((x) => ({ ...x, read: true }))); }
  function markNotifRead(id) { setNotifications((n) => n.map((x) => x.id === id ? { ...x, read: true } : x)); }

  function renderScreen() {
    switch (current.screen) {
      case "splash": return <SplashScreen onStart={() => nav("onboarding")} onLogin={() => nav("login")} />;
      case "onboarding": return <OnboardingScreen onDone={() => nav("login")} />;
      case "login": return <LoginScreen onContinue={() => nav("otp")} />;
      case "otp": return <OtpScreen onVerified={() => nav("usernameSetup")} onBack={back} />;
      case "usernameSetup": return <UsernameSetupScreen onNext={(name) => { setMe((m) => ({ ...m, name })); nav("interestsSetup"); }} />;
      case "interestsSetup": return <InterestsScreen selected={interests} setSelected={setInterests} onDone={() => resetTo("home")} />;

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
          onChangeRole={(userId, role) => updateRoom(room.id, { participants: room.participants.map((p) => p.userId === userId ? { ...p, role } : p) })}
          onRemove={(userId) => updateRoom(room.id, { participants: room.participants.filter((p) => p.userId !== userId) })} />;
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
        return <ManageRoomScreen room={room} onBack={back} onSave={(patch) => { updateRoom(room.id, patch); showToast("تم حفظ إعدادات الغرفة"); back(); }}
          onDelete={() => { setRooms((rs) => rs.filter((r) => r.id !== room.id)); setMyRoomIds((ids) => ids.filter((id) => id !== room.id)); showToast("تم حذف الغرفة"); resetTo("myRooms"); }} />;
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

      case "editProfile": return <EditProfileScreen me={me} onBack={back} onSave={(patch) => { setMe((m) => ({ ...m, ...patch })); showToast("تم حفظ التغييرات"); back(); }} />;

      case "friends": return <FriendsScreen friends={friends} friendRequests={friendRequests} followers={followers} following={following}
        initialTab={current.params.tab || "friends"} onBack={back} onOpenPerson={(id) => nav("personProfile", { userId: id })}
        onAccept={acceptFriendRequest} onReject={rejectFriendRequest} onRemove={removeFriend} onToggleFollow={toggleFollow} />;

      case "personProfile": {
        const person = personById(current.params.userId);
        return <PersonProfileScreen person={person} onBack={back} isFriend={friends.includes(person.id)}
          isFollowing={following.includes(person.id)} isBlocked={blocked.includes(person.id)}
          onAddFriend={sendFriendRequest} onRemoveFriend={() => removeFriend(person.id)} onToggleFollow={() => toggleFollow(person.id)}
          onMessage={() => openOrCreateConversation(person.id)} onBlock={() => toggleBlock(person.id)}
          onReport={() => nav("report", { target: "user", id: person.id })} onShare={() => showToast("تم نسخ رابط ملفك — تعالى لَمّة 👋")} />;
      }

      case "settings": return <SettingsScreen onBack={back} dark={dark} setDark={setDark} offlineDemo={offlineDemo} setOfflineDemo={setOfflineDemo}
        onLogout={() => resetTo("login")} onNav={(s) => nav(s)} blockedCount={blocked.length} mutedCount={0} />;

      case "settingsDetail": return <PlaceholderScreen title={current.params.title} onBack={back} />;
      case "blockedUsers": return <BlockedUsersScreen blocked={blocked} onBack={back} onUnblock={toggleBlock} />;
      case "report": return <ReportScreen onBack={back} onSubmit={() => { showToast("شكرًا لك، تم استلام بلاغك"); back(); }} />;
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

/* ============================== شريط التنقل السفلي ============================== */
function BottomNav({ current, onNav, notifCount, dmUnread }) {
  const items = [
    { id: "home", label: "الرئيسية", icon: Home },
    { id: "explore", label: "استكشاف", icon: Compass },
    { id: "myRooms", label: "غرفي", icon: Radio },
    { id: "messages", label: "الرسائل", icon: MessageCircle, badge: dmUnread },
    { id: "notifications", label: "الإشعارات", icon: Bell, badge: notifCount },
    { id: "profile", label: "حسابي", icon: User },
  ];
  return (
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "var(--surface)", borderTop: "1px solid var(--border)", display: "flex", padding: "7px 4px 10px", zIndex: 30 }}>
      {items.map((it) => {
        const active = current === it.id;
        return (
          <button key={it.id} className="lamma-press" onClick={() => onNav(it.id)} style={{ flex: 1, background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, color: active ? "var(--primary)" : "var(--muted)", position: "relative", padding: "5px 0" }}>
            <div style={{ width: 4, height: 4, borderRadius: 999, background: active ? "var(--primary)" : "transparent", marginBottom: 1 }} />
            <div style={{ position: "relative" }}>
              <it.icon size={20} strokeWidth={active ? 2.3 : 1.8} />
              {!!it.badge && <span style={{ position: "absolute", top: -4, left: -8, background: "var(--danger)", color: "#fff", fontSize: 9.5, fontWeight: 800, minWidth: 15, height: 15, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 3px" }}>{it.badge > 9 ? "9+" : it.badge}</span>}
            </div>
            <span style={{ fontSize: 10.5, fontWeight: active ? 700 : 400, fontFamily: "Tajawal, sans-serif" }}>{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ============================== هوية لَمّة — Brand Mark ============================== */
/* ثلاث دوائر متداخلة بشكل غير متماثل — ناس بتقرب من بعض وتكوّن لمّة واحدة.
   ليست Chat bubble ولا Microphone ولا أيقونة جاهزة — علامة مجردة بسيطة تشتغل بأي حجم. */
function LammaMark({ size = 40, mono = false, animated = false }) {
  const cA = mono ? "#FFFFFF" : "var(--primary)";
  const cB = mono ? "rgba(255,255,255,.5)" : "var(--primary)";
  const cC = mono ? "rgba(255,255,255,.82)" : "var(--accent)";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={animated ? "lamma-mark-in" : undefined}>
      <circle cx="33" cy="19" r="16" fill={cB} opacity={mono ? 1 : 0.9} />
      <circle cx="17" cy="41" r="17" fill={cA} />
      <circle cx="45" cy="43" r="15" fill={cC} />
    </svg>
  );
}
/* الاسم كوردمارك — Almarai بوزن متوسط، مسافة أحرف بسيطة، بدون تأثير Luxury */
function LammaWordmark({ size = 22, color = "var(--ink)", tashkeel = true }) {
  return (
    <span style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: size, color, letterSpacing: 0.2 }}>
      {tashkeel ? "لَمّة" : "لمّة"}
    </span>
  );
}
/* شعار مركّب: العلامة + الاسم، يُستخدم في الأماكن اللي محتاجة حضور واضح للبراند */
function LammaBrand({ markSize = 26, textSize = 17, color = "var(--ink)", mono = false, gap = 8 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap }}>
      <LammaMark size={markSize} mono={mono} />
      <LammaWordmark size={textSize} color={mono ? "#FFFFFF" : color} />
    </div>
  );
}

/* ============================== شاشات الدخول والتهيئة ============================== */
function SplashScreen({ onStart, onLogin }) {
  return (
    <div className="lamma-fade" style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, background: "var(--primary)", padding: "0 30px" }}>
      <LammaMark size={64} mono animated />
      <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 27, color: "#fff", letterSpacing: 0.3 }}>لَمّة</div>
      <div style={{ fontFamily: "Tajawal, sans-serif", fontSize: 14, color: "rgba(255,255,255,.8)", marginBottom: 6 }}>مكانك مع الناس اللي شبهك</div>
      <div style={{ width: "100%", maxWidth: 300, display: "flex", flexDirection: "column", gap: 10, marginTop: 22 }}>
        <button className="lamma-press" onClick={onStart} style={{ background: "#fff", color: "var(--primary)", border: "none", borderRadius: 12, padding: "13px", fontFamily: "Tajawal, sans-serif", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>ابدأ الآن</button>
        <button className="lamma-press" onClick={onLogin} style={{ background: "transparent", color: "#fff", border: "1.5px solid rgba(255,255,255,.5)", borderRadius: 12, padding: "13px", fontFamily: "Tajawal, sans-serif", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>عندي حساب بالفعل</button>
      </div>
    </div>
  );
}

const ONBOARDING_SLIDES = [
  { title: "اتلمّ مع اللي شبهك", sub: "لَمّة مكان يجمعك بناس عندها نفس اهتماماتك", tone: 0 },
  { title: "اكتشف غرف تناسبك", sub: "من الرياضة للموسيقى وللنقاشات الجادة، فيه غرفة تناسبك", tone: 1 },
  { title: "اتكلم، شارك، واعمل لَمّتك", sub: "أنشئ غرفتك وابنِ مجتمعك الخاص بأسلوبك", tone: 2 },
];
function OnboardingScreen({ onDone }) {
  const [i, setI] = useState(0);
  const slide = ONBOARDING_SLIDES[i];
  const hue = [0, 18, -14][i % 3];
  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", padding: "20px 24px 28px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <LammaMark size={26} />
        <button onClick={onDone} style={{ border: "none", background: "none", color: "var(--muted)", fontFamily: "Tajawal, sans-serif", fontSize: 13.5, cursor: "pointer" }}>تخطي</button>
      </div>
      <div key={i} className="lamma-fade" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, textAlign: "center" }}>
        <div style={{ filter: `hue-rotate(${hue}deg)`, width: 108, height: 108, borderRadius: 28, background: "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <LammaMark size={56} />
        </div>
        <div>
          <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 19, maxWidth: 260, lineHeight: 1.5, marginBottom: 8 }}>{slide.title}</div>
          <div style={{ fontFamily: "Tajawal, sans-serif", fontSize: 13.5, color: "var(--inkSoft)", maxWidth: 260, lineHeight: 1.7 }}>{slide.sub}</div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 22 }}>
        {ONBOARDING_SLIDES.map((_, idx) => (
          <div key={idx} style={{ width: idx === i ? 20 : 6, height: 6, borderRadius: 999, background: idx === i ? "var(--primary)" : "var(--border)", transition: "width .2s" }} />
        ))}
      </div>
      <Button full onClick={() => (i < ONBOARDING_SLIDES.length - 1 ? setI(i + 1) : onDone())}>{i < ONBOARDING_SLIDES.length - 1 ? "التالي" : "ابدأ الآن"}</Button>
    </div>
  );
}

function LoginScreen({ onContinue }) {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  function submit() { setLoading(true); setTimeout(() => { setLoading(false); onContinue(); }, 500); }
  return (
    <div style={{ padding: "36px 22px", display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <LammaMark size={40} />
      <div style={{ marginTop: 22, marginBottom: 28 }}>
        <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 20, marginBottom: 8 }}>أهلاً فيك 👋</div>
        <div style={{ color: "var(--inkSoft)", fontSize: 13.5 }}>سجّل دخولك برقم جوالك وتعال اقعد معانا</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <TextField value={phone} onChange={setPhone} placeholder="رقم الجوال" icon={Phone} type="tel" dir="ltr" />
        <Button full onClick={submit} disabled={phone.length < 6} loading={loading}>متابعة</Button>
        <div style={{ textAlign: "center", color: "var(--muted)", fontSize: 12, margin: "4px 0" }}>أو</div>
        <Button full variant="secondary" onClick={onContinue}>الدخول عبر البريد الإلكتروني</Button>
      </div>
      <div style={{ marginTop: "auto", textAlign: "center", fontSize: 11.5, color: "var(--muted)", lineHeight: 1.8 }}>
        بمتابعتك أنت توافق على <span style={{ color: "var(--primary)", fontWeight: 600 }}>الشروط والأحكام</span> و<span style={{ color: "var(--primary)", fontWeight: 600 }}>سياسة الخصوصية</span>
      </div>
    </div>
  );
}

function OtpScreen({ onVerified, onBack }) {
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const refs = useRef([]);
  const [seconds, setSeconds] = useState(30);
  useEffect(() => { if (seconds > 0) { const t = setTimeout(() => setSeconds(seconds - 1), 1000); return () => clearTimeout(t); } }, [seconds]);

  function setDigit(i, v) {
    if (!/^[0-9]?$/.test(v)) return;
    setError("");
    const next = [...digits]; next[i] = v; setDigits(next);
    if (v && i < 3) refs.current[i + 1]?.focus();
  }
  function handleKeyDown(i, e) {
    if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
  }
  function handlePaste(e) {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (!text) return;
    e.preventDefault();
    const next = ["", "", "", ""];
    text.split("").forEach((d, idx) => (next[idx] = d));
    setDigits(next);
    refs.current[Math.min(text.length, 3)]?.focus();
  }
  const complete = digits.every((d) => d !== "");
  function verify() {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (digits.join("") === "0000") { setError("الرمز غير صحيح، حاول مرة أخرى"); setDigits(["", "", "", ""]); refs.current[0]?.focus(); }
      else onVerified();
    }, 600);
  }
  return (
    <div style={{ padding: "20px 22px", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <IconBtn icon={ArrowRight} onClick={onBack} />
      <div style={{ marginTop: 24, marginBottom: 24 }}>
        <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 20, marginBottom: 8 }}>أدخل رمز التحقق</div>
        <div style={{ color: "var(--inkSoft)", fontSize: 13.5 }}>أرسلنا رمز مكوّن من ٤ أرقام إلى جوالك</div>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 10 }} onPaste={handlePaste}>
        {digits.map((d, i) => (
          <input key={i} ref={(el) => (refs.current[i] = el)} value={d} onChange={(e) => setDigit(i, e.target.value)} onKeyDown={(e) => handleKeyDown(i, e)} maxLength={1} inputMode="numeric"
            style={{ width: 50, height: 54, textAlign: "center", fontSize: 20, fontWeight: 700, borderRadius: 12, border: `1.5px solid ${error ? "var(--danger)" : "var(--border)"}`, background: "var(--surfaceAlt)", color: "var(--ink)", outline: "none" }} />
        ))}
      </div>
      {error && <div style={{ textAlign: "center", fontSize: 12.5, color: "var(--danger)", marginBottom: 14 }}>{error}</div>}
      <div style={{ marginTop: error ? 0 : 14 }}>
        <Button full disabled={!complete} loading={loading} onClick={verify}>تأكيد</Button>
      </div>
      <div style={{ textAlign: "center", marginTop: 18, fontSize: 13, color: "var(--muted)" }}>
        {seconds > 0 ? `إعادة الإرسال خلال ٠٠:${seconds < 10 ? "0" + seconds : seconds}` : (
          <button onClick={() => setSeconds(30)} style={{ border: "none", background: "none", color: "var(--primary)", fontWeight: 700, cursor: "pointer", fontSize: 13 }}>إعادة إرسال الرمز</button>
        )}
      </div>
    </div>
  );
}

function UsernameSetupScreen({ onNext }) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const usernameError = username && !/^[a-z0-9_]{3,20}$/.test(username) ? "أحرف إنجليزية صغيرة وأرقام و _ فقط، ٣ أحرف على الأقل" : "";
  const valid = name.trim().length > 1 && username && !usernameError;
  return (
    <div style={{ padding: "22px 22px", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 20, marginBottom: 6 }}>عرّفنا عليك</div>
      <div style={{ color: "var(--inkSoft)", fontSize: 13.5, marginBottom: 24 }}>اختار الاسم اللي هيظهر للناس</div>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
        <div style={{ position: "relative" }}>
          <Avatar person={{ name: name || "؟" }} size={72} />
          <div style={{ position: "absolute", bottom: -2, left: -2, width: 26, height: 26, borderRadius: 999, background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid var(--bg)" }}>
            <Camera size={12} color="var(--primaryText)" />
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <TextField value={name} onChange={setName} placeholder="الاسم الكامل" />
        <TextField value={username} onChange={(v) => setUsername(v.replace(/\s/g, "").toLowerCase())} placeholder="اسم المستخدم" dir="ltr" error={usernameError} />
        {username && !usernameError && <div style={{ fontSize: 12.5, color: "var(--primary)", marginTop: -6 }}>سيظهر اسمك كـ @{username}</div>}
      </div>
      <div style={{ marginTop: "auto" }}>
        <Button full disabled={!valid} onClick={() => onNext(name)}>متابعة</Button>
      </div>
    </div>
  );
}

function InterestsScreen({ selected, setSelected, onDone }) {
  function toggle(id) { setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]); }
  return (
    <div style={{ padding: "22px 22px", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 20, marginBottom: 6 }}>وش اهتماماتك؟</div>
      <div style={{ color: "var(--inkSoft)", fontSize: 13.5, marginBottom: 20 }}>اختر ثلاثة على الأقل عشان نرشح لك غرف تناسبك</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {CATEGORIES.map((c) => <Chip key={c.id} active={selected.includes(c.id)} onClick={() => toggle(c.id)}>{c.emoji} {c.name}</Chip>)}
      </div>
      <div style={{ marginTop: "auto", paddingTop: 20 }}>
        <Button full disabled={selected.length < 3} onClick={onDone}>{`متابعة (${selected.length}/3)`}</Button>
      </div>
    </div>
  );
}

/* ============================== الرئيسية ============================== */
function HomeScreen({ me, rooms, interests, onOpenRoom, onSearch, onCreateRoom, onCategory, onOpenPerson, onOpenNotifications, friends, notifCount }) {
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 500); return () => clearTimeout(t); }, []);
  const featured = [...rooms].sort((a, b) => b.members - a.members)[0];
  const forYou = interests.length ? rooms.filter((r) => interests.includes(r.category) && r.id !== featured?.id) : rooms.filter((r) => r.id !== featured?.id).slice(0, 5);
  const active = [...rooms].sort((a, b) => b.members - a.members).slice(0, 5);
  const newest = [...rooms].slice(-5).reverse();
  const activePeople = PEOPLE.filter((p) => p.online);

  return (
    <div style={{ paddingBottom: 10 }}>
      <div style={{ padding: "14px 16px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <LammaBrand markSize={20} textSize={14} color="var(--inkSoft)" gap={6} />
        <IconBtn icon={Bell} onClick={onOpenNotifications} active={notifCount > 0} />
      </div>
      <div style={{ padding: "10px 16px 12px", display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={() => {}} style={{ border: "none", background: "none", cursor: "pointer", padding: 0 }}><Avatar person={me} size={40} /></button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>مساء الخير</div>
          <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 15 }}>{me.name}</div>
        </div>
      </div>

      <div style={{ padding: "0 16px 18px" }}>
        <button onClick={onSearch} style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, background: "var(--surfaceAlt)", border: "1px solid var(--border)", borderRadius: 12, padding: "11px 14px", color: "var(--muted)", fontSize: 13.5, cursor: "pointer" }}>
          <Search size={16} /> دوّر على غرفة أو شخص...
        </button>
      </div>

      {loading ? (
        <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 12 }}>
          <Skeleton h={150} r={16} /><Skeleton h={90} r={16} /><Skeleton h={90} r={16} />
        </div>
      ) : (
        <>
          {featured && (
            <div style={{ padding: "0 16px", marginBottom: 24 }}>
              <button className="lamma-press" onClick={() => onOpenRoom(featured.id)} style={{ width: "100%", textAlign: "right", border: "1px solid var(--border)", background: "var(--surface)", borderRadius: 18, padding: 16, cursor: "pointer", display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)" }}>الأكثر تفاعلًا الآن</span>
                  {featured.isLive && <LiveDot />}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 64, height: 64, borderRadius: 16, background: "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>{featured.emoji}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 16.5, marginBottom: 4 }}>{featured.name}</div>
                    <div style={{ fontSize: 12.5, color: "var(--inkSoft)", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical" }}>{featured.description}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: "var(--muted)", display: "flex", alignItems: "center", gap: 4 }}><Users size={13} /> {featured.members.toLocaleString("ar")} عضو</span>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--primary)" }}>ادخل الغرفة ←</span>
                </div>
              </button>
            </div>
          )}

          <div style={{ marginBottom: 24 }}>
            <SectionTitle icon={Sparkles}>غرف تناسبك</SectionTitle>
            <div className="lamma-scroll" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 16px" }}>
              {forYou.slice(0, 6).map((r) => <RoomCard key={r.id} room={r} onClick={() => onOpenRoom(r.id)} />)}
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <SectionTitle icon={TrendingUp} action="التصنيفات" onAction={() => onCategory(CATEGORIES[0].id)}>الأكثر نشاطًا</SectionTitle>
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, margin: "0 16px", overflow: "hidden" }}>
              {active.map((r, idx) => (
                <div key={r.id} style={idx === active.length - 1 ? { borderBottom: "none" } : {}}>
                  <RoomListRow room={r} onClick={() => onOpenRoom(r.id)} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <SectionTitle icon={Users}>أشخاص متصلون الآن</SectionTitle>
            <div className="lamma-scroll" style={{ display: "flex", gap: 14, overflowX: "auto", padding: "0 16px" }}>
              {activePeople.map((p) => (
                <button key={p.id} onClick={() => onOpenPerson(p.id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, border: "none", background: "none", cursor: "pointer", width: 58 }}>
                  <Avatar person={p} size={52} showOnline />
                  <span style={{ fontSize: 11, color: "var(--inkSoft)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", width: "100%", textAlign: "center" }}>{p.name.split(" ")[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 8 }}>
            <SectionTitle icon={Flame}>غرف جديدة</SectionTitle>
            <div className="lamma-scroll" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 16px" }}>
              {newest.map((r) => <RoomCard key={r.id} room={r} onClick={() => onOpenRoom(r.id)} />)}
            </div>
          </div>
        </>
      )}

      <button className="lamma-press" onClick={onCreateRoom} style={{ position: "fixed", bottom: 92, left: 18, maxWidth: 460, width: 50, height: 50, borderRadius: 999, background: "var(--primary)", color: "var(--primaryText)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(0,0,0,.18)", cursor: "pointer", zIndex: 25 }}>
        <Plus size={24} />
      </button>
    </div>
  );
}

/* ============================== استكشاف ============================== */
function ExploreScreen({ rooms, onOpenRoom, onSearch, onCategory }) {
  const trending = [...rooms].sort((a, b) => b.members - a.members).slice(0, 5);
  const newRooms = [...rooms].slice(-5).reverse();
  return (
    <div>
      <ScreenHeader title="استكشاف الغرف" right={<IconBtn icon={Search} onClick={onSearch} />} />
      <div style={{ padding: "16px 16px 0" }}>
        <div className="lamma-scroll" style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 20 }}>
          {CATEGORIES.map((c) => <Chip key={c.id} onClick={() => onCategory(c.id)}>{c.emoji} {c.name}</Chip>)}
        </div>
      </div>
      <SectionTitle icon={Flame}>الأكثر تداولًا</SectionTitle>
      <div className="lamma-scroll" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 16px", marginBottom: 24 }}>
        {trending.map((r) => <RoomCard key={r.id} room={r} onClick={() => onOpenRoom(r.id)} />)}
      </div>
      <SectionTitle icon={TrendingUp}>الأكثر شعبية</SectionTitle>
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, margin: "0 16px 24px", overflow: "hidden" }}>
        {trending.map((r, idx) => <div key={r.id} style={idx === trending.length - 1 ? { borderBottom: "none" } : {}}><RoomListRow room={r} onClick={() => onOpenRoom(r.id)} /></div>)}
      </div>
      <SectionTitle icon={Sparkles}>غرف جديدة</SectionTitle>
      <div className="lamma-scroll" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 16px 24px" }}>
        {newRooms.map((r) => <RoomCard key={r.id} room={r} onClick={() => onOpenRoom(r.id)} />)}
      </div>
    </div>
  );
}

function CategoryRoomsScreen({ category, rooms, onBack, onOpenRoom }) {
  return (
    <div>
      <ScreenHeader title={category ? `${category.emoji} ${category.name}` : "كل الغرف"} onBack={onBack} subtitle={`${rooms.length} غرفة`} />
      {rooms.length === 0 ? <EmptyState icon={Compass} title="لا توجد غرف بعد" subtitle="كن أول من ينشئ غرفة في هذا التصنيف" /> : (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          {rooms.map((r) => (
            <div key={r.id} onClick={() => onOpenRoom(r.id)} style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 12, cursor: "pointer" }}>
              <RoomThumb room={r} size={46} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "Tajawal, sans-serif", fontWeight: 700, fontSize: 14 }}>{r.name}</div>
                <div style={{ fontSize: 12, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.description}</div>
              </div>
              {r.isLive && <LiveDot />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MyRoomsScreen({ rooms, onOpenRoom, onCreateRoom, onExplore }) {
  return (
    <div>
      <ScreenHeader title="غرفي" right={<IconBtn icon={Plus} onClick={onCreateRoom} />} />
      {rooms.length === 0 ? <EmptyState icon={Radio} title="ما انضممت لأي غرفة بعد" subtitle="استكشف الغرف المتاحة أو أنشئ غرفتك الخاصة" action="استكشف الغرف" onAction={onExplore} /> : (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          {rooms.map((r) => (
            <div key={r.id} onClick={() => onOpenRoom(r.id)} style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 12, cursor: "pointer" }}>
              <RoomThumb room={r} size={48} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ fontFamily: "Tajawal, sans-serif", fontWeight: 700, fontSize: 14 }}>{r.name}</div>
                  {r.ownerId === "me" && <RoleBadge role="owner" />}
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{r.members.toLocaleString("ar")} عضو {r.isVoice && "· صوتية"}</div>
              </div>
              {r.isLive && <LiveDot />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================== غرفة الدردشة ============================== */
function RoomScreen({ room, me, onBack, onSend, onReact, onDelete, onPin, onOpenParticipants, onOpenInfo, onOpenPerson, isJoined, onJoin }) {
  const [text, setText] = useState("");
  const [menuMsg, setMenuMsg] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [muted, setMuted] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [room.messages.length]);

  const participantsWithUsers = room.participants.map((p) => ({ ...p, user: personById(p.userId) })).filter((p) => p.user);
  const speakers = participantsWithUsers.filter((p) => room.isVoice && p.speaking);
  const listeners = participantsWithUsers.filter((p) => room.isVoice && !p.speaking);
  const pinned = room.messages.find((m) => m.id === room.pinnedId);

  function handleSend() {
    if (!text.trim()) return;
    onSend(text.trim(), replyTo ? { id: replyTo.id, text: replyTo.text, name: personById(replyTo.userId)?.name } : undefined);
    setText(""); setReplyTo(null);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <div style={{ position: "sticky", top: 0, zIndex: 20, background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 16px 9px" }}>
          <IconBtn icon={ArrowRight} onClick={onBack} size={34} />
          <RoomThumb room={room} size={38} />
          <div style={{ flex: 1, minWidth: 0 }} onClick={onOpenInfo}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 14.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{room.name}</div>
              {room.privacy === "private" && <Lock size={11} color="var(--muted)" />}
            </div>
            <div style={{ fontSize: 11.5, color: "var(--muted)", display: "flex", alignItems: "center", gap: 4 }}>
              {room.isLive ? <><span style={{ color: "var(--accent)", fontWeight: 600 }}>نشطة الآن</span> · </> : "غير نشطة · "}{room.members.toLocaleString("ar")} عضو
            </div>
          </div>
          <IconBtn icon={MoreVertical} onClick={onOpenInfo} size={34} />
        </div>
        <button onClick={onOpenParticipants} style={{ display: "flex", alignItems: "center", padding: "0 16px 11px", border: "none", background: "none", cursor: "pointer" }}>
          <div style={{ display: "flex" }}>
            {participantsWithUsers.slice(0, 6).map((p, idx) => (
              <div key={p.userId} style={{ marginRight: idx === 0 ? 0 : -10, border: "2px solid var(--surface)", borderRadius: 999 }}><Avatar person={p.user} size={26} /></div>
            ))}
          </div>
          <span style={{ fontSize: 11.5, color: "var(--muted)", marginRight: 8 }}>عرض الأعضاء</span>
        </button>
      </div>

      {pinned && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--accentSoft)", padding: "8px 16px", fontSize: 12 }}>
          <Pin size={13} color="var(--accent)" />
          <span style={{ color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{pinned.text}</span>
        </div>
      )}

      {room.isVoice && (
        <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)" }}>
          {speakers.length > 0 && (
            <>
              <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 700, marginBottom: 8 }}>المتحدثون</div>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 12 }}>
                {speakers.map((p) => (
                  <div key={p.userId} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, width: 54 }}>
                    <div style={{ position: "relative" }}>
                      <Avatar person={p.user} size={48} ring="var(--accent)" />
                      <div style={{ position: "absolute", bottom: -2, right: -2, width: 18, height: 18, borderRadius: 999, background: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid var(--surface)" }}><Mic size={10} color="#fff" /></div>
                    </div>
                    <span style={{ fontSize: 10.5, color: "var(--inkSoft)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", width: "100%", textAlign: "center" }}>{p.user.name.split(" ")[0]}</span>
                    <RoleBadge role={p.role} />
                  </div>
                ))}
              </div>
            </>
          )}
          {listeners.length > 0 && (
            <>
              <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 700, marginBottom: 8 }}>المستمعون</div>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                {listeners.map((p) => (
                  <div key={p.userId} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, width: 44 }}>
                    <Avatar person={p.user} size={38} />
                    <span style={{ fontSize: 10, color: "var(--inkSoft)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", width: "100%", textAlign: "center" }}>{p.user.name.split(" ")[0]}</span>
                  </div>
                ))}
              </div>
            </>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <Button size="sm" variant={muted ? "secondary" : "primary"} icon={muted ? Mic : MicOff} onClick={() => setMuted((m) => !m)}>{muted ? "تفعيل المايك" : "كتم المايك"}</Button>
            <Button size="sm" variant={handRaised ? "primary" : "secondary"} icon={Hand} onClick={() => setHandRaised((h) => !h)}>{handRaised ? "تراجع عن رفع اليد" : "ارفع يدك"}</Button>
          </div>
        </div>
      )}

      <div style={{ flex: 1, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
        {room.messages.map((m) => {
          if (m.type === "system") return <div key={m.id} style={{ textAlign: "center", fontSize: 11.5, color: "var(--muted)" }}>{m.text}</div>;
          const user = personById(m.userId);
          const mine = m.userId === "me";
          const role = room.participants.find((p) => p.userId === m.userId)?.role;
          return (
            <div key={m.id} style={{ display: "flex", flexDirection: mine ? "row-reverse" : "row", gap: 8, alignItems: "flex-end" }}>
              {!mine && <Avatar person={user} size={30} />}
              <div style={{ maxWidth: "74%", display: "flex", flexDirection: "column", gap: 4, alignItems: mine ? "flex-end" : "flex-start" }}>
                {!mine && (
                  <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--inkSoft)" }}>{user.name}</span>
                    <RoleBadge role={role} />
                  </div>
                )}
                <div onClick={() => setMenuMsg(menuMsg === m.id ? null : m.id)} style={{ background: mine ? "var(--primary)" : "var(--surfaceAlt)", color: mine ? "var(--primaryText)" : "var(--ink)", padding: "9px 13px", borderRadius: mine ? "14px 14px 4px 14px" : "14px 14px 14px 4px", fontSize: 14, lineHeight: 1.6, cursor: "pointer" }}>
                  {m.replyTo && (
                    <div style={{ borderRight: `2px solid ${mine ? "rgba(255,255,255,.5)" : "var(--primary)"}`, paddingRight: 8, marginBottom: 5, fontSize: 12, opacity: 0.85 }}>
                      <div style={{ fontWeight: 700 }}>{m.replyTo.name}</div>
                      <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.replyTo.text}</div>
                    </div>
                  )}
                  {m.text}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 10.5, color: "var(--muted)" }}>{m.time}</span>
                  {m.reactions && Object.entries(m.reactions).map(([e, c]) => <span key={e} style={{ fontSize: 11, background: "var(--surfaceAlt)", borderRadius: 999, padding: "1px 7px" }}>{e} {c}</span>)}
                </div>
                {menuMsg === m.id && (
                  <div style={{ display: "flex", gap: 6, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 6, marginTop: 2 }}>
                    {["❤️", "🔥", "😂", "👏"].map((e) => <button key={e} onClick={() => { onReact(m.id, e); setMenuMsg(null); }} style={{ border: "none", background: "none", fontSize: 16, cursor: "pointer" }}>{e}</button>)}
                    <button onClick={() => { setReplyTo(m); setMenuMsg(null); }} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--muted)" }}><ReplyIcon size={15} /></button>
                    <button onClick={() => { onPin(m.id); setMenuMsg(null); }} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--muted)" }}><Pin size={15} /></button>
                    {mine && <button onClick={() => { onDelete(m.id); setMenuMsg(null); }} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--danger)" }}><Trash2 size={15} /></button>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {!isJoined ? (
        <div style={{ position: "sticky", bottom: 0, padding: 14, background: "var(--surface)", borderTop: "1px solid var(--border)" }}>
          <Button full onClick={onJoin}>انضمام إلى الغرفة</Button>
        </div>
      ) : (
        <div style={{ position: "sticky", bottom: 0, background: "var(--surface)", borderTop: "1px solid var(--border)" }}>
          {replyTo && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", background: "var(--surfaceAlt)", fontSize: 12 }}>
              <ReplyIcon size={13} color="var(--primary)" />
              <div style={{ flex: 1, overflow: "hidden" }}>
                <div style={{ fontWeight: 700, color: "var(--primary)" }}>الرد على {personById(replyTo.userId)?.name}</div>
                <div style={{ color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{replyTo.text}</div>
              </div>
              <button onClick={() => setReplyTo(null)} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--muted)" }}><X size={15} /></button>
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 12 }}>
            <IconBtn icon={Smile} size={36} />
            <IconBtn icon={Paperclip} size={36} />
            <IconBtn icon={ImageIcon} size={36} />
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب رسالتك..." onKeyDown={(e) => e.key === "Enter" && handleSend()}
              style={{ flex: 1, border: "1px solid var(--border)", background: "var(--surfaceAlt)", borderRadius: 999, padding: "10px 16px", outline: "none", fontFamily: "Tajawal, sans-serif", fontSize: 14, color: "var(--ink)" }} />
            {text.trim() ? (
              <button className="lamma-press" onClick={handleSend} style={{ width: 36, height: 36, borderRadius: 999, border: "none", background: "var(--primary)", color: "var(--primaryText)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Send size={16} /></button>
            ) : <IconBtn icon={Mic} size={36} />}
          </div>
        </div>
      )}
    </div>
  );
}

function ParticipantsScreen({ room, onBack, onOpenPerson, onChangeRole, onRemove }) {
  const myRole = room.participants.find((p) => p.userId === "me")?.role;
  const canManage = myRole === "owner" || myRole === "admin";
  const list = room.participants.map((p) => ({ ...p, user: personById(p.userId) })).filter((p) => p.user);
  const order = { owner: 0, admin: 1, moderator: 2, member: 3, guest: 4 };
  list.sort((a, b) => order[a.role] - order[b.role]);
  return (
    <div>
      <ScreenHeader title="الأعضاء" subtitle={`${room.members.toLocaleString("ar")} عضو`} onBack={onBack} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        {list.map((p) => (
          <div key={p.userId} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px" }}>
            <div onClick={() => onOpenPerson(p.userId)} style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, cursor: "pointer" }}>
              <Avatar person={p.user} size={44} showOnline />
              <div><div style={{ fontWeight: 600, fontSize: 14 }}>{p.user.name}{p.userId === "me" && " (أنت)"}</div><RoleBadge role={p.role} /></div>
            </div>
            {canManage && p.userId !== "me" && p.role !== "owner" && <RoleMenu role={p.role} onChange={(r) => onChangeRole(p.userId, r)} onRemove={() => onRemove(p.userId)} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function RoleMenu({ role, onChange, onRemove }) {
  const [open, setOpen] = useState(false);
  const roles = ["admin", "moderator", "member", "guest"];
  return (
    <div style={{ position: "relative" }}>
      <IconBtn icon={MoreVertical} onClick={() => setOpen((o) => !o)} size={32} />
      {open && (
        <div style={{ position: "absolute", left: 0, top: 36, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, boxShadow: "0 4px 14px rgba(0,0,0,.12)", zIndex: 40, minWidth: 160, overflow: "hidden" }}>
          {roles.map((r) => (
            <button key={r} onClick={() => { onChange(r); setOpen(false); }} style={{ display: "block", width: "100%", textAlign: "right", padding: "9px 14px", border: "none", background: role === r ? "var(--primarySoft)" : "none", color: role === r ? "var(--primary)" : "var(--ink)", fontSize: 13, cursor: "pointer" }}>تعيين كـ {ROLE_LABEL[r]}</button>
          ))}
          <button onClick={() => { onRemove(); setOpen(false); }} style={{ display: "block", width: "100%", textAlign: "right", padding: "9px 14px", border: "none", borderTop: "1px solid var(--border)", background: "none", color: "var(--danger)", fontSize: 13, cursor: "pointer" }}>إزالة من الغرفة</button>
        </div>
      )}
    </div>
  );
}

function RoomInfoScreen({ room, onBack, myRole, onOpenParticipants, onLeave, onReport, onManage, onShare, onCopyLink }) {
  const canManage = myRole === "owner" || myRole === "admin";
  return (
    <div>
      <ScreenHeader title="معلومات الغرفة" onBack={onBack} />
      <div style={{ padding: 20, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, borderBottom: "1px solid var(--border)" }}>
        <RoomThumb room={room} size={68} />
        <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 16.5 }}>{room.name}</div>
        <div style={{ fontSize: 13, color: "var(--inkSoft)", textAlign: "center", lineHeight: 1.7 }}>{room.description}</div>
        <div style={{ display: "flex", gap: 8 }}>
          <Chip icon={Users}>{room.members.toLocaleString("ar")} عضو</Chip>
          <Chip icon={room.privacy === "private" ? Lock : Globe}>{room.privacy === "private" ? "خاصة" : "عامة"}</Chip>
          {room.isVoice && <Chip icon={Volume2}>صوتية</Chip>}
        </div>
      </div>
      <div style={{ padding: 8 }}>
        <SettingsRow icon={Users} label="الأعضاء" onClick={onOpenParticipants} />
        <SettingsRow icon={Share2} label="مشاركة الغرفة" onClick={onShare} />
        <SettingsRow icon={Copy} label="نسخ رابط الدعوة" onClick={onCopyLink} />
        {canManage && <SettingsRow icon={Settings} label="إدارة الغرفة" onClick={onManage} />}
        <SettingsRow icon={Flag} label="الإبلاغ عن الغرفة" onClick={onReport} danger />
        <SettingsRow icon={LogOut} label="مغادرة الغرفة" onClick={onLeave} danger />
      </div>
    </div>
  );
}

function ManageRoomScreen({ room, onBack, onSave, onDelete }) {
  const [name, setName] = useState(room.name);
  const [description, setDescription] = useState(room.description);
  const [privacy, setPrivacy] = useState(room.privacy);
  const [password, setPassword] = useState(room.password || "");
  const [allowImages, setAllowImages] = useState(room.allowImages);
  const [allowVoiceMsg, setAllowVoiceMsg] = useState(room.allowVoiceMsg);
  const [slowMode, setSlowMode] = useState(room.slowMode);
  const [approvalToJoin, setApprovalToJoin] = useState(room.approvalToJoin);
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <div>
      <ScreenHeader title="إدارة الغرفة" onBack={onBack} />
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        <Field label="اسم الغرفة"><TextField value={name} onChange={setName} placeholder="اسم الغرفة" /></Field>
        <Field label="الوصف"><TextField value={description} onChange={setDescription} placeholder="وصف الغرفة" /></Field>
        <Field label="خصوصية الغرفة">
          <div style={{ display: "flex", gap: 8 }}>
            <Chip active={privacy === "public"} icon={Globe} onClick={() => setPrivacy("public")}>عامة</Chip>
            <Chip active={privacy === "private"} icon={Lock} onClick={() => setPrivacy("private")}>خاصة</Chip>
          </div>
        </Field>
        {privacy === "private" && <Field label="كلمة المرور"><TextField value={password} onChange={setPassword} placeholder="كلمة مرور الغرفة" dir="ltr" /></Field>}
        <ToggleRow label="السماح بإرسال الصور" value={allowImages} onChange={setAllowImages} />
        <ToggleRow label="السماح بالرسائل الصوتية" value={allowVoiceMsg} onChange={setAllowVoiceMsg} />
        <ToggleRow label="الوضع البطيء" sub="تحديد وقت انتظار بين الرسائل" value={slowMode} onChange={setSlowMode} />
        <ToggleRow label="الموافقة على الانضمام" value={approvalToJoin} onChange={setApprovalToJoin} />
        <Button full onClick={() => onSave({ name, description, privacy, password, allowImages, allowVoiceMsg, slowMode, approvalToJoin })}>حفظ التغييرات</Button>
        {!confirmDelete ? <Button full variant="danger" icon={Trash} onClick={() => setConfirmDelete(true)}>حذف الغرفة</Button> : (
          <div style={{ background: "var(--dangerSoft)", borderRadius: 14, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 13, color: "var(--danger)", fontWeight: 600 }}>هل أنت متأكد؟ سيتم حذف الغرفة نهائيًا ولن تستطيع التراجع.</div>
            <div style={{ display: "flex", gap: 8 }}><Button size="sm" variant="danger" onClick={onDelete}>تأكيد الحذف</Button><Button size="sm" variant="secondary" onClick={() => setConfirmDelete(false)}>تراجع</Button></div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }) { return <div><div style={{ fontSize: 12, fontWeight: 600, color: "var(--inkSoft)", marginBottom: 7 }}>{label}</div>{children}</div>; }
function ToggleRow({ label, value, onChange, sub }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
      <div><div style={{ fontSize: 14, fontWeight: 500 }}>{label}</div>{sub && <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{sub}</div>}</div>
      <Toggle value={value} onChange={onChange} />
    </div>
  );
}
function Toggle({ value, onChange }) {
  return (
    <button onClick={() => onChange(!value)} style={{ width: 42, height: 25, borderRadius: 999, border: "none", cursor: "pointer", flexShrink: 0, background: value ? "var(--primary)" : "var(--border)", position: "relative", transition: "background .15s" }}>
      <div style={{ position: "absolute", top: 3, right: value ? 20 : 3, width: 19, height: 19, borderRadius: 999, background: "#fff", transition: "right .15s" }} />
    </button>
  );
}

/* ============================== إنشاء غرفة ============================== */
function CreateRoomScreen({ onBack, onCreate }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("💬");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("general");
  const [privacy, setPrivacy] = useState("public");
  const [password, setPassword] = useState("");
  const [allowVoice, setAllowVoice] = useState(false);
  const [allowImages, setAllowImages] = useState(true);
  const [allowVoiceMsg, setAllowVoiceMsg] = useState(true);
  const [slowMode, setSlowMode] = useState(false);
  const [approvalToJoin, setApprovalToJoin] = useState(false);
  const EMOJIS = ["💬", "🎙️", "⚽", "🎮", "🎬", "🎵", "💻", "📈", "🗣️", "📰", "😂", "📚"];
  const steps = ["المعلومات الأساسية", "الخصوصية", "خيارات الغرفة", "المعاينة"];

  return (
    <div>
      <ScreenHeader title="إنشاء غرفة جديدة" onBack={onBack} subtitle={`الخطوة ${step + 1} من ${steps.length} — ${steps[step]}`} />
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 18 }}>
        {step === 0 && (
          <>
            <Field label="رمز الغرفة">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {EMOJIS.map((e) => <button key={e} onClick={() => setEmoji(e)} style={{ width: 42, height: 42, fontSize: 19, borderRadius: 12, border: emoji === e ? "2px solid var(--primary)" : "1px solid var(--border)", background: emoji === e ? "var(--primarySoft)" : "var(--surface)", cursor: "pointer" }}>{e}</button>)}
              </div>
            </Field>
            <Field label="اسم الغرفة"><TextField value={name} onChange={setName} placeholder="مثال: سهرة عربية 🎙️" /></Field>
            <Field label="وصف الغرفة"><TextField value={description} onChange={setDescription} placeholder="عن ماذا تتحدث هذه الغرفة؟" /></Field>
            <Field label="التصنيف">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {CATEGORIES.map((c) => <Chip key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>{c.emoji} {c.name}</Chip>)}
              </div>
            </Field>
          </>
        )}
        {step === 1 && (
          <>
            <Field label="نوع الغرفة">
              <div style={{ display: "flex", gap: 8 }}>
                <Chip active={privacy === "public"} icon={Globe} onClick={() => setPrivacy("public")}>عامة</Chip>
                <Chip active={privacy === "private"} icon={Lock} onClick={() => setPrivacy("private")}>خاصة</Chip>
              </div>
            </Field>
            {privacy === "private" && <Field label="كلمة المرور"><TextField value={password} onChange={setPassword} placeholder="كلمة مرور الغرفة" dir="ltr" /></Field>}
            <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.7 }}>الغرف العامة يمكن لأي شخص إيجادها والانضمام إليها، بينما الغرف الخاصة تحتاج كلمة مرور أو موافقة.</div>
          </>
        )}
        {step === 2 && (
          <>
            <ToggleRow label="غرفة صوتية" sub="تفعيل المحادثات الصوتية داخل الغرفة" value={allowVoice} onChange={setAllowVoice} />
            <ToggleRow label="السماح بإرسال الصور" value={allowImages} onChange={setAllowImages} />
            <ToggleRow label="السماح بالرسائل الصوتية" value={allowVoiceMsg} onChange={setAllowVoiceMsg} />
            <ToggleRow label="الوضع البطيء" sub="تحديد فترة انتظار بين الرسائل" value={slowMode} onChange={setSlowMode} />
            <ToggleRow label="الموافقة على الانضمام" sub="يجب قبول طلبات الانضمام يدويًا" value={approvalToJoin} onChange={setApprovalToJoin} />
          </>
        )}
        {step === 3 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "6px 0" }}>
            <div style={{ fontSize: 12, color: "var(--muted)", alignSelf: "flex-start" }}>معاينة الغرفة</div>
            <RoomCard wide room={{ name: name || "اسم الغرفة", emoji, members: 1, isLive: false }} onClick={() => {}} />
            <div style={{ width: "100%", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: 14, fontSize: 13, color: "var(--inkSoft)", lineHeight: 1.8 }}>
              {description || "لا يوجد وصف"}
              <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 6 }}>
                <Chip>{CATEGORIES.find((c) => c.id === category)?.emoji} {CATEGORIES.find((c) => c.id === category)?.name}</Chip>
                <Chip icon={privacy === "private" ? Lock : Globe}>{privacy === "private" ? "خاصة" : "عامة"}</Chip>
                {allowVoice && <Chip icon={Volume2}>صوتية</Chip>}
              </div>
            </div>
          </div>
        )}
      </div>
      <div style={{ padding: 16, display: "flex", gap: 10 }}>
        {step > 0 && <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>السابق</Button>}
        {step < steps.length - 1 ? <Button full disabled={step === 0 && !name.trim()} onClick={() => setStep((s) => s + 1)}>التالي</Button> : (
          <Button full onClick={() => onCreate({ name, emoji, description, category, privacy, password, allowVoice, allowImages, allowVoiceMsg, slowMode, approvalToJoin })}>إنشاء الغرفة</Button>
        )}
      </div>
    </div>
  );
}

/* ============================== البحث ============================== */
const RECENT_SEARCHES = ["سهرة عربية", "كرة قدم", "sarah_o"];
function SearchScreen({ rooms, onBack, onOpenRoom, onOpenPerson }) {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("rooms");
  const matchedRooms = q ? rooms.filter((r) => r.name.includes(q)) : [];
  const matchedPeople = q ? PEOPLE.filter((p) => p.name.includes(q) || p.username.includes(q)) : [];
  const suggestedRooms = [...rooms].sort((a, b) => b.members - a.members).slice(0, 3);
  const suggestedPeople = PEOPLE.slice(0, 5);
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 16, borderBottom: "1px solid var(--border)" }}>
        <IconBtn icon={ArrowRight} onClick={onBack} size={34} />
        <div style={{ flex: 1 }}><TextField value={q} onChange={setQ} placeholder="دوّر على غرفة أو شخص..." icon={Search} /></div>
      </div>
      {!q ? (
        <div style={{ padding: "16px 0" }}>
          {RECENT_SEARCHES.length > 0 && (
            <div style={{ marginBottom: 22 }}>
              <SectionTitle icon={Clock}>عمليات بحث سابقة</SectionTitle>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "0 16px" }}>{RECENT_SEARCHES.map((s) => <Chip key={s} onClick={() => setQ(s)}>{s}</Chip>)}</div>
            </div>
          )}
          <div style={{ marginBottom: 22 }}>
            <SectionTitle icon={Sparkles}>غرف مقترحة</SectionTitle>
            <div className="lamma-scroll" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 16px" }}>{suggestedRooms.map((r) => <RoomCard key={r.id} room={r} onClick={() => onOpenRoom(r.id)} />)}</div>
          </div>
          <div>
            <SectionTitle icon={Users}>أشخاص مقترحون</SectionTitle>
            <div className="lamma-scroll" style={{ display: "flex", gap: 14, overflowX: "auto", padding: "0 16px" }}>
              {suggestedPeople.map((p) => (
                <button key={p.id} onClick={() => onOpenPerson(p.id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, border: "none", background: "none", cursor: "pointer", width: 58 }}>
                  <Avatar person={p} size={50} showOnline /><span style={{ fontSize: 11, color: "var(--inkSoft)", whiteSpace: "nowrap" }}>{p.name.split(" ")[0]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", gap: 8, padding: "12px 16px" }}>
            <Chip active={tab === "rooms"} onClick={() => setTab("rooms")}>الغرف ({matchedRooms.length})</Chip>
            <Chip active={tab === "users"} onClick={() => setTab("users")}>الأشخاص ({matchedPeople.length})</Chip>
          </div>
          {tab === "rooms" ? (matchedRooms.length === 0 ? <EmptyState icon={Search} title="لا توجد نتائج" subtitle="جرّب كلمات بحث أخرى" /> : (
            <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 10 }}>{matchedRooms.map((r) => (
              <div key={r.id} onClick={() => onOpenRoom(r.id)} style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 12, cursor: "pointer" }}>
                <RoomThumb room={r} size={44} /><div style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</div>
              </div>
            ))}</div>
          )) : (matchedPeople.length === 0 ? <EmptyState icon={Search} title="لا توجد نتائج" /> : <div>{matchedPeople.map((p) => <PersonRow key={p.id} person={p} onClick={() => onOpenPerson(p.id)} />)}</div>)}
        </>
      )}
    </div>
  );
}

/* ============================== الرسائل الخاصة ============================== */
function MessagesScreen({ conversations, onOpenDM, onSearch }) {
  return (
    <div>
      <ScreenHeader title="الرسائل" right={<IconBtn icon={Search} onClick={onSearch} />} />
      {conversations.length === 0 ? <EmptyState icon={MessageCircle} title="لا توجد محادثات" subtitle="ابدأ محادثة من الملف الشخصي لأي عضو" /> : (
        <div>
          {conversations.map((c) => {
            const person = personById(c.userId);
            const last = c.messages[c.messages.length - 1];
            return (
              <div key={c.id} onClick={() => onOpenDM(c.id)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", cursor: "pointer" }}>
                <Avatar person={person} size={48} showOnline />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{person.name}</span>
                    <span style={{ fontSize: 11, color: "var(--muted)" }}>{last?.time}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: c.unread ? "var(--ink)" : "var(--muted)", fontWeight: c.unread ? 600 : 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{last?.from === "me" && "أنت: "}{last?.text || "لا توجد رسائل بعد"}</div>
                </div>
                {c.unread > 0 && <span style={{ background: "var(--primary)", color: "var(--primaryText)", fontSize: 10.5, fontWeight: 800, borderRadius: 999, minWidth: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>{c.unread}</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DMScreen({ conv, person, onBack, onSend, onOpenPerson }) {
  const [text, setText] = useState("");
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView(); }, [conv.messages.length]);
  function handleSend() { if (!text.trim()) return; onSend(text.trim()); setText(""); }
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 14, borderBottom: "1px solid var(--border)", position: "sticky", top: 0, background: "var(--surface)" }}>
        <IconBtn icon={ArrowRight} onClick={onBack} size={34} />
        <div onClick={onOpenPerson} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
          <Avatar person={person} size={38} showOnline />
          <div><div style={{ fontWeight: 700, fontSize: 14 }}>{person.name}</div><div style={{ fontSize: 11.5, color: person.online ? "var(--primary)" : "var(--muted)" }}>{person.online ? "متصل الآن" : "غير متصل"}</div></div>
        </div>
      </div>
      <div style={{ flex: 1, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
        {conv.messages.length === 0 ? <EmptyState icon={MessageCircle} title="ابدأ المحادثة" subtitle={`أرسل رسالة إلى ${person.name}`} /> : conv.messages.map((m) => (
          <div key={m.id} style={{ display: "flex", justifyContent: m.from === "me" ? "flex-end" : "flex-start" }}>
            <div style={{ maxWidth: "74%", background: m.from === "me" ? "var(--primary)" : "var(--surfaceAlt)", color: m.from === "me" ? "var(--primaryText)" : "var(--ink)", padding: "9px 13px", borderRadius: m.from === "me" ? "14px 14px 4px 14px" : "14px 14px 14px 4px", fontSize: 14 }}>
              {m.text}<div style={{ fontSize: 10, opacity: 0.7, marginTop: 3, textAlign: "left" }}>{m.time}</div>
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 12, borderTop: "1px solid var(--border)", position: "sticky", bottom: 0, background: "var(--surface)" }}>
        <IconBtn icon={Paperclip} size={36} />
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()} placeholder="اكتب رسالة..." style={{ flex: 1, border: "1px solid var(--border)", background: "var(--surfaceAlt)", borderRadius: 999, padding: "10px 16px", outline: "none", fontFamily: "Tajawal, sans-serif", fontSize: 14, color: "var(--ink)" }} />
        <button className="lamma-press" onClick={handleSend} style={{ width: 36, height: 36, borderRadius: 999, border: "none", background: "var(--primary)", color: "var(--primaryText)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Send size={16} /></button>
      </div>
    </div>
  );
}

/* ============================== الإشعارات ============================== */
const NOTIF_ICON = { friend_request: UserPlus, mention: MessageCircle, room_invite: Radio, reaction: Heart, follow: UserCheck, system: Bell };
function NotificationsScreen({ notifications, onMarkAll, onOpenItem }) {
  const unread = notifications.filter((n) => !n.read);
  const read = notifications.filter((n) => n.read);
  return (
    <div>
      <ScreenHeader title="الإشعارات" right={unread.length > 0 && <button onClick={onMarkAll} style={{ border: "none", background: "none", color: "var(--primary)", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>تحديد الكل كمقروء</button>} />
      {notifications.length === 0 ? <EmptyState icon={Bell} title="لا توجد إشعارات" subtitle="راح نعلمك أول ما يصير شي جديد" /> : (
        <div>
          {unread.length > 0 && <div style={{ padding: "12px 16px 4px", fontSize: 11, fontWeight: 700, color: "var(--muted)" }}>جديدة</div>}
          {unread.map((n) => <NotifRow key={n.id} n={n} onClick={() => onOpenItem(n)} />)}
          {read.length > 0 && <div style={{ padding: "12px 16px 4px", fontSize: 11, fontWeight: 700, color: "var(--muted)" }}>سابقة</div>}
          {read.map((n) => <NotifRow key={n.id} n={n} onClick={() => onOpenItem(n)} />)}
        </div>
      )}
    </div>
  );
}
function NotifRow({ n, onClick }) {
  const Icon = NOTIF_ICON[n.type] || Bell;
  const person = n.userId ? personById(n.userId) : null;
  return (
    <div onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px", background: n.read ? "transparent" : "var(--primarySoft)", cursor: "pointer" }}>
      {person ? <Avatar person={person} size={42} /> : <div style={{ width: 42, height: 42, borderRadius: 999, background: "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={18} color="var(--muted)" /></div>}
      <div style={{ flex: 1 }}><div style={{ fontSize: 13.5 }}><strong>{person?.name}</strong> {n.text}</div><div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{n.time}</div></div>
      {!n.read && <span style={{ width: 8, height: 8, borderRadius: 999, background: "var(--primary)" }} />}
    </div>
  );
} 

/* ============================== الملف الشخصي ============================== */
function ProfileScreen({ me, interests, friends, following, rooms, onEdit, onSettings, onOpenFriends, onOpenRoom }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 16px 12px", background: "var(--surface)", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 20 }}>
        <LammaMark size={22} />
        <div style={{ flex: 1, fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 16.5 }}>حسابي</div>
        <IconBtn icon={Settings} onClick={onSettings} />
      </div>
      <div style={{ padding: 20, borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
          <Avatar person={me} size={68} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 17 }}>{me.name}</div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 6 }}>@{me.username}</div>
            <Button size="sm" variant="secondary" icon={Edit2} onClick={onEdit}>تعديل الملف الشخصي</Button>
          </div>
        </div>
        <div style={{ fontSize: 13, color: "var(--inkSoft)", lineHeight: 1.7, marginTop: 12 }}>{me.bio}</div>
        <div style={{ display: "flex", gap: 22, marginTop: 16 }}>
          <StatBtn label="الأصدقاء" value={friends.length} onClick={() => onOpenFriends("friends")} />
          <StatBtn label="المتابعون" value={me.followers} onClick={() => onOpenFriends("followers")} />
          <StatBtn label="متابَعون" value={following.length} onClick={() => onOpenFriends("following")} />
          <StatBtn label="غرفي" value={rooms.length} onClick={() => {}} />
        </div>
        {interests?.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 16 }}>
            {interests.map((id) => { const c = CATEGORIES.find((x) => x.id === id); return c ? <Chip key={id}>{c.emoji} {c.name}</Chip> : null; })}
          </div>
        )}
      </div>
      <div style={{ padding: 16 }}>
        <SectionTitle icon={Radio}>غرفي</SectionTitle>
        {rooms.length === 0 ? <div style={{ padding: "0 16px", fontSize: 13, color: "var(--muted)" }}>لم تنضم إلى أي غرفة بعد</div> : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {rooms.map((r) => (
              <div key={r.id} onClick={() => onOpenRoom(r.id)} style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 12, cursor: "pointer" }}>
                <RoomThumb room={r} size={44} /><div style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
function StatBtn({ label, value, onClick }) {
  return (
    <button onClick={onClick} style={{ border: "none", background: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <span style={{ fontWeight: 700, fontSize: 15.5, fontFamily: "Almarai, sans-serif" }}>{value}</span>
      <span style={{ fontSize: 11, color: "var(--muted)" }}>{label}</span>
    </button>
  );
}

function EditProfileScreen({ me, onBack, onSave }) {
  const [name, setName] = useState(me.name);
  const [username, setUsername] = useState(me.username);
  const [bio, setBio] = useState(me.bio);
  return (
    <div>
      <ScreenHeader title="تعديل الملف الشخصي" onBack={onBack} />
      <div style={{ padding: 20, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <div style={{ position: "relative" }}>
          <Avatar person={{ name }} size={80} />
          <div style={{ position: "absolute", bottom: -2, left: -2, width: 28, height: 28, borderRadius: 999, background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid var(--bg)" }}><Camera size={13} color="var(--primaryText)" /></div>
        </div>
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label="الاسم"><TextField value={name} onChange={setName} /></Field>
          <Field label="اسم المستخدم"><TextField value={username} onChange={setUsername} dir="ltr" /></Field>
          <Field label="نبذة تعريفية"><TextField value={bio} onChange={setBio} maxLength={120} /></Field>
        </div>
        <Button full onClick={() => onSave({ name, username, bio })}> </Button>
      </div>
    </div>
  );
}

function FriendsScreen({ friends, friendRequests, followers, following, initialTab, onBack, onOpenPerson, onAccept, onReject, onRemove, onToggleFollow }) {
  const [tab, setTab] = useState(initialTab);
  const tabs = [
    { id: "friends", label: `الأصدقاء (${friends.length})` }, { id: "requests", label: `الطلبات (${friendRequests.length})` },
    { id: "followers", label: `المتابعون (${followers.length})` }, { id: "following", label: `متابَعون (${following.length})` },
  ];
  return (
    <div>
      <ScreenHeader title="الأصدقاء" onBack={onBack} />
      <div className="lamma-scroll" style={{ display: "flex", gap: 8, padding: 16, overflowX: "auto" }}>{tabs.map((t) => <Chip key={t.id} active={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</Chip>)}</div>
      {tab === "friends" && (friends.length === 0 ? <EmptyState icon={Users} title="لا يوجد أصدقاء بعد" /> : friends.map((id) => <PersonRow key={id} person={personById(id)} onClick={() => onOpenPerson(id)} right={<Button size="sm" variant="secondary" onClick={() => onRemove(id)}>إزالة</Button>} />))}
      {tab === "requests" && (friendRequests.length === 0 ? <EmptyState icon={UserPlus} title="لا توجد طلبات صداقة" /> : friendRequests.map((id) => (
        <PersonRow key={id} person={personById(id)} onClick={() => onOpenPerson(id)} right={<div style={{ display: "flex", gap: 6 }}><Button size="sm" onClick={() => onAccept(id)}>قبول</Button><Button size="sm" variant="secondary" onClick={() => onReject(id)}>رفض</Button></div>} />
      )))}
      {tab === "followers" && followers.map((id) => <PersonRow key={id} person={personById(id)} onClick={() => onOpenPerson(id)} />)}
      {tab === "following" && following.map((id) => <PersonRow key={id} person={personById(id)} onClick={() => onOpenPerson(id)} right={<Button size="sm" variant="secondary" onClick={() => onToggleFollow(id)}>إلغاء المتابعة</Button>} />)}
    </div>
  );
}

function PersonProfileScreen({ person, onBack, isFriend, isFollowing, isBlocked, onAddFriend, onRemoveFriend, onToggleFollow, onMessage, onBlock, onReport, onShare }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div>
      <ScreenHeader title={person.name} onBack={onBack} right={
        <div style={{ position: "relative" }}>
          <IconBtn icon={MoreVertical} onClick={() => setMenuOpen((o) => !o)} size={34} />
          {menuOpen && (
            <div style={{ position: "absolute", left: 0, top: 38, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, boxShadow: "0 4px 14px rgba(0,0,0,.12)", zIndex: 40, minWidth: 170, overflow: "hidden" }}>
              <button onClick={() => { onBlock(); setMenuOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", textAlign: "right", padding: "10px 14px", border: "none", background: "none", color: "var(--ink)", fontSize: 13, cursor: "pointer" }}><Ban size={14} /> {isBlocked ? "إلغاء الحظر" : "حظر المستخدم"}</button>
              <button onClick={() => { onReport(); setMenuOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", textAlign: "right", padding: "10px 14px", border: "none", borderTop: "1px solid var(--border)", background: "none", color: "var(--danger)", fontSize: 13, cursor: "pointer" }}><Flag size={14} /> الإبلاغ عن المستخدم</button>
            </div>
          )}
        </div>
      } />
      <div style={{ padding: 20, borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
          <Avatar person={person} size={68} showOnline />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 17 }}>{person.name}</div>
            <div style={{ fontSize: 12.5, color: "var(--muted)" }}>@{person.username}</div>
          </div>
        </div>``
        <div style={{ fontSize: 13, color: "var(--inkSoft)", lineHeight: 1.7, margin: "12px 0" }}>{person.bio}</div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button size="sm" variant={isFollowing ? "secondary" : "primary"} onClick={onToggleFollow}>{isFollowing ? "متابَع" : "متابعة"}</Button>
          <Button size="sm" variant="secondary" icon={MessageCircle} onClick={onMessage}>رسالة</Button>
          <Button size="sm" variant="secondary" icon={Share2} onClick={onShare}>مشاركة</Button>
          {isFriend ? <IconBtn icon={UserX} onClick={onRemoveFriend} size={36} /> : <IconBtn icon={UserPlus} onClick={onAddFriend} size={36} />}
        </div>
      </div>
      {isBlocked && <div style={{ padding: 16 }}><EmptyState icon={Ban} title="هذا المستخدم محظور" subtitle="لن تظهر لكما رسائل أو تفاعلات بينكما" /></div>}
    </div>
  );
}

/* ============================== الإعدادات ============================== */
function SettingsRow({ icon: Icon, label, onClick, danger, right }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "13px 14px", border: "none", background: "none", cursor: "pointer", textAlign: "right" }}>
      <div style={{ width: 32, height: 32, borderRadius: 9, background: danger ? "var(--dangerSoft)" : "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={15} color={danger ? "var(--danger)" : "var(--inkSoft)"} /></div>
      <span style={{ flex: 1, fontSize: 14, fontWeight: 500, color: danger ? "var(--danger)" : "var(--ink)" }}>{label}</span>
      {right || <ChevronLeft size={16} color="var(--muted)" />}
    </button>
  );
}
function SettingsSection({ title, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", padding: "0 16px 6px" }}>{title}</div>
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, margin: "0 16px", overflow: "hidden" }}>{children}</div>
    </div>
  );
}
function SettingsScreen({ onBack, dark, setDark, offlineDemo, setOfflineDemo, onLogout, onNav, blockedCount, mutedCount }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const go = (title) => onNav("settingsDetail", { title });
  return (
    <div>
      <ScreenHeader title="الإعدادات" onBack={onBack} />
      <div style={{ paddingTop: 14 }}>
        <SettingsSection title="الحساب">
          <SettingsRow icon={User} label="معلومات الحساب" onClick={() => go("معلومات الحساب")} />
          <SettingsRow icon={EyeOff} label="الخصوصية" onClick={() => go("الخصوصية")} />
          <SettingsRow icon={Bell} label="إعدادات الإشعارات" onClick={() => go("إعدادات الإشعارات")} />
          <SettingsRow icon={Shield} label="الأمان" onClick={() => go("الأمان")} />
        </SettingsSection>
        <SettingsSection title="التفضيلات">
          <SettingsRow icon={Globe} label="اللغة" onClick={() => go("اللغة")} right={<span style={{ fontSize: 12, color: "var(--muted)" }}>العربية</span>} />
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 14px" }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center" }}>{dark ? <Moon size={15} color="var(--inkSoft)" /> : <Sun size={15} color="var(--inkSoft)" />}</div>
            <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>المظهر الداكن</span>
            <Toggle value={dark} onChange={setDark} />
          </div>
        </SettingsSection>
        <SettingsSection title="الحظر والكتم">
          <SettingsRow icon={Ban} label="المستخدمون المحظورون" onClick={() => onNav("blockedUsers")} right={<span style={{ fontSize: 12, color: "var(--muted)" }}>{blockedCount}</span>} />
          <SettingsRow icon={ShieldAlert} label="المستخدمون المكتومون" onClick={() => go("المستخدمون المكتومون")} right={<span style={{ fontSize: 12, color: "var(--muted)" }}>{mutedCount}</span>} />
        </SettingsSection>
        <SettingsSection title="عرض توضيحي">
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 14px" }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center" }}><WifiOff size={15} color="var(--inkSoft)" /></div>
            <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>تجربة وضع عدم الاتصال</span>
            <Toggle value={offlineDemo} onChange={setOfflineDemo} />
          </div>
        </SettingsSection>
        <SettingsSection title="الدعم">
          <SettingsRow icon={HelpCircle} label="المساعدة والدعم" onClick={() => go("المساعدة والدعم")} />
          <SettingsRow icon={FileText} label="الشروط والأحكام" onClick={() => go("الشروط والأحكام")} />
          <SettingsRow icon={FileText} label="سياسة الخصوصية" onClick={() => go("سياسة الخصوصية")} />
          <SettingsRow icon={AlertCircle} label="عن التطبيق" onClick={() => go("عن التطبيق")} />
        </SettingsSection>
        <SettingsSection title="حسابك">
          <SettingsRow icon={LogOut} label="تسجيل الخروج" onClick={onLogout} danger />
          {!confirmDelete ? <SettingsRow icon={Trash2} label="حذف الحساب" onClick={() => setConfirmDelete(true)} danger /> : (
            <div style={{ padding: 14 }}>
              <div style={{ fontSize: 12, color: "var(--danger)", marginBottom: 10, lineHeight: 1.7 }}>حذف حسابك نهائي ولا يمكن التراجع عنه. هل أنت متأكد؟</div>
              <div style={{ display: "flex", gap: 8 }}><Button size="sm" variant="danger" onClick={onLogout}>تأكيد حذف الحساب</Button><Button size="sm" variant="secondary" onClick={() => setConfirmDelete(false)}>تراجع</Button></div>
            </div>
          )}
        </SettingsSection>
      </div>
    </div>
  );
}

function BlockedUsersScreen({ blocked, onBack, onUnblock }) {
  return (
    <div>
      <ScreenHeader title="المستخدمون المحظورون" onBack={onBack} />
      {blocked.length === 0 ? <EmptyState icon={Ban} title="لا يوجد مستخدمون محظورون" /> : blocked.map((id) => <PersonRow key={id} person={personById(id)} right={<Button size="sm" variant="secondary" onClick={() => onUnblock(id)}>إلغاء الحظر</Button>} />)}
    </div>
  );
}

function PlaceholderScreen({ title, onBack }) {
  return (
    <div>
      <ScreenHeader title={title} onBack={onBack} />
      <EmptyState icon={FileText} title={title} subtitle="هذا القسم قيد الإعداد في هذه النسخة التجريبية من التطبيق" />
    </div>
  );
}

function ReportScreen({ onBack, onSubmit }) {
  const [reason, setReason] = useState(null);
  const [details, setDetails] = useState("");
  return (
    <div>
      <ScreenHeader title="الإبلاغ" onBack={onBack} />
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        <Field label="ما سبب الإبلاغ؟">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {REPORT_REASONS.map((r) => (
              <button key={r} onClick={() => setReason(r)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderRadius: 12, border: reason === r ? "1.5px solid var(--primary)" : "1px solid var(--border)", background: reason === r ? "var(--primarySoft)" : "var(--surface)", cursor: "pointer", fontSize: 13.5, color: reason === r ? "var(--primary)" : "var(--ink)", fontFamily: "Tajawal, sans-serif", fontWeight: 500 }}>
                {r} {reason === r && <Check size={15} />}
              </button>
            ))}
          </div>
        </Field>
        <Field label="تفاصيل إضافية (اختياري)"><TextField value={details} onChange={setDetails} placeholder="اكتب المزيد إن أحببت..." /></Field>
        <Button full disabled={!reason} onClick={onSubmit}>إرسال البلاغ</Button>
      </div>
    </div>
  );
                                                                                            }
