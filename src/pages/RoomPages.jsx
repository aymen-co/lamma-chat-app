import React, { useState, useRef, useEffect } from "react";
import {
  Send, Mic, MicOff, Smile, Paperclip, ImageIcon, X, Settings, LogOut, Users, Volume2, Hand, MoreVertical, ReplyIcon, Pin, Trash2, Flag, Copy, Share2, Lock, Globe, ArrowRight, Trash,
} from "lucide-react";
import { ROLE_LABEL } from "../data/constants.js";
import { personById } from "../data/people.js";
import { Avatar, RoomThumb, RoleBadge, Button, IconBtn, TextField, Chip, ScreenHeader, Field, ToggleRow } from "../components/ui.jsx";
import { SettingsRow } from "./SettingsPages.jsx";

/* ============================== غرفة الدردشة ============================== */
export function RoomScreen({ room, me, onBack, onSend, onReact, onDelete, onPin, onOpenParticipants, onOpenInfo, onOpenPerson, isJoined, onJoin }) {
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

export function ParticipantsScreen({ room, onBack, onOpenPerson, onChangeRole, onRemove }) {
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

export function RoleMenu({ role, onChange, onRemove }) {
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

export function RoomInfoScreen({ room, onBack, myRole, onOpenParticipants, onLeave, onReport, onManage, onShare, onCopyLink }) {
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

export function ManageRoomScreen({ room, onBack, onSave, onDelete }) {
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

