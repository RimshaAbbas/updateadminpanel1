// src/lib/SettingsContext.tsx
// Drop this file into: src/lib/SettingsContext.tsx
// Then wrap your <App /> with <SettingsProvider> in main.tsx or App.tsx

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

export interface OrgSettings {
  orgName: string
  orgTagline: string
  logoUrl: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  theme: 'pink-purple' | 'blue-cyan' | 'green-teal' | 'orange-red' | 'custom'
  sidebarDark: boolean
  compactMode: boolean
  adminEmail: string
  adminName: string
  // Animation settings
  animationsEnabled: boolean
  animationSpeed: 'slow' | 'normal' | 'fast'
  animationType: 'fade' | 'slide' | 'bounce' | 'scale' | 'rotate'
  // Theme settings
  themeMode: 'dark' | 'light' | 'auto'
  borderRadius: 'sharp' | 'rounded' | 'very-rounded'
  // UI settings
  showShadows: boolean
  showGradients: boolean
  reducedMotion: boolean
  // Workflow-specific colors
  workflowCompletedColor: string
  workflowAssignedColor: string
  workflowUpcomingColor: string
  workflowPendingColor: string
  workflowHighPriorityColor: string
  workflowMediumPriorityColor: string
  workflowLowPriorityColor: string
  workflowUrgentPriorityColor: string
  workflowPageBackgroundColor: string
  // Typography settings
  typography: {
    fontFamily: string
    fontSize: {
      base: string
      h1: string
      h2: string
      h3: string
      h4: string
      small: string
    }
    fontWeight: {
      normal: string
      medium: string
      bold: string
    }
  }
  // Theme colors for dark theme
  themeColors: {
    primary: string
    secondary: string
    background: string
    text: string
    accent: string
    surface: string
    border: string
    purple: string
    lightBlue: string
    textPrimary: string
    success: string
    warning: string
    error: string
    gray: string
  }
}

export const DEFAULT_SETTINGS: OrgSettings = {
  orgName: 'CliCLTake',
  orgTagline: 'Admin Panel',
  logoUrl: '/logo.png',
  primaryColor: '#ec4899',
  secondaryColor: '#a855f7',
  accentColor: '#8b5cf6',
  theme: 'pink-purple',
  sidebarDark: true,
  compactMode: false,
  adminEmail: '',
  adminName: '',
  // Animation settings
  animationsEnabled: true,
  animationSpeed: 'normal',
  animationType: 'fade',
  // Theme settings
  themeMode: 'dark',
  borderRadius: 'rounded',
  // UI settings
  showShadows: true,
  showGradients: true,
  reducedMotion: false,
  // Workflow-specific colors
  workflowCompletedColor: '#22c55e',
  workflowAssignedColor: '#3b82f6',
  workflowUpcomingColor: '#f59e0b',
  workflowPendingColor: '#6b7280',
  workflowHighPriorityColor: '#ef4444',
  workflowMediumPriorityColor: '#f59e0b',
  workflowLowPriorityColor: '#22c55e',
  workflowUrgentPriorityColor: '#dc2626',
  workflowPageBackgroundColor: '#0a0f1e',
  // Typography settings
  typography: {
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    fontSize: {
      base: '16px',
      h1: '32px',
      h2: '24px',
      h3: '20px',
      h4: '18px',
      small: '14px',
    },
    fontWeight: {
      normal: '400',
      medium: '500',
      bold: '700',
    },
  },
  // Theme colors for dark theme
  themeColors: {
    primary: '#0B0E27',
    secondary: '#1B1F3B',
    background: '#0B0E27',
    text: '#E0E0E0',
    accent: '#FF6B9D',
    surface: '#1B1F3B',
    border: '#9D4EDD',
    purple: '#9D4EDD',
    lightBlue: '#3A86FF',
    textPrimary: '#FFFFFF',
    success: '#00D084',
    warning: '#FFB703',
    error: '#FF6B6B',
    gray: '#6C757D',
  },
}

interface SettingsContextValue {
  settings: OrgSettings
  updateSettings: (partial: Partial<OrgSettings>) => void
  saveSettings: (s?: OrgSettings) => void
  resetSettings: () => void
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  updateSettings: () => {},
  saveSettings: () => {},
  resetSettings: () => {},
})

export const useSettings = () => useContext(SettingsContext)

