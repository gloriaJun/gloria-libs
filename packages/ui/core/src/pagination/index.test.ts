import { describe, expect, it } from 'vitest';
import { getPaginationItems, getPaginationTarget } from './index.js';

describe('getPaginationItems', () => {
  it.each([
    [1, 8, [1, 2, 3, 4, 5, 'end', 8]],
    [1, 12, [1, 2, 3, 4, 5, 'end', 12]],
    [4, 12, [1, 2, 3, 4, 5, 'end', 12]],
    [5, 12, [1, 'start', 4, 5, 6, 'end', 12]],
    [9, 12, [1, 'start', 8, 9, 10, 11, 12]],
    [12, 12, [1, 'start', 8, 9, 10, 11, 12]],
  ])(
    '%i / %i에서 번호와 생략 자리를 유지한다',
    (page, totalPages, expected) => {
      const items = getPaginationItems(page, totalPages);

      expect(
        items.map((item) => (item.type === 'page' ? item.value : item.side)),
      ).toEqual(expected);
      expect(
        items.filter((item) => item.type === 'page' && item.isActive),
      ).toEqual([{ type: 'page', value: page, isActive: true }]);
    },
  );

  it('전체가 7쪽이면 번호를 전부 표시한다', () => {
    const items = getPaginationItems(4, 7);
    expect(items.map((item) => item.type === 'page' && item.value)).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ]);
  });

  it.each([
    [1, 0],
    [0, 12],
    [13, 12],
    [1.5, 12],
    [1, Infinity],
  ])('범위를 벗어난 %i / %i에서 빈 목록을 반환한다', (page, totalPages) => {
    expect(getPaginationItems(page, totalPages)).toEqual([]);
  });
});

describe('getPaginationTarget', () => {
  it('유효한 이전·다음·직접 선택을 반환한다', () => {
    expect(getPaginationTarget(3, 12, 'previous')).toBe(2);
    expect(getPaginationTarget(3, 12, 'next')).toBe(4);
    expect(getPaginationTarget(3, 12, 12)).toBe(12);
  });

  it('범위 밖이나 현재 페이지로의 이동을 거부한다', () => {
    expect(getPaginationTarget(1, 12, 'previous')).toBeNull();
    expect(getPaginationTarget(12, 12, 'next')).toBeNull();
    expect(getPaginationTarget(1, 0, 'next')).toBeNull();
    expect(getPaginationTarget(0, 12, 2)).toBeNull();

    for (const target of [0, 3, 13, 8.5, NaN]) {
      expect(getPaginationTarget(3, 12, target)).toBeNull();
    }
  });
});

it('10쪽 이동은 정확히 10쪽을 이동할 수 있을 때만 허용한다', () => {
  expect(getPaginationTarget(11, 21, 'jumpPrevious')).toBe(1);
  expect(getPaginationTarget(11, 21, 'jumpNext')).toBe(21);
  expect(getPaginationTarget(10, 21, 'jumpPrevious')).toBeNull();
  expect(getPaginationTarget(12, 21, 'jumpNext')).toBeNull();
});
