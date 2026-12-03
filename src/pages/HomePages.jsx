import React, { useState, useEffect } from "react";
import {
  Search, Compass, Bell, Plus, Users, TrendingUp, Sparkles, Flame, Radio,
} from "lucide-react";
import { CATEGORIES } from "../data/constants.js";
import { getPeople } from "../data/people.js";
import { Avatar, RoomThumb, LiveDot, RoleBadge, IconBtn, Chip, ScreenHeader, SectionTitle, EmptyState, Skeleton, RoomCard, RoomListRow } from "../components/ui.jsx";
import { LammaBrand } from "../components/Brand.jsx";

/* ============================== الرئيسية ============================== */
export function HomeScreen({ me, rooms, interests, onOpenRoom, onSearch, onCreateRoom, onCategory, onOpenPerson, onOpenNotifications, friends, notifCount }) {
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 500); return () => clearTimeout(t); }, []);
  const featured = [...rooms].sort((a, b) => b.members - a.members)[0];
  const forYou = interests.length ? rooms.filter((r) => interests.includes(r.category) && r.id !== featured?.id) : rooms.filter((r) => r.id !== featured?.id).slice(0, 5);
  const active = [...rooms].sort((a, b) => b.members - a.members).slice(0, 5);
  const newest = [...rooms].slice(-5).reverse();
  const activePeople = getPeople().filter((p) => p.online);

  return (
    <div style={{ paddingBottom: 10 }}>
      <div style={{ padding: "14px 16px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <LammaBrand markSize={20} textSize={14} color="var(--inkSoft)" gap={6} />
        <IconBtn icon={Bell} onClick={onOpenNotifications} active={notifCount > 0} />
      </div>
      <div style={{ padding: "10px 16px 12px", display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={() => {}} style={{ border: "none", background: "none", cursor: "pointer", padding: 0 }}><Avatar person={me} size={40} /></button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>مساء الخير</div>
          <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 15 }}>{me.name}</div>
        </div>
      </div>

      <div style={{ padding: "0 16px 18px" }}>
        <button onClick={onSearch} style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, background: "var(--surfaceAlt)", border: "1px solid var(--border)", borderRadius: 12, padding: "11px 14px", color: "var(--muted)", fontSize: 13.5, cursor: "pointer" }}>
          <Search size={16} /> دوّر على غرفة أو شخص...
        </button>
      </div>

      {loading ? (
        <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 12 }}>
          <Skeleton h={150} r={16} /><Skeleton h={90} r={16} /><Skeleton h={90} r={16} />
        </div>
      ) : (
        <>
          {featured && (
            <div style={{ padding: "0 16px", marginBottom: 24 }}>
              <button className="lamma-press" onClick={() => onOpenRoom(featured.id)} style={{ width: "100%", textAlign: "right", border: "1px solid var(--border)", background: "var(--surface)", borderRadius: 18, padding: 16, cursor: "pointer", display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)" }}>الأكثر تفاعلًا الآن</span>
                  {featured.isLive && <LiveDot />}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 64, height: 64, borderRadius: 16, background: "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>{featured.emoji}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "Almarai, sans-serif", fontWeight: 700, fontSize: 16.5, marginBottom: 4 }}>{featured.name}</div>
                    <div style={{ fontSize: 12.5, color: "var(--inkSoft)", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical" }}>{featured.description}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: "var(--muted)", display: "flex", alignItems: "center", gap: 4 }}><Users size={13} /> {featured.members.toLocaleString("ar")} عضو</span>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--primary)" }}>ادخل الغرفة ←</span>
                </div>
              </button>
            </div>
          )}

          <div style={{ marginBottom: 24 }}>
            <SectionTitle icon={Sparkles}>غرف تناسبك</SectionTitle>
            <div className="lamma-scroll" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 16px" }}>
              {forYou.slice(0, 6).map((r) => <RoomCard key={r.id} room={r} onClick={() => onOpenRoom(r.id)} />)}
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <SectionTitle icon={TrendingUp} action="التصنيفات" onAction={() => onCategory(CATEGORIES[0].id)}>الأكثر نشاطًا</SectionTitle>
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, margin: "0 16px", overflow: "hidden" }}>
              {active.map((r, idx) => (
                <div key={r.id} style={idx === active.length - 1 ? { borderBottom: "none" } : {}}>
                  <RoomListRow room={r} onClick={() => onOpenRoom(r.id)} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <SectionTitle icon={Users}>أشخاص متصلون الآن</SectionTitle>
            <div className="lamma-scroll" style={{ display: "flex", gap: 14, overflowX: "auto", padding: "0 16px" }}>
              {activePeople.map((p) => (
                <button key={p.id} onClick={() => onOpenPerson(p.id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, border: "none", background: "none", cursor: "pointer", width: 58 }}>
                  <Avatar person={p} size={52} showOnline />
                  <span style={{ fontSize: 11, color: "var(--inkSoft)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", width: "100%", textAlign: "center" }}>{p.name.split(" ")[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 8 }}>
            <SectionTitle icon={Flame}>غرف جديدة</SectionTitle>
            <div className="lamma-scroll" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 16px" }}>
              {newest.map((r) => <RoomCard key={r.id} room={r} onClick={() => onOpenRoom(r.id)} />)}
            </div>
          </div>
        </>
      )}

      <button className="lamma-press" onClick={onCreateRoom} style={{ position: "fixed", bottom: 92, left: 18, maxWidth: 460, width: 50, height: 50, borderRadius: 999, background: "var(--primary)", color: "var(--primaryText)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(0,0,0,.18)", cursor: "pointer", zIndex: 25 }}>
        <Plus size={24} />
      </button>
    </div>
  );
}

/* ============================== استكشاف ============================== */
export function ExploreScreen({ rooms, onOpenRoom, onSearch, onCategory }) {
  const trending = [...rooms].sort((a, b) => b.members - a.members).slice(0, 5);
  const newRooms = [...rooms].slice(-5).reverse();
  return (
    <div>
      <ScreenHeader title="استكشاف الغرف" right={<IconBtn icon={Search} onClick={onSearch} />} />
      <div style={{ padding: "16px 16px 0" }}>
        <div className="lamma-scroll" style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 20 }}>
          {CATEGORIES.map((c) => <Chip key={c.id} onClick={() => onCategory(c.id)}>{c.emoji} {c.name}</Chip>)}
        </div>
      </div>
      <SectionTitle icon={Flame}>الأكثر تداولًا</SectionTitle>
      <div className="lamma-scroll" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 16px", marginBottom: 24 }}>
        {trending.map((r) => <RoomCard key={r.id} room={r} onClick={() => onOpenRoom(r.id)} />)}
      </div>
      <SectionTitle icon={TrendingUp}>الأكثر شعبية</SectionTitle>
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, margin: "0 16px 24px", overflow: "hidden" }}>
        {trending.map((r, idx) => <div key={r.id} style={idx === trending.length - 1 ? { borderBottom: "none" } : {}}><RoomListRow room={r} onClick={() => onOpenRoom(r.id)} /></div>)}
      </div>
      <SectionTitle icon={Sparkles}>غرف جديدة</SectionTitle>
      <div className="lamma-scroll" style={{ display: "flex", gap: 12, overflowX: "auto", padding: "0 16px 24px" }}>
        {newRooms.map((r) => <RoomCard key={r.id} room={r} onClick={() => onOpenRoom(r.id)} />)}
      </div>
    </div>
  );
}

