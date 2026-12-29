import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './index.js';

function ControlledSearch({
  showClear = false,
  disabled = false,
  onSearch,
}: {
  showClear?: boolean;
  disabled?: boolean;
  onSearch: (query: string) => void;
}) {
  const [value, setValue] = useState('  두부  ');
  return (
    <SearchBar
      label="레시피 검색"
      value={value}
      onValueChange={setValue}
      onSearch={onSearch}
      showClear={showClear}
      disabled={disabled}
    />
  );
}

describe('SearchBar', () => {
  it('label이 있는 제어 입력을 수정하고 Enter와 버튼으로 공백을 제거한 검색어를 제출한다', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<ControlledSearch onSearch={onSearch} />);
    const input = screen.getByRole('searchbox', { name: '레시피 검색' });
    expect(input).toHaveValue('  두부  ');
    await user.clear(input);
    await user.type(input, '  파스타  {Enter}');
    expect(input).toHaveValue('  파스타  ');
    expect(onSearch).toHaveBeenCalledExactlyOnceWith('파스타');
    await user.click(screen.getByRole('button', { name: '검색' }));
    expect(onSearch).toHaveBeenCalledTimes(2);
    expect(onSearch).toHaveBeenLastCalledWith('파스타');
  });

  it('빈 값과 IME 조합 중 Enter는 검색하지 않는다', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<ControlledSearch onSearch={onSearch} />);
    const input = screen.getByRole('searchbox', { name: '레시피 검색' });
    await user.clear(input);
    await user.type(input, '   ');
    await user.keyboard('{Enter}');
    expect(onSearch).not.toHaveBeenCalled();
    await user.type(input, '두부');
    fireEvent.compositionStart(input);
    expect(fireEvent.keyDown(input, { key: 'Enter', isComposing: true })).toBe(
      false,
    );
    fireEvent.submit(input.closest('form') as HTMLFormElement);
    expect(onSearch).not.toHaveBeenCalled();
    fireEvent.compositionEnd(input);
    expect(fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 })).toBe(
      false,
    );
    await user.keyboard('{Enter}');
    expect(onSearch).toHaveBeenCalledExactlyOnceWith('두부');
  });

  it('showClear는 기본 숨김이며 켜면 지운 뒤 입력 focus를 유지하고 검색하지 않는다', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const { rerender } = render(<ControlledSearch onSearch={onSearch} />);
    const input = screen.getByRole('searchbox', { name: '레시피 검색' });
    await user.click(input);
    expect(
      screen.queryByRole('button', { name: '입력 지우기' }),
    ).not.toBeInTheDocument();
    rerender(<ControlledSearch onSearch={onSearch} showClear />);
    await user.click(screen.getByRole('button', { name: '입력 지우기' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('disabled면 입력과 제출 버튼이 동작하지 않는다', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<ControlledSearch onSearch={onSearch} disabled />);
    const input = screen.getByRole('searchbox', { name: '레시피 검색' });
    expect(input).toBeDisabled();
    expect(screen.getByRole('button', { name: '검색' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: '검색' }));
    expect(onSearch).not.toHaveBeenCalled();
  });
});

it('submits a trimmed query through a custom search action', async () => {
  const onSearch = vi.fn();
  render(
    <SearchBar.Root
      label="검색"
      value="  딸기  "
      onValueChange={vi.fn()}
      onSearch={onSearch}
    >
      <SearchBar.Input />
      <SearchBar.Submit>찾기</SearchBar.Submit>
    </SearchBar.Root>,
  );
  await userEvent.setup().click(screen.getByRole('button', { name: '찾기' }));
  expect(onSearch).toHaveBeenCalledWith('딸기');
});
