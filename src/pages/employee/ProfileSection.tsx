import { useState, useRef } from "react";
import '../../styles/Employee/ProfileSection.css';

interface Skill { id: number; name: string; level: number; color: string }
interface WorkHistory { id: number; role: string; department: string; from: string; to: string; note: string }
interface SocialLink { platform: string; url: string; icon: string }

const INITIAL_PROFILE = {
  name: "Sarah Johnson",
  jobTitle: "Senior UI/UX Designer",
  department: "Product & Design",
  email: "sarah.johnson@company.com",
  phone: "+1 (555) 012-3456",
  location: "New York, USA",
  bio: "Passionate about crafting intuitive digital experiences. 6+ years designing for SaaS products with a focus on accessibility and performance.",
  avatar: "",
  employeeId: "EMP-2047",
  joinDate: "March 12, 2019",
  manager: "James Carter",
  social: [
    { platform: "LinkedIn", url: "linkedin.com/in/sjohnson", icon: "🔗" },
    { platform: "GitHub",   url: "github.com/sarahj",       icon: "💻" },
    { platform: "Dribbble", url: "dribbble.com/sarahj",     icon: "🏀" },
  ] as SocialLink[],
};

const INITIAL_SKILLS: Skill[] = [
  { id: 1, name: "Figma",         level: 95, color: "#a78bfa" },
  { id: 2, name: "React",         level: 78, color: "#60a5fa" },
  { id: 3, name: "TypeScript",    level: 70, color: "#34d399" },
  { id: 4, name: "User Research", level: 88, color: "#f472b6" },
  { id: 5, name: "Prototyping",   level: 92, color: "#fb923c" },
];

const WORK_HISTORY: WorkHistory[] = [
  { id: 1, role: "Senior UI/UX Designer", department: "Product & Design", from: "Mar 2021", to: "Present",   note: "Lead designer on 4 flagship products." },
  { id: 2, role: "UI/UX Designer",        department: "Product & Design", from: "Mar 2019", to: "Mar 2021",  note: "Redesigned core onboarding flow." },
  { id: 3, role: "Junior Designer",       department: "Marketing",        from: "Jan 2018", to: "Mar 2019",  note: "Brand assets and landing pages." },
];

function AvatarUpload({ avatar, name, onUpload }: { avatar: string; name: string; onUpload: (url: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const [hovered, setHovered] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => onUpload(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ position: "relative", width: 110, height: 110 }}>
      <div
        onClick={() => ref.current?.click()}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          width: 110, height: 110, borderRadius: "50%",
          background: avatar ? "transparent" : "linear-gradient(135deg, #7c3aed, #a855f7)",
          border: "3px solid rgba(167,139,250,0.5)",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", overflow: "hidden", position: "relative",
          boxShadow: hovered 
            ? "0 0 30px rgba(139,92,246,0.4), 0 8px 32px rgba(168,85,247,0.3)"
            : "0 0 0 4px rgba(139,92,246,0.2), 0 8px 24px rgba(124,58,237,0.2)",
          transition: "all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
          transform: hovered ? "scale(1.05)" : "scale(1)",
        }}
        title="Click to change photo"
      >
        {avatar
          ? <img src={avatar} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          : <span style={{ fontSize: 36, fontWeight: 700, color: "#fff", letterSpacing: -1 }}>{initials}</span>
        }
        <div style={{
          position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)",
          display: "flex", alignItems: "center", justifyContent: "center",
          opacity: hovered ? 1 : 0, transition: "opacity .3s", borderRadius: "50%",
          backdropFilter: "blur(2px)",
        }}>
          <span style={{ fontSize: 24 }}>📷</span>
        </div>
      </div>
      <div style={{
        position: "absolute", bottom: -2, right: -2,
        width: 28, height: 28, borderRadius: "50%",
        background: "linear-gradient(135deg, #7c3aed, #a855f7)",
        border: "3px solid #13112a",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 12, cursor: "pointer",
        boxShadow: "0 4px 16px rgba(168,85,247,0.4)",
        transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
        transform: hovered ? "scale(1.1) rotate(8deg)" : "scale(1)",
      }}
        onClick={() => ref.current?.click()}
      >✏️</div>
      <input ref={ref} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFile} />
    </div>
  );
}