/** Apply CSS variables to :root so every page reacts instantly */
export const applyThemeVars = (s: OrgSettings) => {
  const r = document.documentElement

  // ── Admin panel vars ──────────────────────────────────────────────────
  r.style.setProperty('--theme-primary',    s.primaryColor)
  r.style.setProperty('--theme-secondary',  s.secondaryColor)
  r.style.setProperty('--theme-accent',     s.accentColor)
  r.style.setProperty('--color-primary',    s.primaryColor)
  r.style.setProperty('--color-secondary',  s.secondaryColor)
  r.style.setProperty('--color-accent',     s.accentColor)
  r.style.setProperty('--theme-primary-08', s.primaryColor + '14')
  r.style.setProperty('--theme-primary-10', s.primaryColor + '1a')
  r.style.setProperty('--theme-primary-15', s.primaryColor + '26')
  r.style.setProperty('--theme-primary-16', s.primaryColor + '29')
  r.style.setProperty('--theme-primary-20', s.primaryColor + '33')
  r.style.setProperty('--theme-primary-25', s.primaryColor + '40')
  r.style.setProperty('--theme-secondary-15', s.secondaryColor + '26')
  r.style.setProperty('--theme-border', s.primaryColor + '2e')
  const radii = { sharp: '0px', rounded: '12px', 'very-rounded': '20px' }
  r.style.setProperty('--theme-radius', radii[s.borderRadius] || '12px')

  // ── Employee panel vars ───────────────────────────────────────────────
  r.style.setProperty('--emp-btn-pink',     s.primaryColor)
  r.style.setProperty('--emp-btn-purple',   s.secondaryColor)
  r.style.setProperty('--emp-btn-gradient', `linear-gradient(to right, ${s.primaryColor}, ${s.secondaryColor})`)
  r.style.setProperty('--emp-heading',      s.accentColor)
  r.style.setProperty('--emp-link',         s.secondaryColor)
  r.style.setProperty('--emp-border-glow',  s.primaryColor + '59')
  r.style.setProperty('--emp-shadow-sm',    `0 2px 8px ${s.primaryColor}33`)
  r.style.setProperty('--emp-shadow-md',    `0 4px 20px ${s.secondaryColor}4d`)
  r.style.setProperty('--emp-shadow-lg',    `0 8px 40px ${s.secondaryColor}66`)
  r.style.setProperty('--emp-shadow-glow',  `0 0 30px ${s.accentColor}40`)

  // ── Theme mode ────────────────────────────────────────────────────────
  if (s.themeMode === 'light') {
    r.style.setProperty('--bg',           '#f8f9fa')
    r.style.setProperty('--card',         'rgba(255,255,255,0.9)')
    r.style.setProperty('--text',         '#1a1a2e')
    r.style.setProperty('--muted',        '#6b7280')
    r.style.setProperty('--emp-bg-main',  '#f0f4ff')
    r.style.setProperty('--emp-bg-purple','#e8eeff')
    r.style.setProperty('--emp-bg-navy',  '#f8f9ff')
    r.style.setProperty('--emp-card-bg',  '#ffffff')
    r.style.setProperty('--emp-card-border', s.primaryColor + '33')
    r.style.setProperty('--emp-white',    '#1a1a2e')
    r.style.setProperty('--emp-subtitle', '#4b5563')
    r.style.setProperty('--emp-label',    '#6b7280')
    document.body.classList.add('theme-light')
    document.body.classList.remove('theme-dark')
  } else {
    r.style.setProperty('--bg',           '#080612')
    r.style.setProperty('--card',         'rgba(20,10,40,0.75)')
    r.style.setProperty('--text',         '#f0e6ff')
    r.style.setProperty('--muted',        '#9d7baa')
    r.style.setProperty('--emp-bg-main',  '#1A0A2E')
    r.style.setProperty('--emp-bg-purple','#2D0A4E')
    r.style.setProperty('--emp-bg-navy',  '#0D0A1A')
    r.style.setProperty('--emp-card-bg',  '#1E1035')
    r.style.setProperty('--emp-card-border', '#3D2060')
    r.style.setProperty('--emp-white',    '#FFFFFF')
    r.style.setProperty('--emp-subtitle', '#A090C0')
    r.style.setProperty('--emp-label',    '#8070A0')
    document.body.classList.add('theme-dark')
    document.body.classList.remove('theme-light')
  }

  document.body.classList.toggle('compact-mode', s.compactMode)
  document.body.classList.toggle('sidebar-light', !s.sidebarDark)
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<OrgSettings>(() => {
    try {
      const stored = localStorage.getItem('orgSettings')
      return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS
    } catch {
      return DEFAULT_SETTINGS
    }
  })

  // Apply on first mount
  useEffect(() => {
    applyThemeVars(settings)
  }, []) // eslint-disable-line

  const updateSettings = useCallback((partial: Partial<OrgSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial }
      applyThemeVars(next)
      return next
    })
  }, [])

  const saveSettings = useCallback((s?: OrgSettings) => {
    const toSave = s ?? settings
    localStorage.setItem('orgSettings', JSON.stringify(toSave))
    applyThemeVars(toSave)
    if (s) setSettings(s)
  }, [settings])

  const resetSettings = useCallback(() => {
    localStorage.removeItem('orgSettings')
    setSettings(DEFAULT_SETTINGS)
    applyThemeVars(DEFAULT_SETTINGS)
  }, [])

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, saveSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}