import React, { useState } from "react";
import {
  MessageCircle, Settings, UserPlus, UserX, Users, MoreVertical, Flag, Ban, Share2, Camera, Radio, Edit2,
} from "lucide-react";
import { CATEGORIES } from "../data/constants.js";
import { personById } from "../data/people.js";
import { Avatar, RoomThumb, Button, IconBtn, TextField, Chip, ScreenHeader, SectionTitle, EmptyState, PersonRow, Field } from "../components/ui.jsx";
import { LammaMark } from "../components/Brand.jsx";

/* ============================== الملف الشخصي ============================== */
export function ProfileScreen({ me, interests, friends, following, rooms, onEdit, onSettings, onOpenFriends, onOpenRoom }) {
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
export function StatBtn({ label, value, onClick }) {
  return (
    <button onClick={onClick} style={{ border: "none", background: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <span style={{ fontWeight: 700, fontSize: 15.5, fontFamily: "Almarai, sans-serif" }}>{value}</span>
      <span style={{ fontSize: 11, color: "var(--muted)" }}>{label}</span>
    </button>
  );
}

export function EditProfileScreen({ me, onBack, onSave }) {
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

export function FriendsScreen({ friends, friendRequests, followers, following, initialTab, onBack, onOpenPerson, onAccept, onReject, onRemove, onToggleFollow }) {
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

export function PersonProfileScreen({ person, onBack, isFriend, isFollowing, isBlocked, onAddFriend, onRemoveFriend, onToggleFollow, onMessage, onBlock, onReport, onShare }) {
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

