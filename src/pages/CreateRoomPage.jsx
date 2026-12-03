import React, { useState } from "react";
import {
  Volume2, Lock, Globe,
} from "lucide-react";
import { CATEGORIES } from "../data/constants.js";
import { Button, TextField, Chip, ScreenHeader, RoomCard, Field, ToggleRow } from "../components/ui.jsx";

/* ============================== إنشاء غرفة ============================== */
export function CreateRoomScreen({ onBack, onCreate }) {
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

