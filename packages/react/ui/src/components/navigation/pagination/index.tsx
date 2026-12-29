'use client';

import '@glibs/styles/components/pagination.css';
import {
  getPaginationItems,
  getPaginationTarget,
  type PaginationItem,
  type PaginationTarget,
} from '@glibs/ui-core/pagination';
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Button } from '../../actions/button/index.js';

export interface PaginationProps {
  /** 1부터 시작하는 현재 페이지. */
  page: number;
  /** 0 이상의 정수. page는 전체 페이지 범위 안에서 앱이 제어한다. */
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string;
  className?: string;
  /** 지정하면 한 가지 이동 방식만 렌더한다. 생략하면 반응형으로 표시한다. */
  variant?: 'numbered' | 'select';
  /** 지정하면 viewport 대신 이 영역 너비를 기준으로 전환한다. */
  compactAt?: '360px' | '640px';
  /** 이전·다음 바깥에 정확히 10쪽 이동하는 버튼을 표시한다. */
  showJumpButtons?: boolean;
}

type PaginationState = Pick<
  PaginationProps,
  'page' | 'totalPages' | 'variant'
> & {
  usesViewport: boolean;
  showJumpButtons: boolean;
  requestPage: (target: PaginationTarget) => void;
};

type SlotProps = {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

type InteractiveSlotProps = SlotProps & { 'aria-label'?: string };

const PaginationContext = createContext<PaginationState | null>(null);

const PaginationItemContext = createContext<PaginationItem | null>(null);

function usePagination(): PaginationState {
  const pagination = useContext(PaginationContext);

  if (!pagination)
    throw new Error('Pagination slots must be rendered inside Pagination.Root');

  return pagination;
}

function PaginationRoot({
  page,
  totalPages,
  onPageChange,
  label = '페이지',
  className,
  variant,
  compactAt,
  showJumpButtons = false,
  children,
}: PaginationProps & { children: ReactNode }) {
  if (totalPages <= 1) return null;

  function requestPage(target: PaginationTarget) {
    const nextPage = getPaginationTarget(page, totalPages, target);

    if (nextPage !== null) onPageChange(nextPage);
  }

  return (
    <PaginationContext
      value={{
        page,
        totalPages,
        variant,
        usesViewport: !variant && !compactAt,
        showJumpButtons,
        requestPage,
      }}
    >
      <nav
        data-compact-at={compactAt}
        data-variant={variant ?? 'auto'}
        data-jump-controls={showJumpButtons || undefined}
        className={['ui-pagination', className].filter(Boolean).join(' ')}
        aria-label={label}
      >
        {children}
      </nav>
    </PaginationContext>
  );
}

function PaginationStep({
  direction,
  jump = false,
  'aria-label': accessibleLabel,
  className,
  style,
  children,
}: InteractiveSlotProps & { direction: 'previous' | 'next'; jump?: boolean }) {
  const { page, totalPages, variant, requestPage } = usePagination();

  if (variant === 'select') return null;

  const isPrevious = direction === 'previous';
  const label = isPrevious ? '이전' : '다음';
  const target = jump ? (isPrevious ? 'jumpPrevious' : 'jumpNext') : direction;

  return (
    <Button
      variant="ghost"
      size="sm"
      className={['ui-pagination__step', className].filter(Boolean).join(' ')}
      style={style}
      aria-label={
        accessibleLabel ?? (jump ? `10페이지 ${label}` : `${label} 페이지`)
      }
      disabled={getPaginationTarget(page, totalPages, target) === null}
      onClick={() => requestPage(target)}
    >
      {children ?? (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          {jump ? (
            <path
              d={
                isPrevious
                  ? 'm11 17-5-5 5-5m7 10-5-5 5-5'
                  : 'm6 7 5 5-5 5m7-10 5 5-5 5'
              }
            />
          ) : (
            <path d={isPrevious ? 'm15 18-6-6 6-6' : 'm9 6 6 6-6 6'} />
          )}
        </svg>
      )}
    </Button>
  );
}

function PaginationPrev(props: InteractiveSlotProps) {
  const { showJumpButtons } = usePagination();

  return (
    <>
      {showJumpButtons && <PaginationStep direction="previous" jump />}
      <PaginationStep {...props} direction="previous" />
    </>
  );
}

function PaginationNext(props: InteractiveSlotProps) {
  const { showJumpButtons } = usePagination();

  return (
    <>
      <PaginationStep {...props} direction="next" />
      {showJumpButtons && <PaginationStep direction="next" jump />}
    </>
  );
}

function PaginationPageSelect() {
  const { page, totalPages, requestPage } = usePagination();

  return (
    <span className="ui-pagination__compact">
      <select
        aria-label="페이지 선택"
        value={page}
        onChange={(event) => requestPage(Number(event.target.value))}
      >
        {Array.from({ length: totalPages }, (_, index) => (
          <option key={index + 1} value={index + 1}>
            {index + 1}
          </option>
        ))}
      </select>
      <span aria-hidden="true"> / {totalPages}</span>
    </span>
  );
}

function focusNumberedPage(editor: HTMLElement) {
  editor
    .closest('nav')
    ?.querySelector<HTMLButtonElement>('button[aria-current="page"]')
    ?.focus({ preventScroll: true });
}

function PaginationPageInput() {
  const { page, totalPages, requestPage } = usePagination();

  const [draft, setDraft] = useState<{
    value: string;
    page: number;
    totalPages: number;
    invalid: boolean;
  } | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const totalId = useId();
  const errorId = useId();

  if (draft && (draft.page !== page || draft.totalPages !== totalPages)) {
    setDraft(null);
  }

  useEffect(() => {
    const editor = editorRef.current;

    if (!editor) return;
    const desktop =
      editor.ownerDocument.defaultView?.matchMedia?.('(min-width: 640px)');

    if (!desktop) return;

    function leaveMobile(event: MediaQueryListEvent) {
      if (!event.matches || !editor) return;
      setDraft(null);

      if (editor.contains(editor.ownerDocument.activeElement))
        focusNumberedPage(editor);
    }

    desktop.addEventListener('change', leaveMobile);

    return () => desktop.removeEventListener('change', leaveMobile);
  }, []);

  function readPage(value: string): number | null {
    const digits = value.trim();
    const target = /^\d+$/.test(digits) ? Number(digits) : NaN;

    return Number.isSafeInteger(target) && target >= 1 && target <= totalPages
      ? target
      : null;
  }

  function submitPage(input: HTMLInputElement) {
    if (!draft) return;
    const target = readPage(draft.value);

    if (target === null) {
      setDraft({ ...draft, invalid: true });

      return;
    }

    setDraft(null);

    if (
      input.ownerDocument.defaultView?.matchMedia?.('(pointer: coarse)').matches
    )
      input.blur();
    requestPage(target);
  }

  return (
    <div
      ref={editorRef}
      className="ui-pagination__compact ui-pagination__compact--row"
      onBlur={(event) => {
        const editor = event.currentTarget;

        if (editor.contains(event.relatedTarget)) return;

        setDraft(null);

        if (
          (!event.relatedTarget ||
            event.relatedTarget === editor.ownerDocument.body) &&
          editor.ownerDocument.defaultView?.matchMedia?.('(min-width: 640px)')
            .matches
        ) {
          focusNumberedPage(editor);
        }
      }}
    >
      <label className="ui-pagination__editor-label">
        <input
          type="text"
          enterKeyHint="go"
          autoComplete="off"
          aria-label="현재 페이지"
          aria-invalid={draft?.invalid || undefined}
          aria-describedby={draft?.invalid ? `${totalId} ${errorId}` : totalId}
          value={draft?.value ?? String(page)}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => {
            setDraft({
              value: event.target.value,
              page,
              totalPages,
              invalid: false,
            });
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;

            if (event.key === 'Enter') {
              event.preventDefault();
              submitPage(event.currentTarget);
            } else if (event.key === 'Escape' && draft) {
              event.preventDefault();
              event.stopPropagation();
              setDraft(null);
            } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault();
              const current = readPage(event.currentTarget.value) ?? page;
              const change = event.key === 'ArrowUp' ? 1 : -1;
              const next = Math.max(1, Math.min(totalPages, current + change));
              setDraft({
                value: String(next),
                page,
                totalPages,
                invalid: false,
              });
            }
          }}
        />
        <span aria-hidden="true">/ {totalPages}</span>
      </label>
      <span id={totalId} hidden>
        전체 {totalPages}쪽
      </span>
      {draft?.invalid && (
        <p className="ui-pagination__editor-error" id={errorId} role="alert">
          1~{totalPages} 사이의 정수를 입력하세요.
        </p>
      )}
    </div>
  );
}

