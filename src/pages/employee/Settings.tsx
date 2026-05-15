import { useState, useEffect, useRef } from "react";
import "../../styles/Employee/Settings.css";

// ─── Types ───────────────────────────────────────────────────────────────────
type Theme = "light" | "dark" | "system";
type Language = "en" | "ur" | "fr" | "de" | "es" | "ar" | "zh";
type Section = "account" | "notifications" | "appearance" | "security";

interface NotificationSettings {
  emailAlerts: boolean;
  pushNotifications: boolean;
  productUpdates: boolean;
  securityAlerts: boolean;
  weeklyDigest: boolean;
  marketingEmails: boolean;
}

interface AccountInfo {
  fullName: string;
  email: string;
  username: string;
  bio: string;
  avatarColor: string;
}

interface SecurityState {
  twoFactorEnabled: boolean;
  sessionTimeout: string;
  loginAlerts: boolean;
  activeSessions: { device: string; location: string; lastSeen: string; current: boolean }[];
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function Toggle({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      id={id}
      className={`toggle ${checked ? "toggle--on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span className="toggle__thumb" />
    </button>
  );
}

function SectionTab({ id, label, icon, active, onClick }: {
  id: Section; label: string; icon: string; active: boolean; onClick: () => void;
}) {
  return (
    <button className={`nav-tab ${active ? "nav-tab--active" : ""}`} onClick={onClick}>
      <span className="nav-tab__icon">{icon}</span>
      <span className="nav-tab__label">{label}</span>
      {active && <span className="nav-tab__indicator" />}
    </button>
  );
}

function SettingRow({ label, description, children }: {
  label: string; description?: string; children: React.ReactNode;
}) {
  return (
    <div className="setting-row">
      <div className="setting-row__text">
        <span className="setting-row__label">{label}</span>
        {description && <span className="setting-row__desc">{description}</span>}
      </div>
      <div className="setting-row__control">{children}</div>
    </div>
  );
}

function SaveBanner({ visible, onSave, onDiscard }: { visible: boolean; onSave: () => void; onDiscard: () => void }) {
  return (
    <div className={`save-banner ${visible ? "save-banner--visible" : ""}`}>
      <span className="save-banner__text">You have unsaved changes</span>
      <div className="save-banner__actions">
        <button className="btn btn--ghost" onClick={onDiscard}>Discard</button>
        <button className="btn btn--primary" onClick={onSave}>Save changes</button>
      </div>
    </div>
  );
}

// ─── Section: Account ────────────────────────────────────────────────────────
function AccountSection({ dirty, setDirty }: { dirty: boolean; setDirty: (v: boolean) => void }) {
  const [info, setInfo] = useState<AccountInfo>({
    fullName: "Ayesha Khan",
    email: "ayesha@example.com",
    username: "ayesha_k",
    bio: "Product designer & developer based in Rawalpindi.",
    avatarColor: "#6c63ff",
  });
  const colors = ["#6c63ff", "#ff6584", "#43b89c", "#f7a440", "#4a90d9", "#e05c5c"];

  const update = (field: keyof AccountInfo, val: string) => {
    setInfo(p => ({ ...p, [field]: val }));
    setDirty(true);
  };

  return (
    <div className="section-content">
      <h2 className="section-title">Account Preferences</h2>
      <p className="section-subtitle">Manage your personal information and profile details.</p>

      {/* Avatar */}
      <div className="card">
        <h3 className="card__heading">Profile Picture</h3>
        <div className="avatar-row">
          <div className="avatar" style={{ background: info.avatarColor }}>
            {info.fullName.split(" ").map(n => n[0]).join("").slice(0, 2)}
          </div>
          <div className="avatar-meta">
            <p className="avatar-meta__name">{info.fullName}</p>
            <p className="avatar-meta__user">@{info.username}</p>
          </div>
          <div className="avatar-colors">
            {colors.map(c => (
              <button
                key={c}
                className={`color-dot ${info.avatarColor === c ? "color-dot--active" : ""}`}
                style={{ background: c }}
                onClick={() => update("avatarColor", c)}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Personal info */}
      <div className="card">
        <h3 className="card__heading">Personal Information</h3>
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={info.fullName} onChange={e => update("fullName", e.target.value)} />
          </div>
          <div className="form-field">
            <label className="form-label">Username</label>
            <div className="input-prefix-wrap">
              <span className="input-prefix">@</span>
              <input className="form-input form-input--prefixed" value={info.username} onChange={e => update("username", e.target.value)} />
            </div>
          </div>
          <div className="form-field form-field--full">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" value={info.email} onChange={e => update("email", e.target.value)} />
          </div>
          <div className="form-field form-field--full">
            <label className="form-label">Bio</label>
            <textarea className="form-textarea" rows={3} value={info.bio} onChange={e => update("bio", e.target.value)} />
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div className="card card--danger">
        <h3 className="card__heading card__heading--danger">Danger Zone</h3>
        <div className="danger-row">
          <div>
            <p className="danger-label">Delete Account</p>
            <p className="danger-desc">Permanently remove your account and all associated data.</p>
          </div>
          <button className="btn btn--danger">Delete account</button>
        </div>
      </div>
    </div>
  );
}

// ─── Section: Notifications ──────────────────────────────────────────────────
function NotificationsSection({ dirty, setDirty }: { dirty: boolean; setDirty: (v: boolean) => void }) {
  const [notifs, setNotifs] = useState<NotificationSettings>({
    emailAlerts: true,
    pushNotifications: true,
    productUpdates: false,
    securityAlerts: true,
    weeklyDigest: false,
    marketingEmails: false,
  });

  const toggle = (key: keyof NotificationSettings) => {
    setNotifs(p => ({ ...p, [key]: !p[key] }));
    setDirty(true);
  };

  const rows: { key: keyof NotificationSettings; label: string; desc: string }[] = [
    { key: "emailAlerts", label: "Email Alerts", desc: "Receive important alerts via email" },
    { key: "pushNotifications", label: "Push Notifications", desc: "Browser push notifications for real-time updates" },
    { key: "productUpdates", label: "Product Updates", desc: "Get notified about new features and improvements" },
    { key: "securityAlerts", label: "Security Alerts", desc: "Critical alerts about your account security" },
    { key: "weeklyDigest", label: "Weekly Digest", desc: "A summary of your activity every Monday" },
    { key: "marketingEmails", label: "Marketing Emails", desc: "Promotions, tips, and newsletters" },
  ];

  return (
    <div className="section-content">
      <h2 className="section-title">Notification Settings</h2>
      <p className="section-subtitle">Control how and when you hear from us.</p>

      <div className="card">
        <h3 className="card__heading">Email & Push</h3>
        {rows.slice(0, 2).map(r => (
          <SettingRow key={r.key} label={r.label} description={r.desc}>
            <Toggle id={r.key} checked={notifs[r.key]} onChange={() => toggle(r.key)} />
          </SettingRow>
        ))}
      </div>

      <div className="card">
        <h3 className="card__heading">Content Preferences</h3>
        {rows.slice(2).map(r => (
          <SettingRow key={r.key} label={r.label} description={r.desc}>
            <Toggle id={r.key} checked={notifs[r.key]} onChange={() => toggle(r.key)} />
          </SettingRow>
        ))}
      </div>

      <div className="card card--info">
        <span className="info-icon">ℹ</span>
        <p className="info-text">Security alerts cannot be fully disabled — they protect your account and are always delivered for critical events.</p>
      </div>
    </div>
  );
}

// ─── Section: Appearance ─────────────────────────────────────────────────────
function AppearanceSection({ theme, setTheme, language, setLanguage, setDirty }: {
  theme: Theme; setTheme: (t: Theme) => void;
  language: Language; setLanguage: (l: Language) => void;
  setDirty: (v: boolean) => void;
}) {
  const themes: { value: Theme; label: string; icon: string }[] = [
    { value: "light", label: "Light", icon: "☀️" },
    { value: "dark", label: "Dark", icon: "🌙" },
    { value: "system", label: "System", icon: "💻" },
  ];

  const languages: { value: Language; label: string; native: string }[] = [
    { value: "en", label: "English", native: "English" },
    { value: "ur", label: "Urdu", native: "اردو" },
    { value: "ar", label: "Arabic", native: "العربية" },
    { value: "fr", label: "French", native: "Français" },
    { value: "de", label: "German", native: "Deutsch" },
    { value: "es", label: "Spanish", native: "Español" },
    { value: "zh", label: "Chinese", native: "中文" },
  ];

  return (
    <div className="section-content">
      <h2 className="section-title">Appearance</h2>
      <p className="section-subtitle">Customize how the interface looks and feels.</p>

      <div className="card">
        <h3 className="card__heading">Theme</h3>
        <div className="theme-grid">
          {themes.map(t => (
            <button
              key={t.value}
              className={`theme-card ${theme === t.value ? "theme-card--active" : ""}`}
              onClick={() => { setTheme(t.value); setDirty(true); }}
            >
              <span className="theme-card__icon">{t.icon}</span>
              <div className={`theme-preview theme-preview--${t.value}`}>
                <div className="theme-preview__bar" />
                <div className="theme-preview__lines">
                  <div /><div /><div />
                </div>
              </div>
              <span className="theme-card__label">{t.label}</span>
              {theme === t.value && <span className="theme-card__check">✓</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 className="card__heading">Language & Region</h3>
        <SettingRow label="Display Language" description="Interface language across the entire app">
          <select
            className="form-select"
            value={language}
            onChange={e => { setLanguage(e.target.value as Language); setDirty(true); }}
          >
            {languages.map(l => (
              <option key={l.value} value={l.value}>{l.icon ?? ""} {l.label} — {l.native}</option>
            ))}
          </select>
        </SettingRow>
        <SettingRow label="Date Format" description="How dates are displayed throughout the app">
          <select className="form-select" onChange={() => setDirty(true)}>
            <option>MM / DD / YYYY</option>
            <option>DD / MM / YYYY</option>
            <option>YYYY-MM-DD</option>
          </select>
        </SettingRow>
        <SettingRow label="Time Format" description="">
          <select className="form-select" onChange={() => setDirty(true)}>
            <option>12-hour (AM/PM)</option>
            <option>24-hour</option>
          </select>
        </SettingRow>
      </div>

      <div className="card">
        <h3 className="card__heading">Accessibility</h3>
        <SettingRow label="Reduce Motion" description="Minimize animations across the interface">
          <Toggle id="reduce-motion" checked={false} onChange={() => setDirty(true)} />
        </SettingRow>
        <SettingRow label="High Contrast" description="Increase visual contrast for better readability">
          <Toggle id="high-contrast" checked={false} onChange={() => setDirty(true)} />
        </SettingRow>
        <SettingRow label="Large Text" description="Increase base font size across the app">
          <Toggle id="large-text" checked={false} onChange={() => setDirty(true)} />
        </SettingRow>
      </div>
    </div>
  );
}

// ─── Section: Security ───────────────────────────────────────────────────────
function SecuritySection({ dirty, setDirty }: { dirty: boolean; setDirty: (v: boolean) => void }) {
  const [security, setSecurity] = useState<SecurityState>({
    twoFactorEnabled: false,
    sessionTimeout: "30",
    loginAlerts: true,
    activeSessions: [
      { device: "Chrome on Windows", location: "Rawalpindi, PK", lastSeen: "Now", current: true },
      { device: "Safari on iPhone", location: "Islamabad, PK", lastSeen: "2 hours ago", current: false },
      { device: "Firefox on macOS", location: "Lahore, PK", lastSeen: "3 days ago", current: false },
    ],
  });

  const [pwFields, setPwFields] = useState({ current: "", next: "", confirm: "" });
  const [pwStrength, setPwStrength] = useState(0);

  const calcStrength = (pw: string) => {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    setPwStrength(score);
  };

  const revokeSession = (idx: number) => {
    setSecurity(p => ({
      ...p,
      activeSessions: p.activeSessions.filter((_, i) => i !== idx),
    }));
  };

  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][pwStrength];
  const strengthClass = ["", "weak", "fair", "good", "strong"][pwStrength];

  return (
    <div className="section-content">
      <h2 className="section-title">Password & Security</h2>
      <p className="section-subtitle">Keep your account safe and manage active sessions.</p>

      <div className="card">
        <h3 className="card__heading">Change Password</h3>
        <div className="form-grid">
          <div className="form-field form-field--full">
            <label className="form-label">Current Password</label>
            <input className="form-input" type="password" value={pwFields.current}
              onChange={e => { setPwFields(p => ({ ...p, current: e.target.value })); setDirty(true); }} />
          </div>
          <div className="form-field">
            <label className="form-label">New Password</label>
            <input className="form-input" type="password" value={pwFields.next}
              onChange={e => { setPwFields(p => ({ ...p, next: e.target.value })); calcStrength(e.target.value); setDirty(true); }} />
            {pwFields.next && (
              <div className="pw-strength">
                <div className="pw-strength__bars">
                  {[1,2,3,4].map(i => (
                    <div key={i} className={`pw-strength__bar ${i <= pwStrength ? `pw-strength__bar--${strengthClass}` : ""}`} />
                  ))}
                </div>
                <span className={`pw-strength__label pw-strength__label--${strengthClass}`}>{strengthLabel}</span>
              </div>
            )}
          </div>
          <div className="form-field">
            <label className="form-label">Confirm New Password</label>
            <input className="form-input" type="password" value={pwFields.confirm}
              onChange={e => { setPwFields(p => ({ ...p, confirm: e.target.value })); setDirty(true); }} />
            {pwFields.confirm && pwFields.next !== pwFields.confirm && (
              <span className="field-error">Passwords do not match</span>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card__heading">Two-Factor Authentication</h3>
        <SettingRow
          label="Enable 2FA"
          description="Add an extra layer of security using an authenticator app or SMS"
        >
          <Toggle id="2fa"
            checked={security.twoFactorEnabled}
            onChange={v => { setSecurity(p => ({ ...p, twoFactorEnabled: v })); setDirty(true); }}
          />
        </SettingRow>
        {security.twoFactorEnabled && (
          <div className="two-fa-setup">
            <p className="two-fa-setup__label">Scan this QR code with your authenticator app:</p>
            <div className="qr-placeholder">
              <div className="qr-inner">
                <div className="qr-corner qr-corner--tl" /><div className="qr-corner qr-corner--tr" />
                <div className="qr-corner qr-corner--bl" /><div className="qr-corner qr-corner--br" />
                <span className="qr-label">QR Code</span>
              </div>
            </div>
          </div>
        )}
        <SettingRow label="Login Alerts" description="Get notified of new sign-ins to your account">
          <Toggle id="login-alerts"
            checked={security.loginAlerts}
            onChange={v => { setSecurity(p => ({ ...p, loginAlerts: v })); setDirty(true); }}
          />
        </SettingRow>
        <SettingRow label="Session Timeout" description="Automatically log out after inactivity">
          <select className="form-select" value={security.sessionTimeout}
            onChange={e => { setSecurity(p => ({ ...p, sessionTimeout: e.target.value })); setDirty(true); }}>
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="60">1 hour</option>
            <option value="480">8 hours</option>
            <option value="0">Never</option>
          </select>
        </SettingRow>
      </div>

      <div className="card">
        <h3 className="card__heading">Active Sessions</h3>
        <p className="card__sub">These devices are currently logged into your account.</p>
        <div className="sessions-list">
          {security.activeSessions.map((s, i) => (
            <div key={i} className={`session-row ${s.current ? "session-row--current" : ""}`}>
              <div className="session-icon">{s.device.includes("iPhone") ? "📱" : s.device.includes("Chrome") ? "🌐" : "🦊"}</div>
              <div className="session-info">
                <span className="session-device">{s.device} {s.current && <span className="badge badge--current">Current</span>}</span>
                <span className="session-meta">{s.location} · {s.lastSeen}</span>
              </div>
              {!s.current && (
                <button className="btn btn--ghost btn--sm" onClick={() => revokeSession(i)}>Revoke</button>
              )}
            </div>
          ))}
        </div>
        <button className="btn btn--danger btn--sm mt-12" onClick={() => setSecurity(p => ({ ...p, activeSessions: p.activeSessions.filter(s => s.current) }))}>
          Revoke all other sessions
        </button>
      </div>
    </div>
  );
}

// ─── Main Settings Component ─────────────────────────────────────────────────
export default function Settings() {
  const [activeSection, setActiveSection] = useState<Section>("account");
  const [theme, setTheme] = useState<Theme>("light");
  const [language, setLanguage] = useState<Language>("en");
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);

  // Apply theme to root
  useEffect(() => {
    const root = document.documentElement;
    const effective = theme === "system"
      ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
      : theme;
    root.setAttribute("data-theme", effective);
  }, [theme]);

  const handleSave = () => {
    setDirty(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleDiscard = () => setDirty(false);

  const nav: { id: Section; label: string; icon: string }[] = [
    { id: "account", label: "Account", icon: "👤" },
    { id: "notifications", label: "Notifications", icon: "🔔" },
    { id: "appearance", label: "Appearance", icon: "🎨" },
    { id: "security", label: "Security", icon: "🔒" },
  ];

  return (
    <div className="settings-root" data-theme={theme === "system" ? undefined : theme}>
      <div className="settings-shell">

        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar__brand">
            <div className="brand-icon">⚙</div>
            <span className="brand-label">Settings</span>
          </div>
          <nav className="sidebar__nav">
            {nav.map(n => (
              <SectionTab key={n.id} {...n} active={activeSection === n.id} onClick={() => setActiveSection(n.id)} />
            ))}
          </nav>
          <div className="sidebar__footer">
            <div className="user-chip">
              <div className="user-chip__avatar">AK</div>
              <div className="user-chip__info">
                <span className="user-chip__name">Ayesha Khan</span>
                <span className="user-chip__plan">Free Plan</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="main-panel">
          <div className="main-panel__inner">
            {activeSection === "account" && <AccountSection dirty={dirty} setDirty={setDirty} />}
            {activeSection === "notifications" && <NotificationsSection dirty={dirty} setDirty={setDirty} />}
            {activeSection === "appearance" && (
              <AppearanceSection
                theme={theme} setTheme={setTheme}
                language={language} setLanguage={setLanguage}
                setDirty={setDirty}
              />
            )}
            {activeSection === "security" && <SecuritySection dirty={dirty} setDirty={setDirty} />}
          </div>

          {/* Success toast */}
          {saved && (
            <div className="toast toast--success">
              <span>✓</span> Settings saved successfully
            </div>
          )}
        </main>
      </div>

      <SaveBanner visible={dirty} onSave={handleSave} onDiscard={handleDiscard} />
    </div>
  );
}