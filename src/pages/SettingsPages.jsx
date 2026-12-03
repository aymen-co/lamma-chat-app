import React, { useState } from "react";
import {
  Bell, User, LogOut, Shield, Trash2, Ban, Check, Moon, Sun, Globe, WifiOff, AlertCircle, ChevronLeft, EyeOff, HelpCircle, FileText, ShieldAlert,
} from "lucide-react";
import { REPORT_REASONS } from "../data/constants.js";
import { personById } from "../data/people.js";
import { Button, TextField, ScreenHeader, EmptyState, PersonRow, Field, Toggle } from "../components/ui.jsx";

/* ============================== الإعدادات ============================== */
export function SettingsRow({ icon: Icon, label, onClick, danger, right }) {
  return (
    <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "13px 14px", border: "none", background: "none", cursor: "pointer", textAlign: "right" }}>
      <div style={{ width: 32, height: 32, borderRadius: 9, background: danger ? "var(--dangerSoft)" : "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={15} color={danger ? "var(--danger)" : "var(--inkSoft)"} /></div>
      <span style={{ flex: 1, fontSize: 14, fontWeight: 500, color: danger ? "var(--danger)" : "var(--ink)" }}>{label}</span>
      {right || <ChevronLeft size={16} color="var(--muted)" />}
    </button>
  );
}
export function SettingsSection({ title, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", padding: "0 16px 6px" }}>{title}</div>
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, margin: "0 16px", overflow: "hidden" }}>{children}</div>
    </div>
  );
}
export function SettingsScreen({ onBack, dark, setDark, offlineDemo, setOfflineDemo, onLogout, onNav, blockedCount, mutedCount }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const go = (title) => onNav("settingsDetail", { title });
  return (
    <div>
      <ScreenHeader title="الإعدادات" onBack={onBack} />
      <div style={{ paddingTop: 14 }}>
        <SettingsSection title="الحساب">
          <SettingsRow icon={User} label="معلومات الحساب" onClick={() => go("معلومات الحساب")} />
          <SettingsRow icon={EyeOff} label="الخصوصية" onClick={() => go("الخصوصية")} />
          <SettingsRow icon={Bell} label="إعدادات الإشعارات" onClick={() => go("إعدادات الإشعارات")} />
          <SettingsRow icon={Shield} label="الأمان" onClick={() => go("الأمان")} />
        </SettingsSection>
        <SettingsSection title="التفضيلات">
          <SettingsRow icon={Globe} label="اللغة" onClick={() => go("اللغة")} right={<span style={{ fontSize: 12, color: "var(--muted)" }}>العربية</span>} />
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 14px" }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center" }}>{dark ? <Moon size={15} color="var(--inkSoft)" /> : <Sun size={15} color="var(--inkSoft)" />}</div>
            <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>المظهر الداكن</span>
            <Toggle value={dark} onChange={setDark} />
          </div>
        </SettingsSection>
        <SettingsSection title="الحظر والكتم">
          <SettingsRow icon={Ban} label="المستخدمون المحظورون" onClick={() => onNav("blockedUsers")} right={<span style={{ fontSize: 12, color: "var(--muted)" }}>{blockedCount}</span>} />
          <SettingsRow icon={ShieldAlert} label="المستخدمون المكتومون" onClick={() => go("المستخدمون المكتومون")} right={<span style={{ fontSize: 12, color: "var(--muted)" }}>{mutedCount}</span>} />
        </SettingsSection>
        <SettingsSection title="عرض توضيحي">
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 14px" }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: "var(--surfaceAlt)", display: "flex", alignItems: "center", justifyContent: "center" }}><WifiOff size={15} color="var(--inkSoft)" /></div>
            <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>تجربة وضع عدم الاتصال</span>
            <Toggle value={offlineDemo} onChange={setOfflineDemo} />
          </div>
        </SettingsSection>
        <SettingsSection title="الدعم">
          <SettingsRow icon={HelpCircle} label="المساعدة والدعم" onClick={() => go("المساعدة والدعم")} />
          <SettingsRow icon={FileText} label="الشروط والأحكام" onClick={() => go("الشروط والأحكام")} />
          <SettingsRow icon={FileText} label="سياسة الخصوصية" onClick={() => go("سياسة الخصوصية")} />
          <SettingsRow icon={AlertCircle} label="عن التطبيق" onClick={() => go("عن التطبيق")} />
        </SettingsSection>
        <SettingsSection title="حسابك">
          <SettingsRow icon={LogOut} label="تسجيل الخروج" onClick={onLogout} danger />
          {!confirmDelete ? <SettingsRow icon={Trash2} label="حذف الحساب" onClick={() => setConfirmDelete(true)} danger /> : (
            <div style={{ padding: 14 }}>
              <div style={{ fontSize: 12, color: "var(--danger)", marginBottom: 10, lineHeight: 1.7 }}>حذف حسابك نهائي ولا يمكن التراجع عنه. هل أنت متأكد؟</div>
              <div style={{ display: "flex", gap: 8 }}><Button size="sm" variant="danger" onClick={onLogout}>تأكيد حذف الحساب</Button><Button size="sm" variant="secondary" onClick={() => setConfirmDelete(false)}>تراجع</Button></div>
            </div>
          )}
        </SettingsSection>
      </div>
    </div>
  );
}

export function BlockedUsersScreen({ blocked, onBack, onUnblock }) {
  return (
    <div>
      <ScreenHeader title="المستخدمون المحظورون" onBack={onBack} />
      {blocked.length === 0 ? <EmptyState icon={Ban} title="لا يوجد مستخدمون محظورون" /> : blocked.map((id) => <PersonRow key={id} person={personById(id)} right={<Button size="sm" variant="secondary" onClick={() => onUnblock(id)}>إلغاء الحظر</Button>} />)}
    </div>
  );
}

export function PlaceholderScreen({ title, onBack }) {
  return (
    <div>
      <ScreenHeader title={title} onBack={onBack} />
      <EmptyState icon={FileText} title={title} subtitle="هذا القسم قيد الإعداد في هذه النسخة التجريبية من التطبيق" />
    </div>
  );
}

export function ReportScreen({ onBack, onSubmit }) {
  const [reason, setReason] = useState(null);
  const [details, setDetails] = useState("");
  return (
    <div>
      <ScreenHeader title="الإبلاغ" onBack={onBack} />
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        <Field label="ما سبب الإبلاغ؟">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {REPORT_REASONS.map((r) => (
              <button key={r} onClick={() => setReason(r)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderRadius: 12, border: reason === r ? "1.5px solid var(--primary)" : "1px solid var(--border)", background: reason === r ? "var(--primarySoft)" : "var(--surface)", cursor: "pointer", fontSize: 13.5, color: reason === r ? "var(--primary)" : "var(--ink)", fontFamily: "Tajawal, sans-serif", fontWeight: 500 }}>
                {r} {reason === r && <Check size={15} />}
              </button>
            ))}
          </div>
        </Field>
        <Field label="تفاصيل إضافية (اختياري)"><TextField value={details} onChange={setDetails} placeholder="اكتب المزيد إن أحببت..." /></Field>
        <Button full disabled={!reason} onClick={() => onSubmit({ reason, details })}>إرسال البلاغ</Button>
      </div>
    </div>
  );
            }