function PaginationItems({
  children,
}: {
  children?: (item: PaginationItem) => ReactNode;
}) {
  const { page, totalPages, variant, usesViewport } = usePagination();
  const items =
    variant === 'select' ? [] : getPaginationItems(page, totalPages);

  return (
    <>
      {variant !== 'select' && (
        <ol className="ui-pagination__pages">
          {items.map((item) => (
            <li
              key={item.type === 'page' ? item.value : item.side}
              aria-hidden={item.type === 'ellipsis' || undefined}
            >
              <PaginationItemContext value={item}>
                {children ? (
                  children(item)
                ) : item.type === 'page' ? (
                  <PaginationPage />
                ) : (
                  <PaginationEllipsis />
                )}
              </PaginationItemContext>
            </li>
          ))}
        </ol>
      )}
      {variant !== 'numbered' &&
        (usesViewport ? <PaginationPageInput /> : <PaginationPageSelect />)}
    </>
  );
}

function PaginationPage({
  'aria-label': accessibleLabel,
  className,
  style,
  children,
}: InteractiveSlotProps) {
  const { requestPage } = usePagination();
  const item = useContext(PaginationItemContext);

  if (item?.type !== 'page')
    throw new Error('Pagination.Item requires a page slot in Pagination.Items');

  return (
    <Button
      size="sm"
      variant={item.isActive ? 'solid' : 'ghost'}
      iconOnly
      className={['ui-pagination__item', className].filter(Boolean).join(' ')}
      style={style}
      aria-label={accessibleLabel ?? `${item.value}쪽`}
      aria-current={item.isActive ? 'page' : undefined}
      onClick={() => requestPage(item.value)}
    >
      {children ?? item.value}
    </Button>
  );
}

function PaginationEllipsis({ className, style, children }: SlotProps) {
  const item = useContext(PaginationItemContext);

  if (item?.type !== 'ellipsis') {
    throw new Error(
      'Pagination.Ellipsis requires an ellipsis slot in Pagination.Items',
    );
  }

  return (
    <span
      className={['ui-pagination__gap', className].filter(Boolean).join(' ')}
      style={style}
    >
      {children ?? '…'}
    </span>
  );
}

function DefaultPagination(props: PaginationProps) {
  return (
    <PaginationRoot {...props}>
      <PaginationPrev />
      <PaginationItems />
      <PaginationNext />
    </PaginationRoot>
  );
}

export const Pagination = Object.assign(DefaultPagination, {
  Root: PaginationRoot,
  Prev: PaginationPrev,
  Items: PaginationItems,
  Item: PaginationPage,
  Ellipsis: PaginationEllipsis,
  Next: PaginationNext,
});
