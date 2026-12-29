import { fileURLToPath } from 'node:url';

import { defineMain } from '@storybook/react-vite/node';
import remarkGfm from 'remark-gfm';
import { mergeConfig } from 'vite';

const librarySources = [
  [/^@glibs\/logger$/, '../../../packages/logger/src/index.ts'],
  [/^@glibs\/react-hooks$/, '../../../packages/react/hooks/src/index.tsx'],
  [/^@glibs\/react-ui$/, '../../../packages/react/ui/src/index.tsx'],
  [
    /^@glibs\/react-ui\/theme$/,
    '../../../packages/react/ui/src/theme/index.tsx',
  ],
  [
    /^@glibs\/ui-core\/pagination$/,
    '../../../packages/ui/core/src/pagination/index.ts',
  ],
  [
    /^@glibs\/react-ui\/style\.css$/,
    '../../../packages/react/ui/src/styles/tailwind.css',
  ],
  [/^@glibs\/utility$/, '../../../packages/utility/src/index.ts'],
] as const;

export default defineMain({
  framework: '@storybook/react-vite',
  stories: [
    '../src/**/*.mdx',
    '../src/**/*.stories.tsx',
    '../../../packages/**/docs/**/*.mdx',
    '../../../packages/**/src/**/*.mdx',
    '../../../packages/**/src/**/*.stories.@(ts|tsx)',
  ],
  addons: [
    {
      name: '@storybook/addon-docs',
      options: {
        mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } },
      },
    },
  ],
  storySorts: [
    {
      order: [
        'Foundations',
        ['Overview', 'Colors', '*'],
        'Theming',
        ['Overview', '*'],
        'UI Core',
        'React UI',
        [
          'Overview',
          'ThemeProvider',
          'Actions',
          'Forms',
          'Data Display',
          'Navigation',
          'Overlays',
          'Utilities',
        ],
        'React Hooks',
        ['Overview', '*'],
        'Utility',
        ['Overview', '*'],
        'Logger',
        ['Overview', '*'],
      ],
      method: 'alphabetical',
    },
  ],
  features: {
    docgenServer: false,
  },
  typescript: {
    reactDocgen: false,
  },
  viteFinal(config) {
    return mergeConfig(config, {
      base: './',
      resolve: {
        dedupe: ['react', 'react-dom', '@storybook/addon-docs'],
        alias: librarySources.map(([find, source]) => ({
          find,
          replacement: fileURLToPath(new URL(source, import.meta.url)),
        })),
      },
    });
  },
});
