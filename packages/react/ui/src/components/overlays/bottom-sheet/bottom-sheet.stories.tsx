import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button } from '../../actions/button/index.js';
import { Checkbox } from '../../forms/checkbox/index.js';
import { BottomSheet } from './index.js';

function SheetExample({
  long = false,
  interactive = false,
}: {
  long?: boolean;
  interactive?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [showCompleted, setShowCompleted] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const [applied, setApplied] = useState('');
  return (
    <div style={{ minHeight: 420, padding: 24 }}>
      <Button onClick={() => setOpen(true)}>Bottom popup 열기</Button>
      {applied && <p role="status">{applied}</p>}
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title={
          long
            ? '표시 항목과 정렬 기준을 자세히 확인하는 긴 필터 설정 제목'
            : '표시 설정'
        }
        subtitle="표시할 항목을 선택하세요"
        headerActions={
          interactive ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowCompleted(true);
                setShowArchived(false);
              }}
            >
              초기화
            </Button>
          ) : undefined
        }
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button variant="outline" onClick={() => setOpen(false)}>
              취소
            </Button>
            <Button
              onClick={() => {
                setApplied('설정이 적용되었습니다.');
                setOpen(false);
              }}
            >
              적용
            </Button>
          </div>
        }
      >
        <div style={{ display: 'grid', gap: 16 }}>
          <p style={{ margin: 0 }}>목록에 표시할 상태를 선택하세요.</p>
          <Checkbox checked={showCompleted} onCheckedChange={setShowCompleted}>
            완료 항목
          </Checkbox>
          <Checkbox checked={showArchived} onCheckedChange={setShowArchived}>
            보관 항목
          </Checkbox>
          {long &&
            Array.from({ length: 30 }, (_, index) => (
              <p key={index} style={{ margin: 0 }}>
                추가 필터 {index + 1}: 긴 내용을 스크롤해도 적용 버튼은 아래에
                유지됩니다.
              </p>
            ))}
        </div>
      </BottomSheet>
    </div>
  );
}

const meta = {
  title: 'React UI/Overlays/BottomSheet',
  id: 'components-bottomsheet',
  component: BottomSheet,
  args: {
    open: false,
    onOpenChange: () => {},
    title: '표시 설정',
    children: '',
  },
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof BottomSheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <SheetExample /> };
export const LongContent: Story = { render: () => <SheetExample long /> };
export const Interactive: Story = {
  render: () => <SheetExample interactive />,
};
