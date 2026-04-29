import React from 'react';
import { settings } from '../lib/settings';

/**
 * Example component showing how to use settings directly
 * This demonstrates reading from settings.tsx for various use cases
 */
const SettingsExample: React.FC = () => {
  return (
    <div
      className="settings-example"
      style={{
        padding: 'var(--spacing-lg)',
        fontFamily: 'var(--font-family)',
        backgroundColor: 'var(--color-background)',
        color: 'var(--color-text)',
        borderRadius: 'var(--radius-large)',
        border: `1px solid var(--color-border)',
        maxWidth: '600px',
        margin: 'var(--spacing-lg) auto'
      }}
    >
      <h2
        style={{
          fontSize: 'var(--font-size-h2)',
          fontWeight: 'var(--font-weight-bold)',
          color: 'var(--color-primary)',
          marginBottom: 'var(--spacing-md)'
        }}
      >
        Settings Configuration Example
      </h2>

      <div
        className="setting-item"
        style={{
          marginBottom: 'var(--spacing-md)',
          padding: 'var(--spacing-sm)',
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-medium)'
        }}
      >
        <h3
          style={{
            fontSize: 'var(--font-size-h4)',
            fontWeight: 'var(--font-weight-medium)',
            marginBottom: 'var(--spacing-xs)'
          }}
        >
          App Name (from settings):
        </h3>
        <p
          style={{
            fontSize: 'var(--font-size-base)',
            color: 'var(--color-accent)',
            fontWeight: 'var(--font-weight-medium)'
          }}
        >
          {settings.appName}
        </p>
      </div>

      <div
        className="setting-item"
        style={{
          marginBottom: 'var(--spacing-md)',
          padding: 'var(--spacing-sm)',
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-medium)'
        }}
      >
        <h3
          style={{
            fontSize: 'var(--font-size-h4)',
            fontWeight: 'var(--font-weight-medium)',
            marginBottom: 'var(--spacing-xs)'
          }}
        >
          Logo Configuration (from settings):
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
          <img
            src={settings.logo.src}
            alt={settings.logo.alt}
            style={{
              width: settings.logo.width,
              height: settings.logo.height,
              borderRadius: 'var(--radius-medium)'
            }}
          />
          <div>
            <p style={{ margin: 0, fontSize: 'var(--font-size-small)' }}>
              Source: {settings.logo.src}
            </p>
            <p style={{ margin: 0, fontSize: 'var(--font-size-small)' }}>
              Size: {settings.logo.width} × {settings.logo.height}
            </p>
          </div>
        </div>
      </div>

      <div
        className="setting-item"
        style={{
          marginBottom: 'var(--spacing-md)',
          padding: 'var(--spacing-sm)',
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-medium)'
        }}
      >
        <h3
          style={{
            fontSize: 'var(--font-size-h4)',
            fontWeight: 'var(--font-weight-medium)',
            marginBottom: 'var(--spacing-xs)'
          }}
        >
          Theme Colors (from settings):
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: 'var(--spacing-sm)'
          }}
        >
          {Object.entries(settings.theme).map(([key, value]) => (
            <div
              key={key}
              style={{
                textAlign: 'center',
                padding: 'var(--spacing-xs)',
                backgroundColor: value,
                color: 'white',
                borderRadius: 'var(--radius-small)',
                fontSize: 'var(--font-size-small)',
                fontWeight: 'var(--font-weight-medium)'
              }}
            >
              {key}
            </div>
          ))}
        </div>
      </div>

      <div
        className="setting-item"
        style={{
          marginBottom: 'var(--spacing-md)',
          padding: 'var(--spacing-sm)',
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-medium)'
        }}
      >
        <h3
          style={{
            fontSize: 'var(--font-size-h4)',
            fontWeight: 'var(--font-weight-medium)',
            marginBottom: 'var(--spacing-xs)'
          }}
        >
          Typography (from settings):
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
          <p style={{ margin: 0, fontSize: 'var(--font-size-h1)', fontWeight: 'var(--font-weight-bold)' }}>
            Heading 1 - {settings.typography.fontSize.h1}
          </p>
          <p style={{ margin: 0, fontSize: 'var(--font-size-h2)', fontWeight: 'var(--font-weight-bold)' }}>
            Heading 2 - {settings.typography.fontSize.h2}
          </p>
          <p style={{ margin: 0, fontSize: 'var(--font-size-h3)', fontWeight: 'var(--font-weight-bold)' }}>
            Heading 3 - {settings.typography.fontSize.h3}
          </p>
          <p style={{ margin: 0, fontSize: 'var(--font-size-base)' }}>
            Base text - {settings.typography.fontSize.base}
          </p>
          <p style={{ margin: 0, fontSize: 'var(--font-size-small)' }}>
            Small text - {settings.typography.fontSize.small}
          </p>
        </div>
      </div>

      <div
        className="setting-item"
        style={{
          marginBottom: 'var(--spacing-md)',
          padding: 'var(--spacing-sm)',
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-medium)'
        }}
      >
        <h3
          style={{
            fontSize: 'var(--font-size-h4)',
            fontWeight: 'var(--font-weight-medium)',
            marginBottom: 'var(--spacing-xs)'
          }}
        >
          Border Radius (from settings):
        </h3>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-sm)',
            flexWrap: 'wrap'
          }}
        >
          {Object.entries(settings.borderRadius).map(([key, value]) => (
            <div
              key={key}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--spacing-xs)'
              }}
            >
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  backgroundColor: 'var(--color-primary)',
                  borderRadius: `var(--radius-${key})`
                }}
              />
              <span style={{ fontSize: 'var(--font-size-small)' }}>
                {key}: {value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div
        className="setting-item"
        style={{
          marginBottom: 'var(--spacing-md)',
          padding: 'var(--spacing-sm)',
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-medium)'
        }}
      >
        <h3
          style={{
            fontSize: 'var(--font-size-h4)',
            fontWeight: 'var(--font-weight-medium)',
            marginBottom: 'var(--spacing-xs)'
          }}
        >
          Spacing (from settings):
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
            gap: 'var(--spacing-xs)'
          }}
        >
          {Object.entries(settings.spacing).map(([key, value]) => (
            <div
              key={key}
              style={{
                textAlign: 'center',
                padding: 'var(--spacing-' + key + ')',
                backgroundColor: 'var(--color-secondary)',
                color: 'white',
                borderRadius: 'var(--radius-small)',
                fontSize: 'var(--font-size-small)'
              }}
            >
              {key}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SettingsExample;
