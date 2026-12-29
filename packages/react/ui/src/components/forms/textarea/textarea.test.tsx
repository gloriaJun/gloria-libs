/**
 * Input과 껍데기를 공유한다. 여기서 지키는 것은 여러 줄 컨트롤이 껍데기의 한 줄 전제를
 * 깨지 않는지(캡션 위치, 글자수, 상태)와 자동 높이 조절을 넣지 않았다는 결정이다.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Textarea } from './index.js';

function renderTextarea(
  props: Partial<React.ComponentProps<typeof Textarea>> = {},
) {
  const { container } = render(<Textarea label="조리 방법" {...props} />);
  return {
    container,
    field: container.querySelector('.ui-field') as HTMLElement,
    box: container.querySelector('.ui-field__box') as HTMLElement,
    caption: container.querySelector('.ui-field__caption') as HTMLElement,
  };
}

describe('Textarea - 껍데기 계약', () => {
  it('어떤 컨트롤이 들어 있는지 data 속성으로 알린다', () => {
    expect(renderTextarea().field).toHaveAttribute('data-control', 'textarea');
  });

  it('underlined는 캡션을 상자 밖으로 낸다', () => {
    const { field, box, caption } = renderTextarea({ variant: 'underlined' });
    expect(box.contains(caption)).toBe(false);
    expect(caption.parentElement).toBe(field);
  });

  it('disabled가 status를 덮는다', () => {
    expect(
      renderTextarea({ disabled: true, status: 'error' }).field,
    ).toHaveAttribute('data-state', 'disabled');
  });
});

describe('Textarea - 여러 줄 고유', () => {
  it('라벨로 찾히는 것은 textarea 하나뿐이다', () => {
    renderTextarea();
    expect(screen.getByLabelText('조리 방법').tagName).toBe('TEXTAREA');
  });

  it('rows 기본값을 주되 호출자가 덮을 수 있다', () => {
    expect(
      renderTextarea().container.querySelector('textarea'),
    ).toHaveAttribute('rows', '4');
    expect(
      renderTextarea({ rows: 10 }).container.querySelector('textarea'),
    ).toHaveAttribute('rows', '10');
  });

  it('maxLength와 함께 줄 때만 글자수를 센다', () => {
    const { container } = renderTextarea({
      showCount: true,
      maxLength: 40,
      value: '양파 볶기',
    });
    expect(container.querySelector('.ui-field__count')).toHaveTextContent(
      '5/40',
    );

    const without = renderTextarea({ showCount: true, value: '양파 볶기' });
    expect(without.container.querySelector('.ui-field__count')).toBeNull();
  });
});

describe('Textarea - 네이티브 폼 계약', () => {
  it('change는 HTMLTextAreaElement를 전달하고 비제어 값은 form reset으로 복구된다', () => {
    const observed: string[] = [];
    const textareaRef = createRef<HTMLTextAreaElement>();
    const { container } = render(
      <form>
        <Textarea
          ref={textareaRef}
          label="조리 방법"
          name="steps"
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
    const textarea = screen.getByRole('textbox', { name: '조리 방법' });
    expect(textareaRef.current).toBe(textarea);
    fireEvent.change(textarea, { target: { value: '수정' } });
    expect(observed).toEqual(['TEXTAREA:수정']);
    expect(new FormData(form).get('steps')).toBe('수정');
    form.reset();
    expect(textarea).toHaveValue('처음');
  });
});

it('connects the custom label and help to the control', () => {
  render(
    <Textarea.Root>
      <Textarea.Control>
        <Textarea.Prefix>✧</Textarea.Prefix>
        <Textarea.Stack>
          <Textarea.Label>이름</Textarea.Label>
          <Textarea.Field id="sample" />
        </Textarea.Stack>
      </Textarea.Control>
      <Textarea.Description>필수 항목</Textarea.Description>
    </Textarea.Root>,
  );
  expect((screen.getByText('이름') as HTMLLabelElement).control).toBe(
    document.getElementById('sample'),
  );
  expect(screen.getByLabelText('이름')).toHaveAccessibleDescription(
    '필수 항목',
  );
});
