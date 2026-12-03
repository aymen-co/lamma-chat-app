import React from "react";
import { makeRoom } from "../lib/rooms.js";

export const PEOPLE = [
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

export const ME = { id: "me", name: "أنت", username: "my_username", bio: "أضف نبذة عنك هنا", friends: 3, followers: 128 };

export const INITIAL_ROOMS = [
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

export const INITIAL_CONVERSATIONS = [
  { id: "c1", userId: "u1", messages: [
    { id: "d1", from: "them", text: "أهلاً، شفت رسالتك بخصوص الغرفة", time: "أمس" },
    { id: "d2", from: "me", text: "أيوه، حابب أعرف متى ينزل البث الصوتي", time: "أمس" },
    { id: "d3", from: "them", text: "الساعة ٨ مساءً بإذن الله 🌙", time: "أمس" },
  ], unread: 0 },
  { id: "c2", userId: "u4", messages: [{ id: "d1", from: "them", text: "شكراً على الإضافة في غرفة ريادة الأعمال", time: "10:20 ص" }], unread: 1 },
  { id: "c3", userId: "u6", messages: [{ id: "d1", from: "me", text: "شفت المباراة أمبارح؟", time: "الإثنين" }, { id: "d2", from: "them", text: "لأ فاتتني، كانت حلوة؟", time: "الإثنين" }], unread: 2 },
];

export const INITIAL_NOTIFICATIONS = [
  { id: "n1", type: "friend_request", userId: "u5", text: "أرسلت لك طلب صداقة", time: "قبل ٥ دقائق", read: false },
  { id: "n2", type: "mention", userId: "u1", roomId: "r1", text: "أشارت إليك في سهرة عربية 🎙️", time: "قبل ٣٠ دقيقة", read: false },
  { id: "n3", type: "room_invite", userId: "u8", roomId: "r5", text: "دعتك لغرفة عالم الألعاب 🎮", time: "قبل ساعة", read: false },
  { id: "n4", type: "reaction", userId: "u2", roomId: "r2", text: "تفاعل مع رسالتك بـ 🔥", time: "قبل ٣ ساعات", read: true },
  { id: "n5", type: "follow", userId: "u9", text: "بدأت متابعتك", time: "أمس", read: true },
  { id: "n6", type: "system", text: "تم تحديث سياسة الخصوصية الخاصة بالتطبيق", time: "قبل يومين", read: true },
];
