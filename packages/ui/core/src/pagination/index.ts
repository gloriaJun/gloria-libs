export type PaginationItem =
  | { type: 'page'; value: number; isActive: boolean }
  | { type: 'ellipsis'; side: 'start' | 'end' };

const offsets = {
  previous: -1,
  next: 1,
  jumpPrevious: -10,
  jumpNext: 10,
} as const;
export type PaginationTarget = number | keyof typeof offsets;

function isPageInRange(page: number, totalPages: number): boolean {
  return (
    Number.isSafeInteger(page) &&
    Number.isSafeInteger(totalPages) &&
    page >= 1 &&
    page <= totalPages
  );
}

export function getPaginationItems(
  page: number,
  totalPages: number,
): PaginationItem[] {
  if (!isPageInRange(page, totalPages)) return [];

  function pageItem(value: number): PaginationItem {
    return { type: 'page', value, isActive: value === page };
  }

  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) =>
      pageItem(index + 1),
    );
  }

  // 양 끝 번호와 생략 자리 4개를 제외한 세 번호를 현재 페이지 근처에 둔다.
  const siblingStart = Math.min(Math.max(3, page - 1), totalPages - 4);
  const siblingEnd = siblingStart + 2;

  return [
    pageItem(1),
    siblingStart === 3 ? pageItem(2) : { type: 'ellipsis', side: 'start' },
    ...Array.from({ length: 3 }, (_, index) => pageItem(siblingStart + index)),
    siblingEnd === totalPages - 2
      ? pageItem(totalPages - 1)
      : { type: 'ellipsis', side: 'end' },
    pageItem(totalPages),
  ];
}

export function getPaginationTarget(
  page: number,
  totalPages: number,
  target: PaginationTarget,
): number | null {
  if (!isPageInRange(page, totalPages)) return null;

  const nextPage = typeof target === 'number' ? target : page + offsets[target];

  return nextPage !== page && isPageInRange(nextPage, totalPages)
    ? nextPage
    : null;
}