function SkillBar({ skill, onDelete }: { skill: Skill; onDelete: (id: number) => void }) {
  const [hover, setHover] = useState(false);
  return (
    <div 
      style={{ 
        marginBottom: 16, 
        padding: "12px 14px", 
        borderRadius: 12,
        background: hover ? "rgba(167,139,250,0.08)" : "transparent",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        transform: hover ? "translateX(4px)" : "translateX(0)",
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7 }}>
        <span style={{ fontSize: 13, color: "#e2e0f0", fontWeight: 500 }}>{skill.name}</span>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 12, color: skill.color, fontWeight: 600 }}>{skill.level}%</span>
          <button onClick={() => onDelete(skill.id)}
            style={{ 
              background: "none", border: "none", color: "#6b6a80", cursor: "pointer", 
              fontSize: 13, padding: 0, lineHeight: 1, transition: "all 0.2s",
              transform: hover ? "scale(1.2) rotate(8deg)" : "scale(1)",
            }}
            title="Remove skill"
          >✕</button>
        </div>
      </div>
      <div style={{ 
        height: 7, borderRadius: 99, background: "rgba(255,255,255,0.08)", 
        overflow: "hidden", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.2)"
      }}>
        <div style={{
          height: "100%", borderRadius: 99, width: `${skill.level}%`,
          background: `linear-gradient(90deg, ${skill.color}99, ${skill.color})`,
          transition: "width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
          boxShadow: `0 0 12px ${skill.color}66`,
        }} />
      </div>
    </div>
  );
}

function BadgePill({ label, color = "#7c3aed" }: { label: string; color?: string }) {
  return (
    <span style={{
      display: "inline-block", padding: "4px 12px", borderRadius: 20,
      fontSize: 11, fontWeight: 600, letterSpacing: .5,
      background: `${color}1a`, color, border: `1.5px solid ${color}66`,
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      animation: "badgePulse 2s ease-in-out infinite",
    }}>{label}</span>
  );
}

function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: "linear-gradient(135deg, rgba(124,58,237,0.08) 0%, rgba(168,85,247,0.04) 100%)",
      border: "1px solid rgba(167,139,250,0.2)",
      borderRadius: 18, padding: "28px 26px", marginBottom: 20,
      backdropFilter: "blur(10px)",
      transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
      animation: "sectionFadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
    }}>
      <h3 style={{ 
        margin: "0 0 20px", fontSize: 13, fontWeight: 600, color: "#a78bfa", 
        display: "flex", alignItems: "center", gap: 10, letterSpacing: .4,
        textTransform: "uppercase",
      }}>
        <span style={{ fontSize: 18 }}>{icon}</span>{title}
      </h3>
      {children}
    </div>
  );
}

function InputField({ label, value, onChange, type = "text", disabled = false }:
  { label: string; value: string; onChange?: (v: string) => void; type?: string; disabled?: boolean }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 11, color: "#a78bfa", marginBottom: 6, fontWeight: 600, letterSpacing: .6, textTransform: "uppercase" }}>{label}</label>
      <input
        type={type}
        value={value}
        disabled={disabled}
        onChange={e => onChange?.(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: "100%", padding: "11px 14px", borderRadius: 12, fontSize: 13,
          background: disabled ? "rgba(255,255,255,0.02)" : focused ? "rgba(167,139,250,0.1)" : "rgba(255,255,255,0.05)",
          border: "1.5px solid " + (focused ? "rgba(167,139,250,0.6)" : "rgba(167,139,250,0.2)"),
          color: disabled ? "#55546e" : "#e2e0f0",
          outline: "none", boxSizing: "border-box",
          cursor: disabled ? "not-allowed" : "text",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          boxShadow: focused ? "0 0 16px rgba(167,139,250,0.15)" : "none",
        }}
      />
    </div>
  );
}

function PasswordModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSave = () => {
    if (!form.current || !form.next || !form.confirm) { setError("All fields are required."); return; }
    if (form.next.length < 8) { setError("New password must be at least 8 characters."); return; }
    if (form.next !== form.confirm) { setError("Passwords do not match."); return; }
    setError(""); setSuccess(true);
    setTimeout(onClose, 1500);
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
      animation: "modalBackdropFade 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      backdropFilter: "blur(4px)",
    }} onClick={onClose}>
      <div style={{
        background: "linear-gradient(135deg, rgba(26,23,40,0.95) 0%, rgba(39,34,59,0.90) 100%)",
        border: "1.5px solid rgba(167,139,250,0.3)",
        borderRadius: 20, padding: 32, width: "min(420px, 90vw)", 
        boxShadow: "0 24px 80px rgba(0,0,0,0.6), 0 0 40px rgba(168,85,247,0.2)",
        animation: "modalSlideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
        backdropFilter: "blur(10px)",
      }} onClick={e => e.stopPropagation()}>
        <h3 style={{ margin: "0 0 24px", fontSize: 16, color: "#f0eeff", fontWeight: 600 }}>🔒 Change Password</h3>
        <InputField label="Current password" value={form.current} onChange={v => setForm(p => ({ ...p, current: v }))} type="password" />
        <InputField label="New password" value={form.next} onChange={v => setForm(p => ({ ...p, next: v }))} type="password" />
        <InputField label="Confirm new password" value={form.confirm} onChange={v => setForm(p => ({ ...p, confirm: v }))} type="password" />
        {error && <p style={{ color: "#f87171", fontSize: 12, margin: "0 0 14px", animation: "errorSlide 0.3s cubic-bezier(0.4, 0, 0.2, 1)" }}>⚠️ {error}</p>}
        {success && <p style={{ color: "#4ade80", fontSize: 12, margin: "0 0 14px", animation: "successSlide 0.3s cubic-bezier(0.4, 0, 0.2, 1)" }}>✓ Password changed successfully!</p>}
        <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
          <button onClick={onClose} style={{ 
            flex: 1, padding: "11px 0", borderRadius: 12, border: "1.5px solid rgba(167,139,250,0.3)", 
            background: "rgba(255,255,255,0.03)", color: "#a78bfa", cursor: "pointer", fontSize: 13,
            fontWeight: 500, transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = "rgba(167,139,250,0.1)";
            e.currentTarget.style.borderColor = "rgba(167,139,250,0.5)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = "rgba(255,255,255,0.03)";
            e.currentTarget.style.borderColor = "rgba(167,139,250,0.3)";
          }}>Cancel</button>
          <button onClick={handleSave} style={{ 
            flex: 1, padding: "11px 0", borderRadius: 12, border: "none", 
            background: "linear-gradient(135deg, #7c3aed, #a855f7)", color: "#fff", 
            cursor: "pointer", fontSize: 13, fontWeight: 600,
            transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
            boxShadow: "0 4px 16px rgba(168,85,247,0.3)",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 8px 24px rgba(168,85,247,0.4)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 16px rgba(168,85,247,0.3)";
          }}>Save</button>
        </div>
      </div>
    </div>
  );
}

