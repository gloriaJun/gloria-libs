import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

import { Toast, useToast } from '.';

const meta = { title: 'React UI/Overlays/Toast' } satisfies Meta;

export default meta;

function ToastExample() {
  const toast = useToast();
  const [count, setCount] = useState(0);

  const handleClick = () => {
    const cnt = count + 1;

    setCount(cnt);
    toast(`저장 완료 ${cnt}`);
  };

  return <button onClick={handleClick}>저장</button>;
}

export const basic: StoryObj<typeof meta> = {
  render: () => <ToastExample />,
};

export const Compound: StoryObj<typeof meta> = {
  render: () => (
    <Toast.Root>
      <Toast.Item>파일을 저장했습니다.</Toast.Item>
    </Toast.Root>
  ),
};
