import type { Meta, StoryObj } from '@storybook/react';
import { useCallback, useState } from 'react';

import { usePrevious } from './usePrevious';

const meta = { title: 'React Hooks/usePrevious' } satisfies Meta;

export default meta;

function UsePreviousExample() {
  const [number, SetNumber] = useState(0);
  const prevNumber = usePrevious(number);

  const handleIncrement = useCallback(() => {
    SetNumber((v) => v + 1);
  }, [SetNumber]);

  const handleDecrement = useCallback(() => {
    SetNumber((v) => v - 1);
  }, [SetNumber]);

  return (
    <main>
      <p>Current Value: {number}</p>
      <p>Previous Value: {prevNumber}</p>

      <br />
      <button onClick={handleIncrement}>Increment (+1)</button>
      <button onClick={handleDecrement}>Decrement (-1)</button>
    </main>
  );
}

export const Default: StoryObj<typeof meta> = {
  render: () => <UsePreviousExample />,
};
