import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from './index.js';

describe('Checkbox - native input과 조작 계약', () => {
  it('label click과 Space로 체크 상태를 바꾸고 FormData에 값을 넣는다', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const inputRef = createRef<HTMLInputElement>();
    const { container } = render(
      <form>
        <Checkbox
          ref={inputRef}
          name="tag"
          value="onepan"
          onCheckedChange={onCheckedChange}
        >
          원팬
        </Checkbox>
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    const checkbox = screen.getByRole('checkbox', { name: '원팬' });
    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
    expect(inputRef.current).toHaveAttribute('type', 'checkbox');
    expect(new FormData(form).has('tag')).toBe(false);

    await user.click(screen.getByText('원팬'));
    expect(checkbox).toBeChecked();
    expect(checkbox).toHaveAttribute('data-checked');
    expect(onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything());
    expect(new FormData(form).get('tag')).toBe('onepan');

    await act(async () => form.reset());
    expect(checkbox).not.toBeChecked();
    expect(new FormData(form).has('tag')).toBe(false);

    checkbox.focus();
    await user.keyboard(' ');
    expect(checkbox).toBeChecked();
    expect(onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything());
    expect(new FormData(form).get('tag')).toBe('onepan');
  });

  it('제어 값과 readOnly·disabled 상태를 유지한다', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [checked, setChecked] = useState(false);
      return (
        <Checkbox checked={checked} onCheckedChange={setChecked}>
          제어
        </Checkbox>
      );
    }
    render(
      <>
        <Controlled />
        <Checkbox readOnly>읽기 전용</Checkbox>
        <Checkbox disabled>비활성</Checkbox>
      </>,
    );
    await user.click(screen.getByText('제어'));
    expect(screen.getByRole('checkbox', { name: '제어' })).toBeChecked();
    await user.click(screen.getByText('읽기 전용'));
    expect(
      screen.getByRole('checkbox', { name: '읽기 전용' }),
    ).not.toBeChecked();
    await user.click(screen.getByText('비활성'));
    expect(screen.getByRole('checkbox', { name: '비활성' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: '비활성' })).toHaveAttribute(
      'data-disabled',
    );
  });

  it('처음 체크된 비제어 값은 form reset 후 다시 체크된다', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <Checkbox name="tag" value="onepan" defaultChecked>
          원팬
        </Checkbox>
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    const checkbox = screen.getByRole('checkbox', { name: '원팬' });
    expect(checkbox).toBeChecked();
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
    await act(async () => form.reset());
    expect(checkbox).toBeChecked();
    expect(new FormData(form).get('tag')).toBe('onepan');
  });

  it('form reset이 취소되면 체크 상태와 FormData를 유지한다', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form onReset={(event) => event.preventDefault()}>
        <Checkbox name="tag" value="onepan">
          원팬
        </Checkbox>
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    const checkbox = screen.getByRole('checkbox', { name: '원팬' });
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(new FormData(form).get('tag')).toBe('onepan');
    await act(async () => form.reset());
    expect(checkbox).toBeChecked();
    expect(new FormData(form).get('tag')).toBe('onepan');
  });

  it('onCheckedChange가 취소하면 체크 상태와 FormData가 그대로 남는다', async () => {
    const user = userEvent.setup();
    const requested: boolean[] = [];
    const { container } = render(
      <form>
        <Checkbox
          name="tag"
          value="onepan"
          onCheckedChange={(nextChecked, details) => {
            requested.push(nextChecked);
            details.cancel();
          }}
        >
          원팬
        </Checkbox>
      </form>,
    );
    const checkbox = screen.getByRole('checkbox', { name: '원팬' });
    const form = container.querySelector('form') as HTMLFormElement;
    await user.click(checkbox);
    expect(requested).toEqual([true]);
    expect(checkbox).not.toBeChecked();
    expect(new FormData(form).has('tag')).toBe(false);
  });

  it('indeterminate는 접근성 상태와 native input property에 반영된다', () => {
    const inputRef = createRef<HTMLInputElement>();
    render(
      <Checkbox ref={inputRef} indeterminate>
        부분선택
      </Checkbox>,
    );
    expect(screen.getByRole('checkbox', { name: '부분선택' })).toHaveAttribute(
      'aria-checked',
      'mixed',
    );
    expect(screen.getByRole('checkbox', { name: '부분선택' })).toHaveAttribute(
      'data-indeterminate',
    );
    expect(inputRef.current?.indeterminate).toBe(true);
  });

  it('callback input ref의 cleanup은 unmount 때 한 번 호출된다', () => {
    const cleanup = vi.fn();
    const callbackRef = vi.fn(() => cleanup);
    const { unmount } = render(<Checkbox ref={callbackRef}>원팬</Checkbox>);
    expect(callbackRef).toHaveBeenCalledExactlyOnceWith(
      expect.any(HTMLInputElement),
    );
    unmount();
    expect(cleanup).toHaveBeenCalledOnce();
  });
});

it('toggles the custom indicator when the label is clicked', async () => {
  render(
    <Checkbox.Root>
      <Checkbox.Box>
        <Checkbox.Indicator>완료</Checkbox.Indicator>
      </Checkbox.Box>
      <Checkbox.Label>전체 선택</Checkbox.Label>
    </Checkbox.Root>,
  );
  await userEvent.setup().click(screen.getByText('전체 선택'));
  expect(screen.getByRole('checkbox')).toBeChecked();
  expect(screen.getByText('완료')).toBeInTheDocument();
});

it('keeps submitted values consistent with a controlled checkbox after form reset', async () => {
  function Form() {
    const [checked, setChecked] = useState(false);
    return (
      <form>
        <Checkbox
          name="tag"
          value="mint"
          checked={checked}
          onCheckedChange={setChecked}
        >
          민트
        </Checkbox>
      </form>
    );
  }
  const { container } = render(<Form />);
  const form = container.querySelector('form')!;
  const box = screen.getByRole('checkbox');
  const user = userEvent.setup();
  for (const expected of [true, false]) {
    await user.click(box);
    await act(async () => form.reset());
    expect(box).toHaveAttribute('aria-checked', String(expected));
    expect(new FormData(form).get('tag')).toBe(expected ? 'mint' : null);
  }
});
