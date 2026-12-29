/**
 * variant가 구조를 실제로 가르는지, 상태 축이 메시지와 aria를 함께 바꾸는지 확인한다.
 *
 * jsdom에는 계산된 스타일이 없으므로 CSS 차이는 여기서 잡히지 않는다(시각 회귀는 Argos가
 * 맡는다). 이 파일이 지키는 것은 "세 variant가 CSS로만 갈리지 않는다"는 계약이다.
 */
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Input } from './index.js';

function renderInput(props: Partial<React.ComponentProps<typeof Input>> = {}) {
  const { container } = render(<Input label="레시피 이름" {...props} />);
  const field = container.querySelector('.ui-field') as HTMLElement;
  const box = container.querySelector('.ui-field__box') as HTMLElement;
  const caption = container.querySelector('.ui-field__caption') as HTMLElement;
  return { container, field, box, caption };
}

describe('Input - variant가 구조를 가른다', () => {
  it('outlined와 filled는 캡션을 상자 안에 렌더한다', () => {
    for (const variant of ['outlined', 'filled'] as const) {
      const { box, caption } = renderInput({ variant });
      expect(box.contains(caption)).toBe(true);
      expect(caption.parentElement).toHaveClass('ui-field__stack');
    }
  });

  it('underlined는 캡션을 상자 밖, .ui-field의 직계 자식으로 렌더한다', () => {
    const { field, box, caption } = renderInput({ variant: 'underlined' });
    expect(box.contains(caption)).toBe(false);
    expect(caption.parentElement).toBe(field);
  });

  it('세 variant의 캡션 위치가 서로 같지 않다', () => {
    const paths = (['outlined', 'underlined', 'filled'] as const).map(
      (variant) => {
        const { box, caption } = renderInput({ variant });
        return box.contains(caption) ? 'inside-box' : 'outside-box';
      },
    );
    expect(new Set(paths).size).toBeGreaterThan(1);
  });

  it('variant 값이 data 속성으로 나간다', () => {
    for (const variant of ['outlined', 'underlined', 'filled'] as const) {
      const { field } = renderInput({ variant });
      expect(field).toHaveAttribute('data-variant', variant);
    }
  });
});

describe('Input - 필수 표시', () => {
  it('required면 캡션에 별표가 붙고, 그 별표는 접근성 트리에서 빠진다', () => {
    const { caption } = renderInput({ required: true });
    const star = caption.querySelector('.ui-field__required');

    expect(star).not.toBeNull();
    expect(star).toHaveTextContent('*');
    expect(star).toHaveAttribute('aria-hidden', 'true');

    /*
     * getByRole은 접근 가능한 이름을 accname 규칙대로 계산한다(aria-hidden 하위 제외).
     * getByLabelText는 label.textContent로 매칭해서 별표가 섞이므로 여기서는 쓰지 않는다 -
     * 스크린리더가 실제로 읽는 값을 확인하는 쪽이 이 테스트의 목적이다.
     */
    expect(screen.getByRole('textbox', { name: '레시피 이름' })).toBeRequired();
  });

  it('required가 없으면 별표도 없다', () => {
    const { caption } = renderInput();
    expect(caption.querySelector('.ui-field__required')).toBeNull();
    expect(screen.getByLabelText('레시피 이름')).not.toBeRequired();
  });
});

describe('Input - error/success는 메시지와 aria-invalid를 함께 바꾼다', () => {
  it('error는 aria-invalid를 켜고 오류 메시지를 연결한다', () => {
    const { field } = renderInput({
      status: 'error',
      helperText: '이름을 입력해 주세요.',
    });
    const control = screen.getByLabelText('레시피 이름');

    expect(field).toHaveAttribute('data-state', 'error');
    expect(control).toHaveAttribute('aria-invalid', 'true');

    const helpId = control.getAttribute('aria-describedby');
    expect(helpId).toBeTruthy();
    expect(document.getElementById(helpId as string)).toHaveTextContent(
      '이름을 입력해 주세요.',
    );
  });

  it('success는 aria-invalid를 켜지 않고 메시지만 바꾼다', () => {
    const { field } = renderInput({
      status: 'success',
      helperText: '저장할 준비가 됐어요.',
    });
    const control = screen.getByLabelText('레시피 이름');

    expect(field).toHaveAttribute('data-state', 'success');
    expect(control).not.toHaveAttribute('aria-invalid');

    const helpId = control.getAttribute('aria-describedby');
    expect(document.getElementById(helpId as string)).toHaveTextContent(
      '저장할 준비가 됐어요.',
    );
  });

  it('기본 상태에는 aria-invalid가 없다', () => {
    renderInput({ helperText: '저장 후에도 고칠 수 있어요.' });
    expect(screen.getByLabelText('레시피 이름')).not.toHaveAttribute(
      'aria-invalid',
    );
  });

  it('disabled는 status와 별개로 data-state를 덮는다', () => {
    const { field } = renderInput({ disabled: true, status: 'error' });
    expect(field).toHaveAttribute('data-state', 'disabled');
  });
});

