import React, { useState } from "react";
import {
  Search, Users, Sparkles, ArrowRight, Clock,
} from "lucide-react";
import { getPeople } from "../data/people.js";
import { Avatar, RoomThumb, IconBtn, TextField, Chip, SectionTitle, EmptyState, RoomCard, PersonRow } from "../components/ui.jsx";

/* ============================== البحث ============================== */
export const RECENT_SEARCHES = ["سهرة عربية", "كرة قدم", "sarah_o"];
export function SearchScreen({ rooms, onBack, onOpenRoom, onOpenPerson }) {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("rooms");
  const matchedRooms = q ? rooms.filter((r) => r.name.includes(q)) : [];
  const matchedPeople = q ? getPeople().filter((p) => p.name.includes(q) || p.username.includes(q)) : [];
  const suggestedRooms = [...rooms].sort((a, b) => b.members - a.members).slice(0, 3);
  const suggestedPeople = getPeople().slice(0, 5);
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 16, borderBottom: "1px solid var(--border)" }}>
        <IconBtn icon={ArrowRight} onClick={onBack} size={34} />
        <div style={{ flex: 1 }}><TextField value={q} onChange={setQ} placeholder="دوّر على غرفة أو شخص..." icon={Search} /></div>
      </div>
      {!q ? (
        <div style={{ padding: "16px 0" }}>
          {RECENT_SEARCHES.length > 0 && (
            <div style={{ marginBottom: 22 }}>
              <SectionTitle icon={Clock}>عمليات بحث سابقة</SectionTitle>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "0 16px" }}>{RECENT_SEARCHES.map((s) => <Chip key={s} onClick={() => setQ(s)}>{s}</Chip>)}</div>
            </div>
          )}
          <div style={{ marginBottom: 22 }}>
            <SectionTitle icon={Sparkles}>غرف مقترحة</SectionTitle>
            <div className="lamma-scroll" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 16px" }}>{suggestedRooms.map((r) => <RoomCard key={r.id} room={r} onClick={() => onOpenRoom(r.id)} />)}</div>
          </div>
          <div>
            <SectionTitle icon={Users}>أشخاص مقترحون</SectionTitle>
            <div className="lamma-scroll" style={{ display: "flex", gap: 14, overflowX: "auto", padding: "0 16px" }}>
              {suggestedPeople.map((p) => (
                <button key={p.id} onClick={() => onOpenPerson(p.id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, border: "none", background: "none", cursor: "pointer", width: 58 }}>
                  <Avatar person={p} size={50} showOnline /><span style={{ fontSize: 11, color: "var(--inkSoft)", whiteSpace: "nowrap" }}>{p.name.split(" ")[0]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", gap: 8, padding: "12px 16px" }}>
            <Chip active={tab === "rooms"} onClick={() => setTab("rooms")}>الغرف ({matchedRooms.length})</Chip>
            <Chip active={tab === "users"} onClick={() => setTab("users")}>الأشخاص ({matchedPeople.length})</Chip>
          </div>
          {tab === "rooms" ? (matchedRooms.length === 0 ? <EmptyState icon={Search} title="لا توجد نتائج" subtitle="جرّب كلمات بحث أخرى" /> : (
            <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 10 }}>{matchedRooms.map((r) => (
              <div key={r.id} onClick={() => onOpenRoom(r.id)} style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 12, cursor: "pointer" }}>
                <RoomThumb room={r} size={44} /><div style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</div>
              </div>
            ))}</div>
          )) : (matchedPeople.length === 0 ? <EmptyState icon={Search} title="لا توجد نتائج" /> : <div>{matchedPeople.map((p) => <PersonRow key={p.id} person={p} onClick={() => onOpenPerson(p.id)} />)}</div>)}
        </>
      )}
    </div>
  );
}

