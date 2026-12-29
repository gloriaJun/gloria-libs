import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ChatbotPopup } from './index.js';

describe('ChatbotPopup', () => {
  it('floating에서 배경을 편집해도 팝업이 열려 있고 배경에 포커스를 둘 수 있다', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const bodyStyle = document.body.getAttribute('style');
    render(
      <>
        <input aria-label="배경 메모" />
        <ChatbotPopup
          presentation="floating"
          open
          onOpenChange={onOpenChange}
          title="도움말"
          composer={<textarea aria-label="메시지" />}
        >
          대화
        </ChatbotPopup>
      </>,
    );
    const dialog = screen.getByRole('dialog', { name: '도움말' });
    expect(dialog).not.toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('data-presentation', 'floating');
    await user.type(screen.getByRole('textbox', { name: '배경 메모' }), '수정');
    expect(screen.getByRole('textbox', { name: '배경 메모' })).toHaveValue(
      '수정',
    );
    expect(screen.getByRole('textbox', { name: '배경 메모' })).toHaveFocus();
    expect(dialog).toBeVisible();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(document.body.getAttribute('style')).toBe(bodyStyle);
  });

  it('presentation을 바꾸면 sheet는 modal이 되고 floating은 nonmodal로 복귀한다', () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <ChatbotPopup
        presentation="floating"
        open
        onOpenChange={onOpenChange}
        title="도움말"
      >
        대화
      </ChatbotPopup>,
    );
    expect(screen.getByRole('dialog', { name: '도움말' })).not.toHaveAttribute(
      'aria-modal',
      'true',
    );
    rerender(
      <ChatbotPopup
        presentation="sheet"
        open
        onOpenChange={onOpenChange}
        title="도움말"
      >
        대화
      </ChatbotPopup>,
    );
    const sheet = screen.getByRole('dialog', { name: '도움말' });
    expect(sheet).toHaveAttribute('aria-modal', 'true');
    fireEvent.keyDown(sheet, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenCalledWith(false);
    rerender(
      <ChatbotPopup
        presentation="floating"
        open
        onOpenChange={onOpenChange}
        title="도움말"
      >
        대화
      </ChatbotPopup>,
    );
    expect(screen.getByRole('dialog', { name: '도움말' })).not.toHaveAttribute(
      'aria-modal',
      'true',
    );
  });

  it('floating 안에서 ESC를 누르면 닫기를 요청하지만 배경의 ESC는 유지한다', () => {
    const onOpenChange = vi.fn();
    render(
      <>
        <input aria-label="배경 메모" />
        <ChatbotPopup
          presentation="floating"
          open
          onOpenChange={onOpenChange}
          title="도움말"
        >
          <button>팝업 버튼</button>
        </ChatbotPopup>
      </>,
    );
    fireEvent.keyDown(screen.getByRole('button', { name: '팝업 버튼' }), {
      key: 'Escape',
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
    fireEvent.keyDown(screen.getByRole('textbox', { name: '배경 메모' }), {
      key: 'Escape',
    });
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it('floating 닫기 뒤 이전 버튼으로 포커스가 복귀한다', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const opener = document.createElement('button');
    opener.textContent = '열기';
    document.body.append(opener);
    opener.focus();
    const { rerender, unmount } = render(
      <ChatbotPopup
        presentation="floating"
        open
        onOpenChange={onOpenChange}
        title="도움말"
      >
        대화
      </ChatbotPopup>,
    );
    await user.click(screen.getByRole('button', { name: '닫기' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    rerender(
      <ChatbotPopup
        presentation="floating"
        open={false}
        onOpenChange={onOpenChange}
        title="도움말"
      >
        대화
      </ChatbotPopup>,
    );
    await waitFor(() => expect(opener).toHaveFocus());
    unmount();
    opener.remove();
  });

  it('sheet와 floating 모두 composer를 footer에 넣고 기본 avatar를 표시한다', () => {
    const onOpenChange = vi.fn();
    const props = {
      open: true,
      onOpenChange,
      title: '도움말',
      subtitle: '질문을 남겨 주세요',
      composer: <input aria-label="메시지" />,
      children: '대화',
    };
    const { rerender } = render(
      <ChatbotPopup {...props} presentation="floating" />,
    );
    let dialog = screen.getByRole('dialog', { name: '도움말' });
    expect(dialog.querySelector('.ui-dialog-surface__footer')).toContainElement(
      screen.getByRole('textbox', { name: '메시지' }),
    );
    expect(
      dialog.querySelector('.ui-chatbot-popup__avatar'),
    ).toBeInTheDocument();
    expect(
      dialog.querySelector('.ui-chatbot-popup__avatar svg'),
    ).toHaveAttribute('width', '28');
    rerender(<ChatbotPopup {...props} presentation="sheet" />);
    dialog = screen.getByRole('dialog', { name: '도움말' });
    expect(dialog.querySelector('.ui-dialog-surface__footer')).toContainElement(
      screen.getByRole('textbox', { name: '메시지' }),
    );
    expect(
      dialog.querySelector('.ui-chatbot-popup__avatar'),
    ).toBeInTheDocument();
  });

  it('floating portal은 렌더 위치의 테마 범위에 남고 테마 변경을 따른다', () => {
    const onOpenChange = vi.fn();
    const { container, rerender } = render(
      <div data-ui-theme="light">
        <ChatbotPopup
          presentation="floating"
          open
          onOpenChange={onOpenChange}
          title="도움말"
        >
          대화
        </ChatbotPopup>
      </div>,
    );
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).toContainElement(
      screen.getByRole('dialog', { name: '도움말' }),
    );
    rerender(
      <div data-ui-theme="dark">
        <ChatbotPopup
          presentation="floating"
          open
          onOpenChange={onOpenChange}
          title="도움말"
        >
          대화
        </ChatbotPopup>
      </div>,
    );
    expect(
      screen.getByRole('dialog', { name: '도움말' }).closest('[data-ui-theme]'),
    ).toHaveAttribute('data-ui-theme', 'dark');
  });
});

it('names the custom dialog and closes it with the slotted action', async () => {
  const onOpenChange = vi.fn();
  render(
    <ChatbotPopup.Root open onOpenChange={onOpenChange} presentation="floating">
      <ChatbotPopup.Header>
        <ChatbotPopup.Title>안내</ChatbotPopup.Title>
        <ChatbotPopup.Description>더 알아보기</ChatbotPopup.Description>
      </ChatbotPopup.Header>
      <ChatbotPopup.Body>내용</ChatbotPopup.Body>
      <ChatbotPopup.Footer>
        <ChatbotPopup.Close aria-label="확인">확인</ChatbotPopup.Close>
      </ChatbotPopup.Footer>
    </ChatbotPopup.Root>,
  );
  expect(
    await screen.findByRole('dialog', { name: '안내' }),
  ).toHaveAccessibleDescription('더 알아보기');
  await userEvent.setup().click(screen.getByRole('button', { name: '확인' }));
  expect(onOpenChange).toHaveBeenCalledWith(false);
});
