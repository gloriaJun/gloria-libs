import type { Meta, StoryObj } from '@storybook/react';
import { fn } from 'storybook/test';
import { Button } from './index.js';
import type { ButtonSize, ButtonVariant } from './index.js';

const VARIANTS: ButtonVariant[] = ['solid', 'outline', 'ghost'];
const SIZES: ButtonSize[] = ['sm', 'md', 'lg'];

const meta = {
  title: 'React UI/Actions/Button',
  id: 'components-button',
  component: Button,
  args: { children: '저장', onClick: fn() },
  argTypes: {
    color: {
      control: 'select',
      options: ['accent', 'default', 'success', 'warning', 'danger'],
    },
    tone: { control: 'inline-radio', options: ['default', 'danger'] },
    variant: { control: 'inline-radio', options: VARIANTS },
    size: { control: 'inline-radio', options: SIZES },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const label: Record<ButtonVariant, string> = {
  solid: '저장',
  outline: '취소',
  ghost: '삭제',
};

/** variant x size, 그리고 각 variant의 disabled. */
export const StateMatrix: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: 'grid', gap: 18 }}>
      {SIZES.map((size) => (
        <div
          key={size}
          style={{ display: 'flex', alignItems: 'center', gap: 12 }}
        >
          <span
            style={{
              font: '500 10px var(--ui-font-data)',
              opacity: 0.65,
              width: 32,
            }}
          >
            {size.toUpperCase()}
          </span>
          {VARIANTS.map((variant) => (
            <Button
              key={variant}
              variant={variant}
              size={size}
              onClick={args.onClick}
            >
              {label[variant]}
            </Button>
          ))}
          {VARIANTS.map((variant) => (
            <Button
              key={`${variant}-off`}
              variant={variant}
              size={size}
              disabled
            >
              {label[variant]}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Colors: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      {(['accent', 'default', 'success', 'warning', 'danger'] as const).map(
        (color) => (
          <Button key={color} color={color}>
            {color}
          </Button>
        ),
      )}
    </div>
  ),
};
