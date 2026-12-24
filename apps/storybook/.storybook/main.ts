import { defineMain } from '@storybook/react-vite/node';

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
    return { ...config, base: './' };
  },
});
