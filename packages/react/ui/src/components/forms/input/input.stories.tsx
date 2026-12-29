import type { Meta, StoryObj } from '@storybook/react';
import { Fragment, useState } from 'react';
import { fn } from 'storybook/test';
import { Input } from './index.js';
import type { InputProps, InputVariant } from './index.js';

const VARIANTS: InputVariant[] = ['outlined', 'underlined', 'filled'];

const MailIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="1.8"
      y="3.4"
      width="12.4"
      height="9.2"
      rx="1.4"
      stroke="currentColor"
      strokeWidth="1.4"
    />
    <path d="m2.4 4.6 5.6 4 5.6-4" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

const meta = {
  title: 'React UI/Forms/Input',
  id: 'components-input',
  component: Input,
  /*
   * 이벤트는 fn() 스파이로 받는다.
   * Actions 탭에 흘리려면 핸들러마다 명시적으로 붙여야 한다.
   */
  args: {
    label: '받는 사람',
    placeholder: 'name@example.com',
    required: true,
    onChange: fn(),
    onClear: fn(),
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
    showClear: { control: 'boolean' },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

type MatrixRow = { key: string; props: Partial<InputProps> };

const ROWS: MatrixRow[] = [
  { key: 'default', props: {} },
  { key: 'focus', props: { focusVisible: true } },
  { key: 'filled', props: { value: 'casey@studio.co' } },
  {
    key: 'error',
    props: {
      value: 'casey.studio.co',
      status: 'error',
      helperText: '이 주소에는 @가 없습니다.',
    },
  },
  {
    key: 'success',
    props: {
      value: 'casey@studio.co',
      status: 'success',
      helperText: '주소를 확인했습니다.',
    },
  },
  { key: 'disabled', props: { disabled: true } },
];

const cellLabel = {
  font: '500 10px var(--ui-font-data)',
  opacity: 0.65,
} as const;

/**
 * variant x state 전체 매트릭스.
 * 툴바에서 테마를 바꿔도 DOM은 그대로다.
 */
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
            <Input
              key={variant}
              {...args}
              {...row.props}
              variant={variant}
              maxLength={40}
              showCount
              leading={<MailIcon />}
              readOnly
            />
          ))}
        </Fragment>
      ))}
    </div>
  ),
};

/** 글자수와 지우기 버튼이 실제로 동작하는 제어 예시. */
export const Interactive: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [value, setValue] = useState('마늘 간장 두부조림');
    return (
      <div style={{ maxWidth: 420 }}>
        <Input
          {...args}
          label="레시피 이름"
          value={value}
          maxLength={40}
          showCount
          showClear
          onChange={(event) => {
            args.onChange?.(event);
            setValue(event.target.value);
          }}
          onClear={() => {
            args.onClear?.();
            setValue('');
          }}
          status={value.length > 40 ? 'error' : 'default'}
          helperText={
            value.length > 40 ? '이름은 40자까지 넣을 수 있습니다.' : undefined
          }
        />
      </div>
    );
  },
};

function ClearButtonDemo(args: InputProps) {
  const [value, setValue] = useState('https://example.com/recipe');
  return (
    <div style={{ display: 'grid', gap: 18, maxWidth: 420 }}>
      <div>
        <strong>표시: 값 있음 + 실제 focus + showClear</strong>
        <p>
          첫 입력에 focus가 있습니다. Tab으로 지우기 버튼을 선택할 수도
          있습니다.
        </p>
        <Input
          {...args}
          label="레시피 링크"
          type="url"
          value={value}
          autoFocus
          showClear
          onChange={(event) => setValue(event.target.value)}
          onClear={() => {
            args.onClear?.();
            setValue('');
          }}
        />
      </div>
      <div>
        <strong>비표시: 기본값 showClear=false</strong>
        <Input
          {...args}
          label="기본값"
          value="https://example.com/recipe"
          onChange={() => {}}
        />
      </div>
      <div>
        <strong>비표시: 값은 있지만 focus 없음</strong>
        <Input
          {...args}
          label="focus 없음"
          value="https://example.com/recipe"
          showClear
          onChange={() => {}}
        />
      </div>
      <div>
        <strong>비표시: 빈 값</strong>
        <Input {...args} label="빈 값" value="" showClear onChange={() => {}} />
      </div>
      <div>
        <strong>비표시: disabled / readOnly</strong>
        <Input
          {...args}
          label="비활성"
          value="https://example.com/recipe"
          showClear
          disabled
        />
        <Input
          {...args}
          label="읽기 전용"
          value="https://example.com/recipe"
          showClear
          readOnly
        />
      </div>
    </div>
  );
}

export const ClearButton: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => <ClearButtonDemo {...args} />,
};
