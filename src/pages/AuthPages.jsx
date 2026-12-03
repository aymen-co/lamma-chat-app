import React, { useState, useRef, useEffect } from "react";
import {
  Camera, ArrowRight, Phone,
} from "lucide-react";
import { CATEGORIES } from "../data/constants.js";
import { Avatar, Button, IconBtn, TextField, Chip } from "../components/ui.jsx";
import { LammaMark } from "../components/Brand.jsx";

/* ============================== شاشات الدخول والتهيئة ============================== */
export function SplashScreen({ onStart, onLogin }) {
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

export const ONBOARDING_SLIDES = [
  { title: "اتلمّ مع اللي شبهك", sub: "لَمّة مكان يجمعك بناس عندها نفس اهتماماتك", tone: 0 },
  { title: "اكتشف غرف تناسبك", sub: "من الرياضة للموسيقى وللنقاشات الجادة، فيه غرفة تناسبك", tone: 1 },
  { title: "اتكلم، شارك، واعمل لَمّتك", sub: "أنشئ غرفتك وابنِ مجتمعك الخاص بأسلوبك", tone: 2 },
];
export function OnboardingScreen({ onDone }) {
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

export function LoginScreen({ onContinue }) {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  function submit() { setLoading(true); Promise.resolve(onContinue(phone)).finally(() => setLoading(false)); }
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
        <Button full variant="secondary" onClick={() => onContinue()}>الدخول عبر البريد الإلكتروني</Button>
      </div>
      <div style={{ marginTop: "auto", textAlign: "center", fontSize: 11.5, color: "var(--muted)", lineHeight: 1.8 }}>
        بمتابعتك أنت توافق على <span style={{ color: "var(--primary)", fontWeight: 600 }}>الشروط والأحكام</span> و<span style={{ color: "var(--primary)", fontWeight: 600 }}>سياسة الخصوصية</span>
      </div>
    </div>
  );
}

// onSubmitCode (optional) verifies the code against the API and resolves to an
// error message or null. Without it the screen uses the offline preview check.
export function OtpScreen({ onVerified, onBack, onSubmitCode, onResend, devCode }) {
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
  // Development servers return the code instead of sending an SMS; fill it in.
  useEffect(() => { if (devCode && /^\d{4}$/.test(devCode)) setDigits(devCode.split("")); }, [devCode]);
  const complete = digits.every((d) => d !== "");
  function verify() {
    if (onSubmitCode) {
      setLoading(true);
      onSubmitCode(digits.join("")).then((err) => {
        setLoading(false);
        if (err) { setError(err); setDigits(["", "", "", ""]); refs.current[0]?.focus(); }
      });
      return;
    }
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
          <button onClick={() => { setSeconds(30); if (onResend) onResend(); }} style={{ border: "none", background: "none", color: "var(--primary)", fontWeight: 700, cursor: "pointer", fontSize: 13 }}>إعادة إرسال الرمز</button>
        )}
      </div>
    </div>
  );
}

export function UsernameSetupScreen({ onNext }) {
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
        <Button full disabled={!valid} onClick={() => onNext(name, username)}>متابعة</Button>
      </div>
    </div>
  );
}

export function InterestsScreen({ selected, setSelected, onDone }) {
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

