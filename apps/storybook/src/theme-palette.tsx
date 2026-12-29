import { useLayoutEffect, useRef, useState } from 'react';
import { colorRoles } from './color-roles';
import '@glibs/styles/tokens.css';
import './theme-palette.css';

function Swatch({ role }: { role: (typeof colorRoles)[number] }) {
  const sample = useRef<HTMLSpanElement>(null);
  const [hex, setHex] = useState('');

  useLayoutEffect(() => {
    function readColor() {
      if (!sample.current) return;
      // Read the resolved background so light-dark() uses this row's scheme.
      const color = getComputedStyle(sample.current).backgroundColor;
      const rgb = color.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
      setHex(
        rgb
          ? '#' +
              rgb
                .slice(1)
                .map((n) => Number(n).toString(16).padStart(2, '0'))
                .join('')
                .toUpperCase()
          : color,
      );
    }
    readColor();
    import.meta.hot?.on('vite:afterUpdate', readColor);
    return () => {
      import.meta.hot?.off('vite:afterUpdate', readColor);
    };
  }, [role]);

  return (
    <div className="theme-swatch">
      <span
        aria-hidden="true"
        className="theme-swatch__sample"
        ref={sample}
        style={{
          backgroundColor: `var(--gl-${role})`,
          color: `var(--gl-${role}-foreground)`,
        }}
      >
        Aa
      </span>
      <strong>{role}</strong>
      <span className="theme-swatch__value">{hex}</span>
    </div>
  );
}

export function ThemePalette({ theme }: { theme: 'lavender' | 'pink' }) {
  return (
    <div className="theme-palette sb-unstyled" data-theme={theme}>
      {(['light', 'dark'] as const).map((scheme) => (
        <section
          key={scheme}
          data-color-scheme={scheme}
          aria-label={`${theme} ${scheme}`}
        >
          <strong>{scheme === 'light' ? 'Light' : 'Dark'}</strong>
          <div className="theme-palette__row">
            {colorRoles.map((role) => (
              <Swatch key={role} role={role} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
