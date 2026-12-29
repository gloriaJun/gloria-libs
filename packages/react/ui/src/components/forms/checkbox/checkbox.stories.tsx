import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Checkbox } from './index.js';

const meta = {
  title: 'React UI/Forms/Checkbox',
  id: 'components-checkbox',
  component: Checkbox,
  args: { children: '원팬', onCheckedChange: fn() },
  argTypes: { size: { control: 'inline-radio', options: ['md', 'lg'] } },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** 체크·부분선택·비활성 상태를 Base UI 속성으로 확인한다. */
export const StateMatrix: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        <Checkbox defaultChecked={false} onCheckedChange={args.onCheckedChange}>
          원팬
        </Checkbox>
        <Checkbox defaultChecked onCheckedChange={args.onCheckedChange}>
          밀프렙
        </Checkbox>
        <Checkbox indeterminate onCheckedChange={args.onCheckedChange}>
          에어프라이어
        </Checkbox>
        <Checkbox defaultChecked disabled>
          원팬
        </Checkbox>
        <Checkbox disabled>밀프렙</Checkbox>
      </div>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        <Checkbox size="lg" defaultChecked>
          큰 크기
        </Checkbox>
        <Checkbox size="lg" indeterminate>
          큰 크기 부분선택
        </Checkbox>
      </div>
    </div>
  ),
};

/** 상위 체크박스가 하위 선택 상태를 부분선택으로 요약하는 예시. */
export const Interactive: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [tags, setTags] = useState<string[]>(['밀프렙']);
    const all = ['원팬', '밀프렙', '에어프라이어'];
    const toggle = (tag: string) =>
      setTags((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
      );

    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <Checkbox
          checked={tags.length === all.length}
          indeterminate={tags.length > 0 && tags.length < all.length}
          onCheckedChange={(checked, details) => {
            args.onCheckedChange?.(checked, details);
            setTags(checked ? all : []);
          }}
        >
          고정 태그 전체
        </Checkbox>
        <div style={{ display: 'grid', gap: 8, paddingInlineStart: 26 }}>
          {all.map((tag) => (
            <Checkbox
              key={tag}
              checked={tags.includes(tag)}
              onCheckedChange={(checked, details) => {
                args.onCheckedChange?.(checked, details);
                toggle(tag);
              }}
            >
              {tag}
            </Checkbox>
          ))}
        </div>
      </div>
    );
  },
};
