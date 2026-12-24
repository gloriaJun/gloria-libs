import type { Meta, StoryObj } from '@storybook/react';

import { Portal } from '.';

const meta = {
  title: 'React UI/Portal',
  component: Portal,
} satisfies Meta<typeof Portal>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  args: { children: <p style={{ background: '#eee' }}>This is the message</p> },
};
