import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

import { toast } from '.';

const meta = { title: 'React UI/Toast' } satisfies Meta;

export default meta;

function ToastExample() {
  const [count, setCount] = useState(0);

  const handleClick = () => {
    const cnt = count + 1;

    setCount(cnt);
    toast(`This is the toast message - ${cnt}`);
  };

  return <button onClick={handleClick}>Click</button>;
}

export const basic: StoryObj<typeof meta> = {
  render: () => <ToastExample />,
};
