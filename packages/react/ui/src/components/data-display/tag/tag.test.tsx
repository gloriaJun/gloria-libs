import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Tag, TagToggle } from './index.js';

describe('Tag', () => {
  it('일반 태그는 텍스트만 보이고 조작 버튼을 만들지 않는다', () => {
    render(<Tag>한식</Tag>);
    expect(screen.getByText('한식')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('제거 가능한 태그는 이름 있는 non-submit 버튼으로 제거를 요청한다', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Tag onRemove={onRemove} removeLabel="한식 제거">
          한식
        </Tag>
      </form>,
    );
    const remove = screen.getByRole('button', { name: '한식 제거' });
    expect(remove).toHaveAttribute('type', 'button');
    await user.click(remove);
    expect(onRemove).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('TagToggle', () => {
  it('선택된 태그를 누르면 제어 상태와 aria-pressed가 함께 바뀐다', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    function Controlled() {
      const [selected, setSelected] = useState(true);
      return (
        <TagToggle
          selected={selected}
          onSelectedChange={(next, details) => {
            onSelectedChange(next, details);
            setSelected(next);
          }}
        >
          한식
        </TagToggle>
      );
    }
    render(<Controlled />);
    const toggle = screen.getByRole('button', { name: '한식' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(toggle.querySelector('button')).toBeNull();
    await user.click(toggle);
    expect(onSelectedChange).toHaveBeenCalledWith(false, expect.anything());
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });

  it('disabled 태그를 눌러도 선택 변경을 요청하지 않는다', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    render(
      <TagToggle selected={false} disabled onSelectedChange={onSelectedChange}>
        한식
      </TagToggle>,
    );
    const toggle = screen.getByRole('button', { name: '한식' });
    expect(toggle).toBeDisabled();
    await user.click(toggle);
    expect(onSelectedChange).not.toHaveBeenCalled();
  });
});

it('exposes separate remove and toggle controls for custom tags', async () => {
  const remove = vi.fn();
  const select = vi.fn();
  render(
    <>
      <Tag.Root>
        <Tag.Label>문서</Tag.Label>
        <Tag.Remove onClick={remove} />
      </Tag.Root>
      <TagToggle.Root selected={false} onSelectedChange={select}>
        <TagToggle.Label>사진</TagToggle.Label>
      </TagToggle.Root>
    </>,
  );
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: '태그 제거' }));
  await user.click(screen.getByRole('button', { name: '사진' }));
  expect(remove).toHaveBeenCalledOnce();
  expect(select).toHaveBeenCalledWith(true, expect.anything());
});
