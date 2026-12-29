import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { PopupExample } from './chatbot-popup.stories.js';

it('채팅 예제에서 입력 중 Enter는 전송하지 않고 완료 뒤 form submit이 한 번 전송한다', async () => {
  const user = userEvent.setup();
  render(<PopupExample presentation="floating" />);
  await user.click(screen.getByRole('button', { name: '채팅 열기' }));
  const input = screen.getByRole('textbox', { name: '메시지' });
  const send = screen.getByRole('button', { name: '메시지 보내기' });
  expect(send).toBeDisabled();
  await user.type(input, '초안');
  fireEvent.compositionStart(input);
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
  fireEvent.submit(input.closest('form') as HTMLFormElement);
  expect(screen.queryByText('초안')).not.toBeInTheDocument();
  expect(input).toHaveValue('초안');
  fireEvent.compositionEnd(input);
  fireEvent.submit(input.closest('form') as HTMLFormElement);
  expect(screen.getByText('초안')).toBeInTheDocument();
  expect(input).toHaveValue('');
  expect(send).toBeDisabled();
});

it('채팅 예제에서 입력 지우기를 누르면 초안과 전송 가능 상태가 초기화된다', async () => {
  const user = userEvent.setup();
  render(<PopupExample presentation="floating" />);
  await user.click(screen.getByRole('button', { name: '채팅 열기' }));
  const input = screen.getByRole('textbox', { name: '메시지' });
  await user.type(input, '보낼 내용');
  expect(screen.getByRole('button', { name: '메시지 보내기' })).toBeEnabled();
  await user.click(screen.getByRole('button', { name: '입력 지우기' }));
  expect(input).toHaveValue('');
  expect(screen.getByRole('button', { name: '메시지 보내기' })).toBeDisabled();
});