export default function ProfileSection() {
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [skills, setSkills] = useState<Skill[]>(INITIAL_SKILLS);
  const [workHistory] = useState<WorkHistory[]>(WORK_HISTORY);
  const [editing, setEditing] = useState(false);
  const [showPwModal, setShowPwModal] = useState(false);
  const [saved, setSaved] = useState(false);
  const [newSkill, setNewSkill] = useState({ name: "", level: 80 });
  const [activeTab, setActiveTab] = useState<"overview" | "skills" | "history" | "security">("overview");

  const set = (key: keyof typeof INITIAL_PROFILE) => (val: string) =>
    setProfile(p => ({ ...p, [key]: val }));

  const handleSave = () => {
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 2500);
  };

  const addSkill = () => {
    if (!newSkill.name.trim()) return;
    const colors = ["#a78bfa", "#60a5fa", "#34d399", "#f472b6", "#fb923c", "#fbbf24"];
    setSkills(s => [...s, { id: Date.now(), name: newSkill.name.trim(), level: newSkill.level, color: colors[s.length % colors.length] }]);
    setNewSkill({ name: "", level: 80 });
  };

  const tabs: { key: typeof activeTab; label: string; icon: string }[] = [
    { key: "overview", label: "Overview",  icon: "👤" },
    { key: "skills",   label: "Skills",    icon: "⚡" },
    { key: "history",  label: "History",   icon: "📋" },
    { key: "security", label: "Security",  icon: "🔒" },
  ];

  const s = {
    root: {
      minHeight: "100vh",
      background: "linear-gradient(135deg, #13112a 0%, #1a1728 50%, #0f0d1f 100%)",
      color: "#e2e0f0",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      padding: "40px 28px",
    } as React.CSSProperties,
    header: {
      display: "flex", alignItems: "flex-end", gap: 28,
      background: "linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(168,85,247,0.1) 100%)",
      border: "1.5px solid rgba(167,139,250,0.25)",
      borderRadius: 22, padding: "32px 32px 28px", marginBottom: 28,
      position: "relative" as const, overflow: "hidden",
      boxShadow: "0 8px 32px rgba(124,58,237,0.15), 0 0 40px rgba(168,85,247,0.1)",
      backdropFilter: "blur(10px)",
      animation: "headerSlideDown 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
    },
    headerGlow: {
      position: "absolute" as const, top: -80, right: -80,
      width: 260, height: 260, borderRadius: "50%",
      background: "radial-gradient(circle, rgba(168,85,247,0.25), transparent 70%)",
      pointerEvents: "none" as const,
      filter: "blur(40px)",
    },
    tabs: {
      display: "flex", gap: 6, marginBottom: 24,
      background: "rgba(167,139,250,0.08)",
      border: "1.5px solid rgba(167,139,250,0.15)",
      borderRadius: 16, padding: 6,
      animation: "tabsSlideIn 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.1s both",
    },
    tabBtn: (active: boolean) => ({
      flex: 1, padding: "10px 0", borderRadius: 12, border: "none",
      background: active ? "linear-gradient(135deg, rgba(124,58,237,0.6), rgba(168,85,247,0.4))" : "transparent",
      color: active ? "#fff" : "#a78bfa",
      cursor: "pointer", fontSize: 13, fontWeight: active ? 600 : 500,
      display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
      transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
      boxShadow: active ? "0 4px 16px rgba(168,85,247,0.25)" : "none",
      transform: active ? "translateY(-1px)" : "translateY(0)",
    }) as React.CSSProperties,
    btn: (variant: "primary" | "ghost" | "danger") => ({
      padding: "10px 20px", borderRadius: 12, border: variant === "ghost" ? "1.5px solid rgba(167,139,250,0.3)" : "none",
      background: variant === "primary" ? "linear-gradient(135deg, #7c3aed, #a855f7)"
        : variant === "danger" ? "rgba(248,113,113,0.15)"
        : "rgba(255,255,255,0.05)",
      color: variant === "danger" ? "#f87171" : "#e2e0f0",
      cursor: "pointer", fontSize: 13, fontWeight: 600,
      transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
      boxShadow: variant === "primary" ? "0 4px 16px rgba(168,85,247,0.3)" : "none",
    }) as React.CSSProperties,
    grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 } as React.CSSProperties,
  };

  return (
    <div style={s.root} className="profile-root">
      {showPwModal && <PasswordModal onClose={() => setShowPwModal(false)} />}

      <div style={s.header} className="profile-header">
        <div style={s.headerGlow} />
        <AvatarUpload avatar={profile.avatar} name={profile.name} onUpload={set("avatar")} />
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 4 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: "#f0eeff" }}>{profile.name}</h1>
            <BadgePill label="Active" color="#34d399" />
          </div>
          <p style={{ margin: "6px 0 0", fontSize: 14, color: "#a78bfa", fontWeight: 500 }}>{profile.jobTitle}</p>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "#9997b4" }}>{profile.department} · {profile.employeeId} · Joined {profile.joinDate}</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
          {editing
            ? <>
                <button style={{...s.btn("ghost"), transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)"}} 
                  onClick={() => setEditing(false)}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = "rgba(167,139,250,0.5)";
                    e.currentTarget.style.background = "rgba(167,139,250,0.1)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = "rgba(167,139,250,0.3)";
                    e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                  }}>Cancel</button>
                <button style={s.btn("primary")} 
                  onClick={handleSave}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow = "0 8px 28px rgba(168,85,247,0.4)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 4px 16px rgba(168,85,247,0.3)";
                  }}>Save Changes</button>
              </>
            : <button style={s.btn("primary")} 
              onClick={() => setEditing(true)}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 8px 28px rgba(168,85,247,0.4)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 4px 16px rgba(168,85,247,0.3)";
              }}>✏️ Edit Profile</button>
          }
        </div>
      </div>

      {saved && (
        <div style={{ 
          padding: "14px 18px", borderRadius: 14, 
          background: "linear-gradient(135deg, rgba(52,211,153,0.15), rgba(34,197,94,0.08))",
          border: "1.5px solid rgba(52,211,153,0.4)", color: "#4ade80", fontSize: 13, 
          marginBottom: 20, animation: "successSlide 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <span>✓</span> Profile saved successfully!
        </div>
      )}

      <div style={s.tabs}>
        {tabs.map((t, i) => (
          <button key={t.key} style={{...s.tabBtn(activeTab === t.key), animationDelay: `${i * 0.08}s`}} 
            onClick={() => setActiveTab(t.key)}
            onMouseEnter={e => {
              if (activeTab !== t.key) {
                e.currentTarget.style.background = "rgba(167,139,250,0.1)";
              }
            }}
            onMouseLeave={e => {
              if (activeTab !== t.key) {
                e.currentTarget.style.background = "transparent";
              }
            }}>
            <span>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <>
          <Section title="PERSONAL INFORMATION" icon="📝">
            <div style={s.grid2}>
              <div>
                <InputField label="Full Name"   value={profile.name}       onChange={set("name")}       disabled={!editing} />
                <InputField label="Email"       value={profile.email}      onChange={set("email")}      disabled={!editing} type="email" />
                <InputField label="Phone"       value={profile.phone}      onChange={set("phone")}      disabled={!editing} />
              </div>
              <div>
                <InputField label="Job Title"   value={profile.jobTitle}   onChange={set("jobTitle")}   disabled={!editing} />
                <InputField label="Department"  value={profile.department} onChange={set("department")} disabled={!editing} />
                <InputField label="Location"    value={profile.location}   onChange={set("location")}   disabled={!editing} />
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 11, color: "#a78bfa", marginBottom: 6, fontWeight: 600, letterSpacing: .6, textTransform: "uppercase" }}>Bio</label>
              <textarea
                value={profile.bio}
                disabled={!editing}
                onChange={e => set("bio")(e.target.value)}
                rows={3}
                style={{
                  width: "100%", padding: "11px 14px", borderRadius: 12, fontSize: 13,
                  background: editing ? "rgba(167,139,250,0.1)" : "rgba(255,255,255,0.02)",
                  border: "1.5px solid rgba(167,139,250,0.2)", 
                  color: editing ? "#e2e0f0" : "#55546e",
                  resize: "vertical", outline: "none", boxSizing: "border-box",
                  cursor: editing ? "text" : "not-allowed", fontFamily: "inherit", lineHeight: 1.6,
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                }}
              />
            </div>
          </Section>

          <Section title="EMPLOYMENT DETAILS" icon="🏢">
            <div style={s.grid2}>
              <div>
                <InputField label="Employee ID" value={profile.employeeId} disabled />
                <InputField label="Join Date"   value={profile.joinDate}   disabled />
              </div>
              <div>
                <InputField label="Reporting Manager" value={profile.manager} onChange={set("manager")} disabled={!editing} />
              </div>
            </div>
          </Section>

          <Section title="SOCIAL LINKS" icon="🌐">
            {profile.social.map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: i < profile.social.length - 1 ? 12 : 0 }}>
                <span style={{ fontSize: 18, width: 28, textAlign: "center" }}>{s.icon}</span>
                <span style={{ fontSize: 12, color: "#a78bfa", width: 80, fontWeight: 500 }}>{s.platform}</span>
                <input
                  value={s.url}
                  disabled={!editing}
                  onChange={e => {
                    const updated = [...profile.social];
                    updated[i] = { ...updated[i], url: e.target.value };
                    setProfile(p => ({ ...p, social: updated }));
                  }}
                  style={{
                    flex: 1, padding: "9px 12px", borderRadius: 10, fontSize: 12,
                    background: editing ? "rgba(167,139,250,0.1)" : "rgba(255,255,255,0.02)",
                    border: "1.5px solid rgba(167,139,250,0.2)", 
                    color: editing ? "#a78bfa" : "#55546e",
                    outline: "none", cursor: editing ? "text" : "not-allowed",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                />
              </div>
            ))}
          </Section>
        </>
      )}

      {activeTab === "skills" && (
        <Section title="SKILLS & PROFICIENCY" icon="⚡">
          {skills.map(sk => <SkillBar key={sk.id} skill={sk} onDelete={id => setSkills(s => s.filter(x => x.id !== id))} />)}
          <div style={{ 
            marginTop: 20, padding: "18px 16px", borderRadius: 14, 
            background: "rgba(124,58,237,0.1)", border: "1.5px dashed rgba(167,139,250,0.4)",
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}>
            <p style={{ margin: "0 0 12px", fontSize: 12, color: "#a78bfa", fontWeight: 600 }}>+ Add New Skill</p>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
              <div style={{ flex: 1 }}>
                <InputField label="Skill name" value={newSkill.name} onChange={v => setNewSkill(s => ({ ...s, name: v }))} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontSize: 11, color: "#a78bfa", marginBottom: 6, fontWeight: 600, letterSpacing: .6, textTransform: "uppercase" }}>Level: {newSkill.level}%</label>
                <input type="range" min={10} max={100} value={newSkill.level} onChange={e => setNewSkill(s => ({ ...s, level: +e.target.value }))}
                  style={{ width: "100%", accentColor: "#a78bfa", marginBottom: 14, cursor: "pointer" }} />
              </div>
              <button style={{...s.btn("primary"), marginBottom: 14}} 
                onClick={addSkill}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 8px 28px rgba(168,85,247,0.4)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 16px rgba(168,85,247,0.3)";
                }}>Add</button>
            </div>
          </div>
        </Section>
      )}

      {activeTab === "history" && (
        <Section title="WORK HISTORY" icon="📋">
          <div style={{ position: "relative", paddingLeft: 32 }}>
            <div style={{ position: "absolute", left: 10, top: 0, bottom: 0, width: 2.5, background: "linear-gradient(180deg, rgba(167,139,250,0.6), rgba(124,58,237,0.2))", borderRadius: 99 }} />
            {workHistory.map((h, i) => (
              <div key={h.id} style={{ position: "relative", marginBottom: i < workHistory.length - 1 ? 28 : 0 }}>
                <div style={{
                  position: "absolute", left: -26, top: 5, width: 14, height: 14, borderRadius: "50%",
                  background: i === 0 ? "linear-gradient(135deg, #a78bfa, #c4b5fd)" : "#3d3656",
                  border: "3px solid " + (i === 0 ? "#7c3aed" : "#2a2440"),
                  boxShadow: i === 0 ? "0 0 12px rgba(167,139,250,0.8), inset 0 0 8px rgba(255,255,255,0.2)" : "none",
                  transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
                }} />
                <div style={{ 
                  background: "rgba(167,139,250,0.08)", 
                  border: "1.5px solid rgba(167,139,250,0.15)", 
                  borderRadius: 14, padding: "16px 18px",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  transform: "translateY(0)",
                  animation: "cardFadeIn 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                  animationDelay: `${i * 0.1}s`,
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.borderColor = "rgba(167,139,250,0.3)";
                  e.currentTarget.style.background = "rgba(167,139,250,0.12)";
                  e.currentTarget.style.boxShadow = "0 8px 24px rgba(168,85,247,0.2)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = "rgba(167,139,250,0.15)";
                  e.currentTarget.style.background = "rgba(167,139,250,0.08)";
                  e.currentTarget.style.boxShadow = "none";
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: "#f0eeff" }}>{h.role}</p>
                      <p style={{ margin: "3px 0 0", fontSize: 12, color: "#a78bfa" }}>{h.department}</p>
                    </div>
                    <BadgePill label={`${h.from} → ${h.to}`} color={i === 0 ? "#a78bfa" : "#7b7a96"} />
                  </div>
                  <p style={{ margin: "10px 0 0", fontSize: 12, color: "#b8b6d0", lineHeight: 1.6 }}>{h.note}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {activeTab === "security" && (
        <>
          <Section title="PASSWORD & AUTHENTICATION" icon="🔒">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0", borderBottom: "1px solid rgba(167,139,250,0.1)" }}>
              <div>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: "#f0eeff" }}>Password</p>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: "#a78bfa" }}>Last changed 30 days ago</p>
              </div>
              <button style={s.btn("primary")} 
                onClick={() => setShowPwModal(true)}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 8px 28px rgba(168,85,247,0.4)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 16px rgba(168,85,247,0.3)";
                }}>Change Password</button>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0" }}>
              <div>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: "#f0eeff" }}>Two-Factor Authentication</p>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: "#a78bfa" }}>Add an extra layer of security to your account</p>
              </div>
              <BadgePill label="Not enabled" color="#f87171" />
            </div>
          </Section>

          <Section title="ACTIVE SESSIONS" icon="🖥️">
            {[
              { device: "MacBook Pro", location: "New York, USA", time: "Active now",    icon: "💻" },
              { device: "iPhone 15",   location: "New York, USA", time: "2 hours ago",   icon: "📱" },
            ].map((sess, i) => (
              <div key={i} style={{ 
                display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", 
                borderBottom: i === 0 ? "1px solid rgba(167,139,250,0.1)" : "none",
                animation: "cardFadeIn 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                animationDelay: `${i * 0.1}s`,
              }}>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <span style={{ fontSize: 24 }}>{sess.icon}</span>
                  <div>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: "#f0eeff" }}>{sess.device}</p>
                    <p style={{ margin: "3px 0 0", fontSize: 12, color: "#a78bfa" }}>{sess.location} · {sess.time}</p>
                  </div>
                </div>
                {i !== 0 && <button style={s.btn("danger")}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = "rgba(248,113,113,0.25)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = "rgba(248,113,113,0.15)";
                  }}>Revoke</button>}
                {i === 0 && <BadgePill label="Current" color="#34d399" />}
              </div>
            ))}
          </Section>
        </>
      )}
    </div>
  );
}