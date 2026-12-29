import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './index.js';

describe('Pagination', () => {
  it('현재 페이지를 알리고 페이지 번호와 이전·다음으로 이동한다', () => {
    const onPageChange = vi.fn();
    render(<Pagination page={5} totalPages={12} onPageChange={onPageChange} />);
    expect(
      screen.getByRole('navigation', { name: '페이지' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '5쪽' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    fireEvent.click(screen.getByRole('button', { name: '이전 페이지' }));
    fireEvent.click(screen.getByRole('button', { name: '다음 페이지' }));
    fireEvent.click(screen.getByRole('button', { name: '12쪽' }));
    expect(onPageChange.mock.calls).toEqual([[4], [6], [12]]);
    expect(
      screen.queryByRole('button', { name: '2쪽' }),
    ).not.toBeInTheDocument();
  });

  it('조합형의 슬롯에서 현재 번호를 읽고 동일한 페이지 이동 규칙을 사용한다', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination.Root
        page={5}
        totalPages={12}
        onPageChange={onPageChange}
        label="조합형"
      >
        <Pagination.Prev aria-label="Previous page">Previous</Pagination.Prev>
        <Pagination.Items>
          {(item) =>
            item.type === 'page' ? (
              <Pagination.Item
                className={item.isActive ? 'selected' : undefined}
                aria-label={item.isActive ? 'Page 5' : undefined}
              />
            ) : (
              <Pagination.Ellipsis />
            )
          }
        </Pagination.Items>
        <Pagination.Next aria-label="Next page">Next</Pagination.Next>
      </Pagination.Root>,
    );

    expect(
      screen.getByRole('navigation', { name: '조합형' }),
    ).toBeInTheDocument();
    const current = screen.getByRole('button', { name: 'Page 5' });
    expect(current).toHaveClass('selected');
    expect(current).toHaveAttribute('aria-current', 'page');
    fireEvent.click(current);
    const previous = screen.getByRole('button', { name: 'Previous page' });
    const next = screen.getByRole('button', { name: 'Next page' });
    expect(previous).toHaveTextContent('Previous');
    expect(next).toHaveTextContent('Next');
    fireEvent.click(previous);
    fireEvent.click(next);
    fireEvent.click(screen.getByRole('button', { name: '12쪽' }));

    expect(onPageChange.mock.calls).toEqual([[4], [6], [12]]);
    expect(
      screen.queryByRole('button', { name: '10페이지 이전' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '10페이지 다음' }),
    ).not.toBeInTheDocument();
  });

  it('10페이지 이동을 켜면 조합형에서 정확히 10쪽씩 이동한다', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination.Root
        page={24}
        totalPages={80}
        onPageChange={onPageChange}
        showJumpButtons
      >
        <Pagination.Prev />
        <Pagination.Items />
        <Pagination.Next />
      </Pagination.Root>,
    );

    fireEvent.click(screen.getByRole('button', { name: '10페이지 이전' }));
    fireEvent.click(screen.getByRole('button', { name: '10페이지 다음' }));
    expect(onPageChange.mock.calls).toEqual([[14], [34]]);
  });

  it.each([
    [10, 20, true, false],
    [11, 20, false, true],
    [5, 8, true, true],
  ])(
    '%i / %i쪽에서 정확한 10쪽 이동이 가능한 방향만 활성화한다',
    (page, totalPages, previousDisabled, nextDisabled) => {
      render(
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={vi.fn()}
          showJumpButtons
        />,
      );
      expect(
        screen.getByRole<HTMLButtonElement>('button', { name: '10페이지 이전' })
          .disabled,
      ).toBe(previousDisabled);
      expect(
        screen.getByRole<HTMLButtonElement>('button', { name: '10페이지 다음' })
          .disabled,
      ).toBe(nextDisabled);
    },
  );

  it('인라인 입력은 유효한 값을 확인했을 때만 이동하고 바깥 폼을 제출하지 않는다', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const onSubmit = vi.fn((event) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Pagination page={2} totalPages={12} onPageChange={onPageChange} />
      </form>,
    );
    const input = screen.getByRole('textbox', { name: '현재 페이지' });
    expect(input).toHaveValue('2');
    expect(input).toHaveAccessibleDescription('전체 12쪽');
    expect(input).toHaveAttribute('enterkeyhint', 'go');
    expect(input).not.toHaveAttribute('inputmode', 'numeric');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '이동' }),
    ).not.toBeInTheDocument();

    await user.click(input);

    for (const draft of ['', '0', '13', '2.5', 'abc']) {
      fireEvent.change(input, { target: { value: draft } });
      await user.keyboard('{Enter}');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveValue(draft);
      expect(onPageChange).not.toHaveBeenCalled();
    }

    fireEvent.change(input, { target: { value: '9' } });
    expect(onPageChange).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(9);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveFocus();
    expect(input).toHaveValue('2');

    fireEvent.change(input, { target: { value: '7' } });
    await user.keyboard('{Enter}');
    expect(onPageChange.mock.calls).toEqual([[9], [7]]);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('Escape나 편집 영역 이탈 시 입력을 되돌린다', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(<Pagination page={2} totalPages={12} onPageChange={onPageChange} />);

    const input = screen.getByRole('textbox', { name: '현재 페이지' });
    await user.click(input);
    fireEvent.change(input, { target: { value: '8' } });
    expect(input).toHaveValue('8');
    await user.keyboard('{Escape}');
    expect(input).toHaveFocus();
    expect(input).toHaveValue('2');

    fireEvent.change(input, { target: { value: '6' } });
    await user.tab();
    expect(input).toHaveValue('2');
    expect(
      screen.queryByRole('button', { name: '이동' }),
    ).not.toBeInTheDocument();
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it.each([
    ['현재 쪽', 3, 12],
    ['전체 쪽 수', 2, 10],
    ['현재 쪽과 전체 쪽 수', 3, 10],
  ])(
    '%s 값이 외부에서 변경되면 편집 중인 값을 되돌린다',
    async (_, page, totalPages) => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();

      const { rerender } = render(
        <Pagination page={2} totalPages={12} onPageChange={onPageChange} />,
      );

      const input = screen.getByRole('textbox', { name: '현재 페이지' });
      await user.click(input);
      fireEvent.change(input, { target: { value: '9' } });
      expect(input).toHaveValue('9');

      rerender(
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />,
      );

      expect(input).toHaveValue(String(page));
      expect(input).toHaveAccessibleDescription(`전체 ${totalPages}쪽`);
      await user.keyboard('{Enter}');
      expect(onPageChange).not.toHaveBeenCalled();
    },
  );

  it('위·아래 키는 범위 안에서 입력값만 한 쪽씩 바꾸고 좌우 키는 커서를 움직인다', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={5} totalPages={12} onPageChange={onPageChange} />);
    const input = screen.getByRole<HTMLInputElement>('textbox', {
      name: '현재 페이지',
    });
    await user.click(input);

    fireEvent.change(input, { target: { value: '12' } });
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveValue('12');
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveValue('11');

    fireEvent.change(input, { target: { value: '1' } });
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveValue('1');

    fireEvent.change(input, { target: { value: '13' } });
    await user.keyboard('{Enter}');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveValue('4');
    expect(input).not.toHaveAttribute('aria-invalid');

    fireEvent.change(input, { target: { value: 'x' } });
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveValue('6');

    fireEvent.change(input, { target: { value: '11' } });
    input.setSelectionRange(1, 1);
    await user.keyboard('{ArrowLeft}');
    expect(input.selectionStart).toBe(0);
    await user.keyboard('{ArrowRight}');
    expect(input.selectionStart).toBe(1);
    expect(input).toHaveValue('11');
    expect(onPageChange).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(11);
  });

  it('현재 번호를 다시 눌러도 페이지 요청을 보내지 않는다', () => {
    const onPageChange = vi.fn();
    render(<Pagination page={5} totalPages={12} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole('button', { name: '5쪽' }));
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('첫 페이지와 마지막 페이지에서 범위 밖 이동을 막는다', () => {
    const onPageChange = vi.fn();
    const { rerender } = render(
      <Pagination page={1} totalPages={3} onPageChange={onPageChange} />,
    );
    expect(screen.getByRole('button', { name: '이전 페이지' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '이전 페이지' }));
    rerender(
      <Pagination page={3} totalPages={3} onPageChange={onPageChange} />,
    );
    expect(screen.getByRole('button', { name: '다음 페이지' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '다음 페이지' }));
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('컨테이너 기준을 명시하면 native select로 곧바로 이동한다', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={2}
        totalPages={4}
        onPageChange={onPageChange}
        compactAt="360px"
      />,
    );
    fireEvent.change(screen.getByRole('combobox', { name: '페이지 선택' }), {
      target: { value: '4' },
    });
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(4);
    expect(
      screen.queryByRole('textbox', { name: '현재 페이지' }),
    ).not.toBeInTheDocument();
  });

  it.each([0, 1])('전체 %i쪽이면 이동 UI를 표시하지 않는다', (totalPages) => {
    render(
      <Pagination page={1} totalPages={totalPages} onPageChange={vi.fn()} />,
    );
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('번호형을 선택하면 페이지 번호와 이전·다음만 제공한다', () => {
    render(
      <Pagination
        page={2}
        totalPages={4}
        onPageChange={vi.fn()}
        variant="numbered"
      />,
    );
    expect(screen.getByRole('button', { name: '2쪽' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(
      screen.getByRole('button', { name: '이전 페이지' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '다음 페이지' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('선택형을 선택하면 select만 제공하고 원하는 쪽으로 바로 이동한다', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={2}
        totalPages={4}
        onPageChange={onPageChange}
        variant="select"
        showJumpButtons
      />,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: '페이지 선택' }), {
      target: { value: '4' },
    });
    expect(onPageChange).toHaveBeenCalledWith(4);
  });
});
