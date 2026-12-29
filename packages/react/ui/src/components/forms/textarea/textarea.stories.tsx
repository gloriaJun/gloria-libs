import type { Meta, StoryObj } from '@storybook/react';
import { Fragment, useState } from 'react';
import { fn } from 'storybook/test';
import { Textarea } from './index.js';
import type { TextareaProps, TextareaVariant } from './index.js';

const VARIANTS: TextareaVariant[] = ['outlined', 'underlined', 'filled'];

const STEPS =
  '1. 두부는 키친타월로 물기를 뺀다\n2. 팬에 기름을 두르고 노릇하게 굽는다';

const meta = {
  title: 'React UI/Forms/Textarea',
  id: 'components-textarea',
  component: Textarea,
  args: {
    label: '조리 방법',
    placeholder: '순서대로 한 줄씩 적습니다',
    onChange: fn(),
    onFocus: fn(),
    onBlur: fn(),
  },
  argTypes: {
    variant: { control: 'inline-radio', options: VARIANTS },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    status: {
      control: 'inline-radio',
      options: ['default', 'error', 'success'],
    },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const ROWS: Array<{ key: string; props: Partial<TextareaProps> }> = [
  { key: 'default', props: {} },
  { key: 'focus', props: { focusVisible: true } },
  { key: 'filled', props: { value: STEPS } },
  {
    key: 'error',
    props: { status: 'error', helperText: '조리 방법을 적어 주세요.' },
  },
  { key: 'disabled', props: { disabled: true, value: STEPS } },
];

const cellLabel = {
  font: '500 10px var(--ui-font-data)',
  opacity: 0.65,
} as const;

/** variant x state 전체 매트릭스.  */
export const StateMatrix: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '88px repeat(3, minmax(0, 1fr))',
        gap: '18px 28px',
        alignItems: 'start',
      }}
    >
      <span />
      {VARIANTS.map((variant) => (
        <span key={variant} style={cellLabel}>
          {variant.toUpperCase()}
        </span>
      ))}

      {ROWS.map((row) => (
        <Fragment key={row.key}>
          <span style={{ ...cellLabel, paddingTop: '22px' }}>
            {row.key.toUpperCase()}
          </span>
          {VARIANTS.map((variant) => (
            <Textarea
              key={variant}
              {...args}
              {...row.props}
              variant={variant}
              rows={3}
              readOnly
            />
          ))}
        </Fragment>
      ))}
    </div>
  ),
};

/** 글자수가 실제로 도는 제어 예시. */
export const Interactive: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [value, setValue] = useState(STEPS);
    return (
      <div style={{ maxWidth: 420 }}>
        <Textarea
          {...args}
          value={value}
          maxLength={200}
          showCount
          onChange={(event) => {
            args.onChange?.(event);
            setValue(event.target.value);
          }}
        />
      </div>
    );
  },
};
