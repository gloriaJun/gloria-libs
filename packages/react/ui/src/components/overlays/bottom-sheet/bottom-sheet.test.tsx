import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { BottomSheet } from './index.js';

describe('BottomSheet', () => {
  it('열기 버튼에서 시트를 열면 제목·본문·고정 footer가 접근 가능하다', async () => {
    const user = userEvent.setup();
    function Example() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>열기</button>
          <BottomSheet
            open={open}
            onOpenChange={setOpen}
            title="필터 설정"
            subtitle="표시할 항목을 선택하세요"
            headerActions={<button>초기화</button>}
            footer={<button>적용</button>}
          >
            <p>설정 목록</p>
          </BottomSheet>
        </>
      );
    }
    render(<Example />);
    await user.click(screen.getByRole('button', { name: '열기' }));
    const dialog = screen.getByRole('dialog', { name: '필터 설정' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveTextContent('표시할 항목을 선택하세요');
    expect(dialog.querySelector('.ui-dialog-surface__body')).toHaveTextContent(
      '설정 목록',
    );
    expect(dialog.querySelector('.ui-dialog-surface__footer')).toContainElement(
      screen.getByRole('button', { name: '적용' }),
    );
    expect(screen.getByRole('button', { name: '초기화' })).toBeInTheDocument();
    expect(dialog).toHaveAttribute('data-presentation', 'sheet');
  });

  it('닫기 버튼과 ESC는 controlled 상태 변경을 요청하고 원래 버튼에 포커스를 돌린다', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const opener = document.createElement('button');
    opener.textContent = '열기';
    document.body.append(opener);
    opener.focus();
    const { rerender, unmount } = render(
      <BottomSheet open onOpenChange={onOpenChange} title="상담">
        본문
      </BottomSheet>,
    );
    await user.click(screen.getByRole('button', { name: '닫기' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    rerender(
      <BottomSheet open={false} onOpenChange={onOpenChange} title="상담">
        본문
      </BottomSheet>,
    );
    await waitFor(() => expect(opener).toHaveFocus());
    rerender(
      <BottomSheet open onOpenChange={onOpenChange} title="상담">
        본문
      </BottomSheet>,
    );
    screen.getByRole('dialog', { name: '상담' }).focus();
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledTimes(2);
    unmount();
    opener.remove();
  });
});

it('names the custom dialog and closes it with the slotted action', async () => {
  const onOpenChange = vi.fn();
  render(
    <BottomSheet.Root open onOpenChange={onOpenChange}>
      <BottomSheet.Header>
        <BottomSheet.Title>안내</BottomSheet.Title>
        <BottomSheet.Description>더 알아보기</BottomSheet.Description>
      </BottomSheet.Header>
      <BottomSheet.Body>내용</BottomSheet.Body>
      <BottomSheet.Footer>
        <BottomSheet.Close aria-label="확인">확인</BottomSheet.Close>
      </BottomSheet.Footer>
    </BottomSheet.Root>,
  );
  expect(
    await screen.findByRole('dialog', { name: '안내' }),
  ).toHaveAccessibleDescription('더 알아보기');
  await userEvent.setup().click(screen.getByRole('button', { name: '확인' }));
  expect(onOpenChange).toHaveBeenCalledWith(false);
});
