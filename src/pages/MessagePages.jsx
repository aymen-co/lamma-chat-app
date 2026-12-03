import React, { useState, useRef, useEffect } from "react";
import {
  Search, MessageCircle, Bell, Send, Paperclip, UserPlus, UserCheck, Heart, ArrowRight, Radio,
} from "lucide-react";
import { personById } from "../data/people.js";
import { Avatar, IconBtn, ScreenHeader, EmptyState } from "../components/ui.jsx";

/* ============================== الرسائل الخاصة ============================== */
export function MessagesScreen({ conversations, onOpenDM, onSearch }) {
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

export function DMScreen({ conv, person, onBack, onSend, onOpenPerson }) {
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
export const NOTIF_ICON = { friend_request: UserPlus, mention: MessageCircle, room_invite: Radio, reaction: Heart, follow: UserCheck, system: Bell };
export function NotificationsScreen({ notifications, onMarkAll, onOpenItem }) {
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
export function NotifRow({ n, onClick }) {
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

