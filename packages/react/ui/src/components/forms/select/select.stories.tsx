import type { Meta, StoryObj } from '@storybook/react';
import { Fragment } from 'react';
import { fn } from 'storybook/test';
import { Select } from './index.js';
import type { SelectProps, SelectVariant } from './index.js';

const VARIANTS: SelectVariant[] = ['outlined', 'underlined', 'filled'];

const OPTIONS = (
  <>
    <option value="korean">한식</option>
    <option value="chinese">중식</option>
    <option value="dessert">디저트</option>
    <option value="etc">기타</option>
  </>
);

const meta = {
  title: 'React UI/Forms/Select',
  id: 'components-select',
  component: Select,
  args: {
    label: '카테고리',
    defaultValue: 'korean',
    onChange: fn(),
    onFocus: fn(),
    onBlur: fn(),
    children: OPTIONS,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: VARIANTS },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    status: {
      control: 'inline-radio',
      options: ['default', 'error', 'success'],
    },
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const ROWS: Array<{ key: string; props: Partial<SelectProps> }> = [
  { key: 'default', props: {} },
  { key: 'focus', props: { focusVisible: true } },
  {
    key: 'error',
    props: { status: 'error', helperText: '카테고리를 골라 주세요.' },
  },
  {
    key: 'success',
    props: { status: 'success', helperText: '저장할 준비가 됐습니다.' },
  },
  { key: 'disabled', props: { disabled: true } },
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
            <Select key={variant} {...args} {...row.props} variant={variant} />
          ))}
        </Fragment>
      ))}
    </div>
  ),
};

/** 긴 옵션 이름이 화살표 밑으로 들어가지 않는지 보는 자리. */
export const LongOption: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ maxWidth: 240 }}>
      <Select {...args} defaultValue="long">
        <option value="long">
          에어프라이어로 만드는 통삼겹 수육과 곁들임 채소
        </option>
        <option value="etc">기타</option>
      </Select>
    </div>
  ),
};
