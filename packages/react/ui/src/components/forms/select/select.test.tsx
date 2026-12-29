/**
 * Input과 껍데기를 공유하므로 여기서 지키는 것은 두 가지다: 껍데기 계약이 select에도
 * 그대로 적용되는지, 그리고 select에만 있는 것(화살표, 옵션 전달)이 접근성을 깨지 않는지.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Select } from './index.js';

function renderSelect(
  props: Partial<React.ComponentProps<typeof Select>> = {},
) {
  const { container } = render(
    <Select label="카테고리" {...props}>
      <option value="korean">한식</option>
      <option value="etc">기타</option>
    </Select>,
  );
  return {
    container,
    field: container.querySelector('.ui-field') as HTMLElement,
    box: container.querySelector('.ui-field__box') as HTMLElement,
    caption: container.querySelector('.ui-field__caption') as HTMLElement,
  };
}

describe('Select - 껍데기 계약', () => {
  it('어떤 컨트롤이 들어 있는지 data 속성으로 알린다', () => {
    expect(renderSelect().field).toHaveAttribute('data-control', 'select');
  });

  it('underlined는 캡션을 상자 밖으로 낸다', () => {
    const { field, box, caption } = renderSelect({ variant: 'underlined' });
    expect(box.contains(caption)).toBe(false);
    expect(caption.parentElement).toBe(field);
  });

  it('disabled가 status를 덮는다', () => {
    expect(
      renderSelect({ disabled: true, status: 'error' }).field,
    ).toHaveAttribute('data-state', 'disabled');
  });

  it('error는 aria-invalid를 켜고 도움말을 연결한다', () => {
    renderSelect({ status: 'error', helperText: '카테고리를 골라 주세요.' });
    const control = screen.getByLabelText('카테고리');

    expect(control).toHaveAttribute('aria-invalid', 'true');
    expect(
      document.getElementById(
        control.getAttribute('aria-describedby') as string,
      ),
    ).toHaveTextContent('카테고리를 골라 주세요.');
  });
});

describe('Select - select 고유', () => {
  it('라벨로 찾히는 것은 combobox 하나뿐이다', () => {
    renderSelect();
    expect(screen.getByRole('combobox', { name: '카테고리' }).tagName).toBe(
      'SELECT',
    );
  });

  it('옵션을 그대로 넘기고 값을 고를 수 있다', () => {
    renderSelect({ defaultValue: 'etc' });
    expect(screen.getByRole('combobox')).toHaveValue('etc');
    expect(screen.getAllByRole('option')).toHaveLength(2);
  });

  it('화살표는 장식이라 접근성 트리에서 빠진다', () => {
    const { container } = renderSelect();
    expect(container.querySelector('.ui-select__chevron')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });
});

describe('Select - 네이티브 폼 계약', () => {
  it('change는 HTMLSelectElement를 전달하고 옵션 값은 form reset으로 복구된다', () => {
    const observed: string[] = [];
    const selectRef = createRef<HTMLSelectElement>();
    const { container } = render(
      <form>
        <Select
          ref={selectRef}
          label="카테고리"
          name="category"
          defaultValue="korean"
          onChange={(event) =>
            observed.push(
              `${event.currentTarget.tagName}:${event.currentTarget.value}`,
            )
          }
        >
          <option value="korean">한식</option>
          <option value="etc">기타</option>
        </Select>
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    const select = screen.getByRole('combobox', { name: '카테고리' });
    expect(selectRef.current).toBe(select);
    fireEvent.change(select, { target: { value: 'etc' } });
    expect(observed).toEqual(['SELECT:etc']);
    expect(new FormData(form).get('category')).toBe('etc');
    form.reset();
    expect(select).toHaveValue('korean');
  });
});

it('connects the custom label and help to the control', () => {
  render(
    <Select.Root>
      <Select.Control>
        <Select.Prefix>✧</Select.Prefix>
        <Select.Stack>
          <Select.Label>이름</Select.Label>
          <Select.Field id="sample" />
        </Select.Stack>
      </Select.Control>
      <Select.Description>필수 항목</Select.Description>
    </Select.Root>,
  );
  expect(
    screen
      .getByRole('combobox')
      .parentElement?.querySelector('.ui-select__chevron'),
  ).toHaveAttribute('aria-hidden', 'true');
  expect((screen.getByText('이름') as HTMLLabelElement).control).toBe(
    document.getElementById('sample'),
  );
  expect(screen.getByLabelText('이름')).toHaveAccessibleDescription(
    '필수 항목',
  );
});
