import React from "react";
import {
  Users, ArrowRight, Inbox, ChevronLeft, Loader2,
} from "lucide-react";
import { colorFor } from "../styles/theme.js";
import { ROLE_LABEL, ROLE_ICON } from "../data/constants.js";

export function Avatar({ person, size = 40, ring, showOnline }) {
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

export function RoomThumb({ room, size = 52 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: 14, background: "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.46, border: "1px solid var(--border)", flexShrink: 0 }}>
      {room.emoji}
    </div>
  );
}

export function LiveDot({ label = "مباشر" }) {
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

export function RoleBadge({ role }) {
  if (!role || role === "member" || role === "guest") return null;
  const Icon = ROLE_ICON[role];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: 10, fontWeight: 700, color: "var(--primary)", background: "var(--primarySoft)", padding: "1px 6px", borderRadius: 999 }}>
      {Icon && <Icon size={10} />} {ROLE_LABEL[role]}
    </span>
  );
}

export function Button({ children, onClick, variant = "primary", size = "md", full, disabled, icon: Icon, loading }) {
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

export function IconBtn({ icon: Icon, onClick, size = 38, active }) {
  return (
    <button className="lamma-press" onClick={onClick} style={{ width: size, height: size, borderRadius: 999, border: "none", cursor: "pointer", background: active ? "var(--primarySoft)" : "var(--surfaceAlt)", color: active ? "var(--primary)" : "var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <Icon size={size * 0.46} />
    </button>
  );
}

export function TextField({ value, onChange, placeholder, type = "text", icon: Icon, dir = "rtl", maxLength, error }) {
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

export function Chip({ children, active, onClick, icon: Icon }) {
  return (
    <button className="lamma-press" onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", padding: "8px 14px", borderRadius: 999, fontFamily: "Tajawal, sans-serif", fontSize: 13.5, fontWeight: 600, border: active ? "1.5px solid var(--primary)" : "1.5px solid var(--border)", background: active ? "var(--primarySoft)" : "var(--surface)", color: active ? "var(--primary)" : "var(--inkSoft)", cursor: "pointer", flexShrink: 0 }}>
      {Icon && <Icon size={14} />} {children}
    </button>
  );
}

export function ScreenHeader({ title, onBack, right, subtitle }) {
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

export function SectionTitle({ icon: Icon, children, action, onAction }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", marginBottom: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 15, color: "var(--ink)" }}>
        {Icon && <Icon size={16} color="var(--primary)" />} {children}
      </div>
      {action && <button onClick={onAction} style={{ border: "none", background: "none", color: "var(--primary)", fontFamily: "Tajawal, sans-serif", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>{action}</button>}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, subtitle, action, onAction, onRetry }) {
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

export function Skeleton({ h = 14, w = "100%", r = 8 }) { return <div className="lamma-skeleton" style={{ height: h, width: w, borderRadius: r }} />; }

export function RoomCard({ room, onClick, wide }) {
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

export function RoomListRow({ room, onClick }) {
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

export function PersonRow({ person, right, onClick, subtitleOverride }) {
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


export function Field({ label, children }) { return <div><div style={{ fontSize: 12, fontWeight: 600, color: "var(--inkSoft)", marginBottom: 7 }}>{label}</div>{children}</div>; }
export function ToggleRow({ label, value, onChange, sub }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
      <div><div style={{ fontSize: 14, fontWeight: 500 }}>{label}</div>{sub && <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{sub}</div>}</div>
      <Toggle value={value} onChange={onChange} />
    </div>
  );
}
export function Toggle({ value, onChange }) {
  return (
    <button onClick={() => onChange(!value)} style={{ width: 42, height: 25, borderRadius: 999, border: "none", cursor: "pointer", flexShrink: 0, background: value ? "var(--primary)" : "var(--border)", position: "relative", transition: "background .15s" }}>
      <div style={{ position: "absolute", top: 3, right: value ? 20 : 3, width: 19, height: 19, borderRadius: 999, background: "#fff", transition: "right .15s" }} />
    </button>
  );
}

