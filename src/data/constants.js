import React from "react";
import {
  Crown, Shield, ShieldCheck,
} from "lucide-react";

export const CATEGORIES = [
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

export const ROLE_LABEL = { owner: "مضيف", admin: "مشرف", moderator: "مراقب", member: "عضو", guest: "ضيف" };
export const ROLE_ICON = { owner: Crown, admin: ShieldCheck, moderator: Shield, member: null, guest: null };
export const REPORT_REASONS = ["محتوى مزعج (سبام)", "تحرش أو إساءة", "محتوى مسيء", "حساب وهمي", "محتوى غير لائق", "سبب آخر"];
