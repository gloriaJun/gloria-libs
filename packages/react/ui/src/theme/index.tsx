'use client';
import {
  createContext,
  useContext,
  useState,
  type ComponentPropsWithoutRef,
} from 'react';
import { PortalHost } from '../internal/portal-host.js';
import { ToastProvider } from '../internal/toast-queue.js';
import '@glibs/styles/tokens.css';
import '@glibs/styles/color-scheme.css';

export type ColorScheme = 'light' | 'dark' | 'system';
export interface ThemeProviderProps extends ComponentPropsWithoutRef<'div'> {
  theme?: string;
  defaultTheme?: string;
  colorScheme?: ColorScheme;
  defaultColorScheme?: ColorScheme;
  onThemeChange?: (theme: string) => void;
  onColorSchemeChange?: (scheme: ColorScheme) => void;
}
interface ThemeState {
  theme: string;
  colorScheme: ColorScheme;
  setTheme: (theme: string) => void;
  setColorScheme: (scheme: ColorScheme) => void;
}
const ThemeContext = createContext<ThemeState | null>(null);

export function useTheme() {
  const state = useContext(ThemeContext);
  if (!state) throw new Error('useTheme requires a ThemeProvider');
  return state;
}

export function ThemeProvider({
  children,
  theme,
  defaultTheme,
  colorScheme,
  defaultColorScheme,
  onThemeChange,
  onColorSchemeChange,
  ...props
}: ThemeProviderProps) {
  const parent = useContext(ThemeContext);
  const [localTheme, setLocalTheme] = useState(defaultTheme);
  const [localScheme, setLocalScheme] = useState(defaultColorScheme);
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const value: ThemeState = {
    theme: theme ?? localTheme ?? parent?.theme ?? 'lavender',
    colorScheme: colorScheme ?? localScheme ?? parent?.colorScheme ?? 'system',
    setTheme(next) {
      if (theme === undefined) setLocalTheme(next);
      onThemeChange?.(next);
    },
    setColorScheme(next) {
      if (colorScheme === undefined) setLocalScheme(next);
      onColorSchemeChange?.(next);
    },
  };
  return (
    <ThemeContext value={value}>
      <div
        {...props}
        data-theme={value.theme}
        data-color-scheme={value.colorScheme}
      >
        <PortalHost value={host}>
          <ToastProvider>{children}</ToastProvider>
          <div ref={setHost} data-portal-host="" />
        </PortalHost>
      </div>
    </ThemeContext>
  );
}