describe('Input - labelHidden', () => {
  it('캡션을 눈에서만 감추고 접근성 트리에는 남긴다', () => {
    const { caption, field } = renderInput({ labelHidden: true });

    expect(field).toHaveAttribute('data-label', 'hidden');
    // display:none이면 접근 가능한 이름이 사라진다. 그 회귀를 여기서 잡는다.
    expect(caption).toBeInTheDocument();
    expect(
      screen.getByRole('textbox', { name: '레시피 이름' }),
    ).toBeInTheDocument();
  });

  it('기본값에서는 감추지 않는다', () => {
    expect(renderInput().field).not.toHaveAttribute('data-label');
  });
});

describe('Input - 감춘 캡션은 자리도 비운다', () => {
  it('labelHidden이면 상자가 캡션 몫의 최소 높이를 잡지 않는다', () => {
    /*
     * jsdom에 계산된 스타일은 없지만, 이 규칙이 걸리는 훅(data-label)이 상자 조상에
     * 실제로 붙는지는 여기서 지킬 수 있다. 높이 자체의 회귀는 Argos가 잡는다.
     */
    const { box, field } = renderInput({ labelHidden: true });
    expect(field).toHaveAttribute('data-label', 'hidden');
    expect(field.contains(box)).toBe(true);
  });
});

describe('Input - 입력 지우기', () => {
  it('callback ref cleanup은 ref 교체와 unmount 때 각각 한 번만 호출된다', () => {
    const firstCleanup = vi.fn();
    const secondCleanup = vi.fn();
    const firstRef = vi.fn(() => firstCleanup);
    const secondRef = vi.fn(() => secondCleanup);
    const { rerender, unmount } = render(<Input label="링크" ref={firstRef} />);
    const input = screen.getByRole('textbox', { name: '링크' });

    expect(firstRef).toHaveBeenCalledExactlyOnceWith(input);
    rerender(
      <Input label="링크" ref={firstRef} placeholder="링크를 입력하세요" />,
    );
    expect(firstRef).toHaveBeenCalledExactlyOnceWith(input);
    expect(firstCleanup).not.toHaveBeenCalled();

    rerender(<Input label="링크" ref={secondRef} />);
    expect(firstCleanup).toHaveBeenCalledOnce();
    expect(secondRef).toHaveBeenCalledExactlyOnceWith(input);

    unmount();
    expect(firstCleanup).toHaveBeenCalledOnce();
    expect(secondCleanup).toHaveBeenCalledOnce();
  });

  it('제어 입력에서 Tab으로 지우기를 선택해 눌러도 값만 비고 입력에 focus가 돌아오며 form이 제출되지 않는다', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const inputRef = createRef<HTMLInputElement>();
    function ControlledInput() {
      const [value, setValue] = useState('https://example.com');
      return (
        <form onSubmit={onSubmit}>
          <Input
            ref={inputRef}
            label="링크"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onClear={() => setValue('')}
            showClear
          />
        </form>
      );
    }

    render(<ControlledInput />);
    const input = screen.getByRole('textbox', { name: '링크' });
    expect(inputRef.current).toBe(input);
    act(() => input.focus());
    const clear = screen.getByRole('button', { name: '입력 지우기' });
    await user.tab();
    expect(clear).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('button', { name: '입력 지우기' }),
    ).not.toBeInTheDocument();
  });

  it('기본 showClear=false면 값과 onClear가 있고 실제 focus해도 지우기 버튼을 숨긴다', () => {
    renderInput({ value: '링크', onClear: vi.fn() });
    act(() => screen.getByRole('textbox', { name: '레시피 이름' }).focus());
    expect(
      screen.queryByRole('button', { name: '입력 지우기' }),
    ).not.toBeInTheDocument();
  });

  it('showClear=true라도 blur하거나 focusVisible 스타일만 있으면 지우기 버튼을 숨긴다', () => {
    renderInput({
      value: '링크',
      onClear: vi.fn(),
      showClear: true,
      focusVisible: true,
    });
    const input = screen.getByRole('textbox', { name: '레시피 이름' });
    expect(
      screen.queryByRole('button', { name: '입력 지우기' }),
    ).not.toBeInTheDocument();
    act(() => input.focus());
    expect(
      screen.getByRole('button', { name: '입력 지우기' }),
    ).toBeInTheDocument();
    act(() => input.blur());
    expect(
      screen.queryByRole('button', { name: '입력 지우기' }),
    ).not.toBeInTheDocument();
  });

  it('autoFocus된 값 있는 입력은 처음부터 지우기 버튼을 표시한다', () => {
    renderInput({
      value: '링크',
      showClear: true,
      onClear: vi.fn(),
      autoFocus: true,
    });
    expect(screen.getByRole('textbox', { name: '레시피 이름' })).toHaveFocus();
    expect(
      screen.getByRole('button', { name: '입력 지우기' }),
    ).toBeInTheDocument();
  });

  it('마우스로 지우기를 눌러도 onFocus/onBlur와 onClear가 전달되고 입력 focus가 복귀한다', async () => {
    const user = userEvent.setup();
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    const onClear = vi.fn();
    renderInput({ value: '링크', showClear: true, onClear, onFocus, onBlur });
    const input = screen.getByRole('textbox', { name: '레시피 이름' });
    act(() => input.focus());
    await user.click(screen.getByRole('button', { name: '입력 지우기' }));
    expect(onClear).toHaveBeenCalledOnce();
    expect(onBlur).toHaveBeenCalledOnce();
    expect(onFocus).toHaveBeenCalledTimes(2);
    expect(input).toHaveFocus();
  });

  it.each([
    ['빈 값', { value: '' }],
    ['비활성', { value: '링크', disabled: true }],
    ['읽기 전용', { value: '링크', readOnly: true }],
  ])('%s에서는 지우기 버튼을 숨긴다', (_name, props) => {
    renderInput({ ...props, showClear: true, onClear: vi.fn() });
    act(() => screen.getByRole('textbox', { name: '레시피 이름' }).focus());
    expect(
      screen.queryByRole('button', { name: '입력 지우기' }),
    ).not.toBeInTheDocument();
  });

  it('showClear=true여도 onClear가 없으면 지우기 버튼을 만들지 않는다', () => {
    renderInput({ value: '링크', showClear: true });
    act(() => screen.getByRole('textbox', { name: '레시피 이름' }).focus());
    expect(
      screen.queryByRole('button', { name: '입력 지우기' }),
    ).not.toBeInTheDocument();
  });

  it('기존 onClear와 clearLabel은 showClear를 켰을 때 그대로 동작한다', () => {
    const onClear = vi.fn();
    renderInput({
      value: '링크',
      onClear,
      clearLabel: '링크 지우기',
      showClear: true,
    });
    act(() => screen.getByRole('textbox', { name: '레시피 이름' }).focus());
    const clear = screen.getByRole('button', { name: '링크 지우기' });
    expect(clear).toHaveAttribute('type', 'button');
    fireEvent.click(clear);
    expect(onClear).toHaveBeenCalledOnce();
    expect(screen.getByRole('textbox', { name: '레시피 이름' })).toHaveFocus();
  });

  it.each(['outlined', 'underlined', 'filled'] as const)(
    '%s에서 지우기 버튼은 입력 줄 안에 있다',
    (variant) => {
      const { container } = renderInput({
        variant,
        value: '링크',
        onClear: vi.fn(),
        showClear: true,
      });
      act(() => screen.getByRole('textbox', { name: '레시피 이름' }).focus());
      const line = container.querySelector('.ui-input__line');
      expect(line).toContainElement(
        screen.getByRole('textbox', { name: '레시피 이름' }),
      );
      expect(line).toContainElement(
        screen.getByRole('button', { name: '입력 지우기' }),
      );
    },
  );
});