export function CategoryRoomsScreen({ category, rooms, onBack, onOpenRoom }) {
  return (
    <div>
      <ScreenHeader title={category ? `${category.emoji} ${category.name}` : "كل الغرف"} onBack={onBack} subtitle={`${rooms.length} غرفة`} />
      {rooms.length === 0 ? <EmptyState icon={Compass} title="لا توجد غرف بعد" subtitle="كن أول من ينشئ غرفة في هذا التصنيف" /> : (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          {rooms.map((r) => (
            <div key={r.id} onClick={() => onOpenRoom(r.id)} style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 12, cursor: "pointer" }}>
              <RoomThumb room={r} size={46} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "Tajawal, sans-serif", fontWeight: 700, fontSize: 14 }}>{r.name}</div>
                <div style={{ fontSize: 12, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.description}</div>
              </div>
              {r.isLive && <LiveDot />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MyRoomsScreen({ rooms, onOpenRoom, onCreateRoom, onExplore }) {
  return (
    <div>
      <ScreenHeader title="غرفي" right={<IconBtn icon={Plus} onClick={onCreateRoom} />} />
      {rooms.length === 0 ? <EmptyState icon={Radio} title="ما انضممت لأي غرفة بعد" subtitle="استكشف الغرف المتاحة أو أنشئ غرفتك الخاصة" action="استكشف الغرف" onAction={onExplore} /> : (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          {rooms.map((r) => (
            <div key={r.id} onClick={() => onOpenRoom(r.id)} style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 12, cursor: "pointer" }}>
              <RoomThumb room={r} size={48} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ fontFamily: "Tajawal, sans-serif", fontWeight: 700, fontSize: 14 }}>{r.name}</div>
                  {r.ownerId === "me" && <RoleBadge role="owner" />}
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{r.members.toLocaleString("ar")} عضو {r.isVoice && "· صوتية"}</div>
              </div>
              {r.isLive && <LiveDot />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

