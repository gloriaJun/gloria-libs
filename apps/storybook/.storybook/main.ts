import { fileURLToPath } from 'node:url';

import { defineMain } from '@storybook/react-vite/node';
import { mergeConfig } from 'vite';

const librarySources = [
  [/^@glibs\/logger$/, '../../../packages/logger/src/index.ts'],
  [/^@glibs\/react-hooks$/, '../../../packages/react/hooks/src/index.tsx'],
  [/^@glibs\/react-ui$/, '../../../packages/react/ui/src/index.tsx'],
  [/^@glibs\/react-ui\/style\.css$/, '../../../packages/react/ui/src/styles/tailwind.css'],
  [/^@glibs\/utility$/, '../../../packages/utility/src/index.ts'],
] as const;

export default defineMain({
  framework: '@storybook/react-vite',
  stories: [
    '../../../packages/**/docs/**/*.mdx',
    '../../../packages/**/src/**/*.mdx',
    '../../../packages/**/src/**/*.stories.@(ts|tsx)',
  ],
  addons: ['@storybook/addon-docs'],
  storySorts: [
    {
      order: [
        'Utility',
        ['Overview', '*'],
        'Logger',
        ['Overview', '*'],
        'React Hooks',
        ['Overview', '*'],
        'React UI',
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
        alias: librarySources.map(([find, source]) => ({
          find,
          replacement: fileURLToPath(new URL(source, import.meta.url)),
        })),
      },
    });
  },
});
