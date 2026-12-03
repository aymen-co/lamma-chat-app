import React from "react";

/* ============================== هوية لَمّة — Brand Mark ============================== */
/* ثلاث دوائر متداخلة بشكل غير متماثل — ناس بتقرب من بعض وتكوّن لمّة واحدة.
   ليست Chat bubble ولا Microphone ولا أيقونة جاهزة — علامة مجردة بسيطة تشتغل بأي حجم. */
export function LammaMark({ size = 40, mono = false, animated = false }) {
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
export function LammaWordmark({ size = 22, color = "var(--ink)", tashkeel = true }) {
  return (
    <span style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: size, color, letterSpacing: 0.2 }}>
      {tashkeel ? "لَمّة" : "لمّة"}
    </span>
  );
}
/* شعار مركّب: العلامة + الاسم، يُستخدم في الأماكن اللي محتاجة حضور واضح للبراند */
export function LammaBrand({ markSize = 26, textSize = 17, color = "var(--ink)", mono = false, gap = 8 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap }}>
      <LammaMark size={markSize} mono={mono} />
      <LammaWordmark size={textSize} color={mono ? "#FFFFFF" : color} />
    </div>
  );
}

