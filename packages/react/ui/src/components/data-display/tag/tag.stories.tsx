import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Tag, TagToggle } from './index.js';

const meta = {
  title: 'React UI/Data Display/Tag',
  id: 'components-tag',
  component: Tag,
  args: { children: '한식' },
} satisfies Meta<typeof Tag>;
export default meta;
type Story = StoryObj<typeof meta>;
function TagExamples() {
  const [selected, setSelected] = useState(true);
  const [removed, setRemoved] = useState(false);
  return (
    <div style={{ display: 'grid', gap: 20, maxWidth: 400 }}>
      <section>
        <p>기본 표시</p>
        <Tag>한식</Tag> <Tag>간식</Tag>
      </section>
      <section>
        <p>선택 / 비활성</p>
        <TagToggle selected={selected} onSelectedChange={setSelected}>
          채식
        </TagToggle>{' '}
        <TagToggle selected={false} disabled onSelectedChange={() => {}}>
          선택 불가
        </TagToggle>
      </section>
      <section>
        <p>삭제 가능</p>
        {!removed ? (
          <Tag onRemove={() => setRemoved(true)} removeLabel="감자 태그 제거">
            감자
          </Tag>
        ) : (
          <span role="status">태그가 제거됐어요.</span>
        )}
      </section>
      <section style={{ width: 180 }}>
        <p>긴 태그</p>
        <Tag>오븐 없이 간단하게 만드는 감자 간식</Tag>
      </section>
    </div>
  );
}
export const Examples: Story = { render: () => <TagExamples /> };
