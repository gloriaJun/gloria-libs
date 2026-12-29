import type { Meta, StoryObj } from '@storybook/react';

import { Portal } from '.';

const meta = {
  title: 'React UI/Utilities/Portal',
  component: Portal,
} satisfies Meta<typeof Portal>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  args: { children: <p>Portal 영역에 표시되는 메시지입니다.</p> },
};
