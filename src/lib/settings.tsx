/**
 * Global App Settings Configuration
 * Single source of truth for visual configuration across the entire app
 */

// TypeScript interfaces for strong typing
export interface ThemeConfig {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent: string;
  surface: string;
  border: string;
  purple: string;
  lightBlue: string;
  textPrimary: string;
  success: string;
  warning: string;
  error: string;
  gray: string;
}

export interface LogoConfig {
  src: string;
  alt: string;
  width: string;
  height: string;
}

export interface TypographyConfig {
  fontFamily: string;
  fontSize: {
    base: string;
    h1: string;
    h2: string;
    h3: string;
    h4: string;
    small: string;
  };
  fontWeight: {
    normal: string;
    medium: string;
    bold: string;
  };
  lineHeight: {
    tight: string;
    normal: string;
    relaxed: string;
  };
}

export interface BorderRadiusConfig {
  none: string;
  small: string;
  medium: string;
  large: string;
  full: string;
}

export interface SpacingConfig {
  unit: string;
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  xxl: string;
}

export interface SettingsConfig {
  theme: ThemeConfig;
  logo: LogoConfig;
  appName: string;
  typography: TypographyConfig;
  borderRadius: BorderRadiusConfig;
  spacing: SpacingConfig;
}

// Main settings export
export const settings: SettingsConfig = {
  theme: {
    primary: '#0B0E27',      // Primary Dark - main background
    secondary: '#1B1F3B',    // Card Dark - card backgrounds
    background: '#0B0E27',   // Primary Dark - main background
    text: '#E0E0E0',         // Text Light - body text
    accent: '#FF6B9D',       // Pink Accent - primary CTA, highlights
    surface: '#1B1F3B',      // Card Dark - card backgrounds
    border: '#9D4EDD',       // Purple Accent - secondary accents, borders
    purple: '#9D4EDD',       // Purple Accent
    lightBlue: '#3A86FF',    // Light Blue - information, metrics
    textPrimary: '#FFFFFF',  // Text Primary - headings
    success: '#00D084',      // Success - green status
    warning: '#FFB703',      // Warning - amber status
    error: '#FF6B6B',        // Error - red status
    gray: '#6C757D',         // Gray - neutral, meta text
  },
  
  logo: {
    src: '/logo.png',
    alt: 'Admin Panel Logo',
    width: '40px',
    height: '40px',
  },
  
  appName: 'Admin Panel',
  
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
    lineHeight: {
      tight: '1.25',
      normal: '1.5',
      relaxed: '1.75',
    },
  },
  
  borderRadius: {
    none: '0',
    small: '4px',
    medium: '8px',
    large: '12px',
    full: '9999px',
  },
  
  spacing: {
    unit: '4px',
    xs: '4px',     // 1 * unit
    sm: '8px',     // 2 * unit
    md: '16px',    // 4 * unit
    lg: '24px',    // 6 * unit
    xl: '32px',    // 8 * unit
    xxl: '48px',   // 12 * unit
  },
};

// Helper function to generate CSS variables from settings
export const generateCSSVariables = (): string => {
  const cssVars: string[] = [];
  
  // Theme variables
  Object.entries(settings.theme).forEach(([key, value]) => {
    cssVars.push(`  --color-${key}: ${value};`);
  });
  
  // Typography variables
  cssVars.push(`  --font-family: ${settings.typography.fontFamily};`);
  Object.entries(settings.typography.fontSize).forEach(([key, value]) => {
    cssVars.push(`  --font-size-${key}: ${value};`);
  });
  Object.entries(settings.typography.fontWeight).forEach(([key, value]) => {
    cssVars.push(`  --font-weight-${key}: ${value};`);
  });
  Object.entries(settings.typography.lineHeight).forEach(([key, value]) => {
    cssVars.push(`  --line-height-${key}: ${value};`);
  });
  
  // Border radius variables
  Object.entries(settings.borderRadius).forEach(([key, value]) => {
    cssVars.push(`  --radius-${key}: ${value};`);
  });
  
  // Spacing variables
  Object.entries(settings.spacing).forEach(([key, value]) => {
    cssVars.push(`  --spacing-${key}: ${value};`);
  });
  
  // Logo variables
  cssVars.push(`  --logo-src: url('${settings.logo.src}');`);
  cssVars.push(`  --logo-width: ${settings.logo.width};`);
  cssVars.push(`  --logo-height: ${settings.logo.height};`);
  
  // App name variable
  cssVars.push(`  --app-name: "${settings.appName}";`);
  
  return cssVars.join('\n');
};

// Export individual settings for convenience
export const { theme, logo, appName, typography, borderRadius, spacing } = settings;

// Export CSS variables string
export const cssVariables = `
:root {
${generateCSSVariables()}
}
`;
