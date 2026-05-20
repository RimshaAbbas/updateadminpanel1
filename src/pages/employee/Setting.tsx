import { useState } from "react";
import { useSettings } from "../../lib/SettingsContext";
import "../../styles/Employee/Settings.css";

const THEMES = [
  { id: 'pink-purple',  name: 'Pink & Purple',  primary: '#ec4899', secondary: '#a855f7', accent: '#8b5cf6' },
  { id: 'blue-cyan',    name: 'Blue & Cyan',    primary: '#3b82f6', secondary: '#06b6d4', accent: '#0ea5e9' },
  { id: 'green-teal',   name: 'Green & Teal',   primary: '#10b981', secondary: '#14b8a6', accent: '#059669' },
  { id: 'orange-red',   name: 'Orange & Red',   primary: '#f97316', secondary: '#ef4444', accent: '#eab308' },
]

const SWATCHES: Record<string, string[]> = {
  'pink-purple': ['#ec4899','#a855f7','#8b5cf6'],
  'blue-cyan':   ['#3b82f6','#06b6d4','#0ea5e9'],
  'green-teal':  ['#10b981','#14b8a6','#059669'],
  'orange-red':  ['#f97316','#ef4444','#eab308'],
}

export default function Settings() {
  const { settings, updateSettings, saveSettings } = useSettings()
  const [saved, setSaved] = useState(false)

  const handleTheme = (t: typeof THEMES[0]) => {
    updateSettings({ theme: t.id as any, primaryColor: t.primary, secondaryColor: t.secondary, accentColor: t.accent })
  }

  const handleMode = (mode: 'light' | 'dark') => {
    updateSettings({ themeMode: mode })
  }

  const handleSave = () => {
    saveSettings()
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="settings-panel">
      <div className="settings-page-header">
        <h2 className="section-title">Settings</h2>
        <p className="section-subtitle">Customize your panel appearance.</p>
      </div>

      <div className="section-content">

        {/* Color Theme */}
        <div className="card">
          <h3 className="card__heading">🎨 Color Theme</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px', marginTop: '16px' }}>
            {THEMES.map(t => (
              <button key={t.id} onClick={() => handleTheme(t)}
                style={{
                  padding: '16px', borderRadius: '12px', border: `2px solid ${settings.theme === t.id ? t.primary : 'rgba(255,255,255,0.1)'}`,
                  background: settings.theme === t.id ? `${t.primary}18` : 'rgba(255,255,255,0.04)',
                  cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center'
                }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginBottom: '8px' }}>
                  {SWATCHES[t.id].map(c => (
                    <div key={c} style={{ width: '18px', height: '18px', borderRadius: '50%', background: c }} />
                  ))}
                </div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: settings.theme === t.id ? t.primary : '#94a3b8' }}>
                  {t.name}
                </span>
                {settings.theme === t.id && (
                  <div style={{ marginTop: '6px', fontSize: '11px', color: t.primary }}>✓ Active</div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Light / Dark Mode */}
        <div className="card">
          <h3 className="card__heading">🌓 Theme Mode</h3>
          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            {(['dark', 'light'] as const).map(mode => (
              <button key={mode} onClick={() => handleMode(mode)}
                style={{
                  flex: 1, padding: '20px 16px', borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s',
                  border: `2px solid ${settings.themeMode === mode ? 'var(--theme-primary)' : 'rgba(255,255,255,0.1)'}`,
                  background: settings.themeMode === mode ? 'var(--theme-primary-15, rgba(236,72,153,0.15))' : 'rgba(255,255,255,0.04)',
                  textAlign: 'center'
                }}>
                <div style={{ fontSize: '28px', marginBottom: '8px' }}>{mode === 'dark' ? '🌙' : '☀️'}</div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: settings.themeMode === mode ? 'var(--theme-primary)' : '#94a3b8', textTransform: 'capitalize' }}>
                  {mode}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                  {mode === 'dark' ? 'Easy on the eyes' : 'Bright & clean'}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Save */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button className="btn btn--primary" onClick={handleSave}>
            {saved ? '✓ Saved!' : 'Save Changes'}
          </button>
        </div>

      </div>
    </div>
  )
}