describe('Input - 네이티브 폼 계약', () => {
  it('change는 HTMLInputElement를 전달하고 비제어 값은 form reset으로 복구된다', () => {
    const observed: string[] = [];
    const inputRef = createRef<HTMLInputElement>();
    const { container } = render(
      <form>
        <Input
          ref={inputRef}
          label="링크"
          name="link"
          defaultValue="처음"
          onChange={(event) =>
            observed.push(
              `${event.currentTarget.tagName}:${event.currentTarget.value}`,
            )
          }
        />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    const input = screen.getByRole('textbox', { name: '링크' });
    expect(inputRef.current).toBe(input);
    fireEvent.change(input, { target: { value: '수정' } });
    expect(observed).toEqual(['INPUT:수정']);
    expect(new FormData(form).get('link')).toBe('수정');
    form.reset();
    expect(input).toHaveValue('처음');
  });
});

it('connects the custom label and help to the control', () => {
  render(
    <Input.Root>
      <Input.Control>
        <Input.Prefix>✧</Input.Prefix>
        <Input.Stack>
          <Input.Label>이름</Input.Label>
          <Input.Field />
        </Input.Stack>
      </Input.Control>
      <Input.Description>필수 항목</Input.Description>
    </Input.Root>,
  );
  expect(screen.getByLabelText('이름')).toHaveAccessibleDescription(
    '필수 항목',
  );
});

it('keeps the external description alongside the field helper', () => {
  render(
    <>
      <p id="instructions">영문</p>
      <Input
        label="이름"
        aria-describedby="instructions"
        helperText="필수 항목"
      />
    </>,
  );
  expect(screen.getByLabelText('이름')).toHaveAccessibleDescription(
    '영문 필수 항목',
  );
});
