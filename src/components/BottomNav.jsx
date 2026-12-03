import React from "react";
import {
  Home, Compass, MessageCircle, Bell, User, Radio,
} from "lucide-react";

/* ============================== شريط التنقل السفلي ============================== */
export function BottomNav({ current, onNav, notifCount, dmUnread }) {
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

