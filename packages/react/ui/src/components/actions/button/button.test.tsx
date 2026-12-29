/**
 * variant·size·tone·iconOnly가 서로 독립된 축으로 나가는지 본다. 축이 합쳐지면
 * "빨간 ghost 삭제 버튼" 같은 조합이 표현할 수 없는 것이 되고, 그때 소비 앱이 다시
 * 자기 CSS로 패키지를 덮기 시작한다 - 이 패키지가 막으려는 상황이 그것이다.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './index.js';

describe('Button - 축이 서로 독립이다', () => {
  it('tone과 variant가 각각의 data 속성으로 나간다', () => {
    render(
      <Button variant="ghost" tone="danger">
        삭제
      </Button>,
    );
    const button = screen.getByRole('button', { name: '삭제' });

    expect(button).toHaveAttribute('data-variant', 'ghost');
    expect(button).toHaveAttribute('data-tone', 'danger');
  });

  it('기본 tone은 속성을 내지 않는다', () => {
    render(<Button>저장</Button>);
    expect(screen.getByRole('button', { name: '저장' })).not.toHaveAttribute(
      'data-tone',
    );
  });

  it('iconOnly는 켠 경우에만 속성을 낸다', () => {
    const { rerender } = render(<Button aria-label="삭제" iconOnly />);
    expect(screen.getByRole('button', { name: '삭제' })).toHaveAttribute(
      'data-icon-only',
      'true',
    );

    rerender(<Button aria-label="삭제" />);
    expect(screen.getByRole('button', { name: '삭제' })).not.toHaveAttribute(
      'data-icon-only',
    );
  });
});

describe('Button - 폼 사고 방지', () => {
  it('type 기본값은 submit이 아니라 button이다', () => {
    render(<Button>담기</Button>);
    expect(screen.getByRole('button', { name: '담기' })).toHaveAttribute(
      'type',
      'button',
    );
  });

  it('호출자가 submit으로 바꿀 수 있다', () => {
    render(<Button type="submit">로그인</Button>);
    expect(screen.getByRole('button', { name: '로그인' })).toHaveAttribute(
      'type',
      'submit',
    );
  });

  it('기본 버튼 클릭은 native ref와 event를 유지하고 폼을 제출하지 않는다', () => {
    const buttonRef = createRef<HTMLButtonElement>();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const observed: string[] = [];
    render(
      <form onSubmit={onSubmit}>
        <Button
          ref={buttonRef}
          onClick={(event) => observed.push(event.currentTarget.tagName)}
        >
          담기
        </Button>
      </form>,
    );
    const button = screen.getByRole('button', { name: '담기' });
    expect(buttonRef.current).toBe(button);
    fireEvent.click(button);
    expect(observed).toEqual(['BUTTON']);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

it('combines a decorative icon and label without changing the button name', () => {
  render(
    <Button.Root color="warning">
      <Button.Icon>!</Button.Icon>
      <Button.Label>계속</Button.Label>
    </Button.Root>,
  );
  expect(screen.getByRole('button', { name: '계속' })).toHaveAttribute(
    'data-color',
    'warning',
  );
});

it('distinguishes the app default from an explicit accent color', () => {
  const view = render(<Button>save</Button>);
  expect(screen.getByRole('button')).not.toHaveAttribute('data-color');
  view.rerender(<Button color="accent">save</Button>);
  expect(screen.getByRole('button')).toHaveAttribute('data-color', 'accent');
});
