import type { Preview } from '@storybook/react';
import { ThemeProvider } from '@glibs/react-ui/theme';
import '@glibs/styles/tokens.css';
import '@glibs/styles/color-scheme.css';
import '../src/styles/docs.css';

const preview: Preview = {
  globalTypes: {
    uiTheme: {
      description: 'UI 테마',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'lavender', title: 'Lavender' },
          { value: 'pink', title: 'Pink' },
        ],
        dynamicTitle: true,
      },
    },
    colorScheme: {
      description: '색상 모드',
      toolbar: {
        title: 'Color scheme',
        icon: 'contrast',
        items: [
          { value: 'system', title: 'System' },
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { uiTheme: 'lavender', colorScheme: 'system' },
  decorators: [
    (Story, { title, globals }) => {
      if (!/^(Foundations|Theme|React UI)(\/|$)/.test(title)) return <Story />;
      return (
        <ThemeProvider
          theme={globals.uiTheme}
          colorScheme={globals.colorScheme}
          style={{
            background: 'var(--gl-background)',
            color: 'var(--gl-foreground)',
            fontFamily: 'var(--ui-font-ui)',
            padding: 'var(--ui-space-4)',
          }}
        >
          <Story />
        </ThemeProvider>
      );
    },
  ],
};

export default preview;
