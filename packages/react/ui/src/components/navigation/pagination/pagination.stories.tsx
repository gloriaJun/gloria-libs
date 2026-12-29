import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, waitFor, within } from 'storybook/test';
import { Pagination } from './index.js';

const meta = {
  title: 'React UI/Navigation/Pagination',
  id: 'components-pagination',
  component: Pagination,
  args: { page: 1, totalPages: 12, onPageChange: () => {} },
} satisfies Meta<typeof Pagination>;

export default meta;

type Story = StoryObj<typeof meta>;

type ExampleProps = {
  initialPage?: number;
  totalPages?: number;
  showJumpButtons?: boolean;
  label?: string;
  className?: string;
};

function BasicPagination({
  initialPage = 1,
  totalPages = 12,
  showJumpButtons,
  label,
  className,
}: ExampleProps) {
  const [page, setPage] = useState(initialPage);

  return (
    <Pagination
      page={page}
      totalPages={totalPages}
      showJumpButtons={showJumpButtons}
      onPageChange={setPage}
      label={label}
      className={className}
    />
  );
}

function CompoundPagination({
  initialPage = 1,
  label,
  className,
}: ExampleProps) {
  const [page, setPage] = useState(initialPage);

  return (
    <Pagination.Root
      page={page}
      totalPages={12}
      onPageChange={setPage}
      label={label}
      className={className}
    >
      <Pagination.Prev />
      <Pagination.Items />
      <Pagination.Next />
    </Pagination.Root>
  );
}

// Computed custom properties may still contain light-dark(). Resolve them in the story's color scheme.
function themeColor(container: HTMLElement, token: string) {
  const sample = container.ownerDocument.createElement('span');
  sample.style.color = 'var(' + token + ')';
  container.append(sample);
  const color = getComputedStyle(sample).color;
  sample.remove();
  return color;
}

const numberedPlay: NonNullable<Story['play']> = async ({
  canvas,
  canvasElement,
  userEvent,
}) => {
  if (
    canvasElement.ownerDocument.defaultView?.matchMedia('(width < 640px)')
      .matches
  )
    return;

  await expect(
    canvas.queryByRole('textbox', { name: '현재 페이지' }),
  ).toBeNull();
  await expect(
    canvas.queryByRole('button', { name: '10페이지 이전' }),
  ).toBeNull();
  await expect(
    canvas.queryByRole('button', { name: '10페이지 다음' }),
  ).toBeNull();

  const previous = canvas.getByRole('button', { name: '이전 페이지' });
  const next = canvas.getByRole('button', { name: '다음 페이지' });
  const current = canvas.getByRole('button', { name: '1쪽' });

  const navigation = canvas.getByRole('navigation');
  await expect(previous).toBeDisabled();

  for (const step of [previous, next]) {
    await expect(step).toHaveStyle({ 'background-color': 'rgba(0, 0, 0, 0)' });
  }

  await expect(current).toHaveAttribute('aria-current', 'page');
  await expect(current).toHaveStyle({
    'background-color': themeColor(navigation, '--ui-accent'),
    color: themeColor(navigation, '--ui-accent-ink'),
    'font-weight': '700',
  });
  await expect(canvas.getByRole('button', { name: '2쪽' })).toHaveStyle({
    color: themeColor(navigation, '--ui-text-dim'),
    'font-weight': '400',
  });

  await userEvent.click(next);
  const secondPage = canvas.getByRole('button', { name: '2쪽' });
  await expect(secondPage).toHaveAttribute('aria-current', 'page');
  await expect(secondPage).toHaveStyle({ 'font-weight': '700' });

  await userEvent.click(previous);
  await expect(current).toHaveAttribute('aria-current', 'page');
};

export const Interactive: Story = {
  name: 'Basic',
  render: () => <BasicPagination />,
  play: numberedPlay,
};

export const Compound: Story = {
  name: 'Composition',
  render: () => <CompoundPagination />,
  play: numberedPlay,
};

export const CssVariables: Story = {
  name: 'CSS Variables',
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      <style>{`
        .current-page {
          --ui-pagination-current-bg: #e0f2fe;
          --ui-pagination-current-color: #0369a1;
          --ui-pagination-current-weight: 800;
        }
      `}</style>
      <section>
        <p>기본 사용</p>
        <BasicPagination
          initialPage={5}
          label="기본 사용"
          className="current-page"
        />
      </section>
      <section>
        <p>조합형</p>
        <CompoundPagination
          initialPage={5}
          label="조합형"
          className="current-page"
        />
      </section>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    if (
      canvasElement.ownerDocument.defaultView?.matchMedia('(width < 640px)')
        .matches
    )
      return;

    const activeStyle = {
      'background-color': 'rgb(224, 242, 254)',
      color: 'rgb(3, 105, 161)',
      'font-weight': '800',
    };

    for (const name of ['기본 사용', '조합형']) {
      const pagination = within(canvas.getByRole('navigation', { name }));
      await expect(
        pagination.queryByRole('textbox', { name: '현재 페이지' }),
      ).toBeNull();

      const inactiveStyle = {
        'background-color': 'rgba(0, 0, 0, 0)',
        color: themeColor(canvas.getByText(name), '--ui-text-dim'),
        'font-weight': '400',
      };

      const fifthPage = pagination.getByRole('button', { name: '5쪽' });
      const sixthPage = pagination.getByRole('button', { name: '6쪽' });
      await expect(fifthPage).toHaveAttribute('aria-current', 'page');
      await expect(fifthPage).toHaveStyle(activeStyle);

      await userEvent.click(
        pagination.getByRole('button', { name: '다음 페이지' }),
      );
      await expect(sixthPage).toHaveAttribute('aria-current', 'page');
      await expect(fifthPage).not.toHaveAttribute('aria-current');
      await waitFor(async () => {
        await expect(sixthPage).toHaveStyle(activeStyle);
        await expect(fifthPage).toHaveStyle(inactiveStyle);
      });

      await userEvent.click(
        pagination.getByRole('button', { name: '이전 페이지' }),
      );
      await expect(fifthPage).toHaveAttribute('aria-current', 'page');
    }
  },
};

export const States: Story = {
  name: 'Page States',
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {[
        { page: 1, label: '처음 페이지' },
        { page: 6, label: '중간 페이지' },
        { page: 12, label: '마지막 페이지' },
      ].map(({ page, label }) => (
        <section key={page}>
          <p>{label}</p>
          <Pagination
            page={page}
            totalPages={12}
            onPageChange={() => {}}
            label={label}
          />
        </section>
      ))}
    </div>
  ),
};

export const Compact: Story = {
  name: 'Mobile',
  parameters: { layout: 'fullscreen' },
  render: () => (
    <BasicPagination initialPage={24} totalPages={80} showJumpButtons />
  ),
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const steps = [
      '10페이지 이전',
      '이전 페이지',
      '다음 페이지',
      '10페이지 다음',
    ].map((name) => canvas.getByRole('button', { name }));

    const input = canvas.getByRole('textbox', { name: '현재 페이지' });
    await expect(canvas.queryByRole('list')).toBeNull();
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(canvas.queryByRole('button', { name: '이동' })).toBeNull();
    await expect(input).toHaveAccessibleDescription('전체 80쪽');
    await expect(input).toHaveAttribute('enterkeyhint', 'go');
    await expect(input).not.toHaveAttribute('inputmode', 'numeric');
    await expect(input).toHaveStyle({
      'background-color': 'rgba(0, 0, 0, 0)',
      'font-size': '16px',
    });
    await expect(input).toHaveValue('24');
    const suffix = canvas.getByText('/ 80');
    await expect(suffix).toBeVisible();
    await expect(suffix.scrollWidth).toBeLessThanOrEqual(suffix.clientWidth);
    await expect(suffix.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      input.getBoundingClientRect().right,
    );
    await expect(suffix.getBoundingClientRect().right).toBeLessThanOrEqual(
      steps[2].getBoundingClientRect().left,
    );

    const controls = [...steps, input];
    const horizontalPositions = controls.map(
      (control) => control.getBoundingClientRect().x,
    );

    for (const step of steps) {
      await expect(step.textContent).toBe('');
      await expect(step.querySelector('svg')).toBeInTheDocument();
      await expect(step).toHaveStyle({
        'background-color': 'rgba(0, 0, 0, 0)',
      });
    }

    for (const control of controls) {
      const { top, width, height } = control.getBoundingClientRect();
      await expect(top).toBe(steps[0].getBoundingClientRect().top);
      await expect(width).toBeGreaterThanOrEqual(44);
      await expect(height).toBeGreaterThanOrEqual(44);
    }

    await userEvent.click(steps[0]);
    await expect(input).toHaveValue('14');
    await userEvent.click(steps[3]);
    await expect(input).toHaveValue('24');

    const underline = getComputedStyle(input).borderBottomColor;
    await userEvent.click(input);
    await expect(getComputedStyle(input).borderBottomColor).toBe(underline);
    await expect(input).toHaveFocus();
    await userEvent.clear(input);
    await userEvent.type(input, '81');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('alert')).toBeVisible();
    await expect(input).toHaveValue('81');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input.closest('label')).toHaveStyle({
      'outline-style': 'none',
    });
    await expect(
      controls.map((control) => control.getBoundingClientRect().x),
    ).toEqual(horizontalPositions);
    await userEvent.keyboard('{ArrowUp}');
    await expect(input).toHaveValue('25');
    await expect(input).not.toHaveAttribute('aria-invalid');
    await userEvent.keyboard('{ArrowDown}');
    await expect(input).toHaveValue('24');
    await userEvent.keyboard('{ArrowDown}{Escape}');
    await expect(input).toHaveValue('24');
    await expect(canvas.queryByRole('button', { name: '이동' })).toBeNull();

    await userEvent.clear(input);
    await userEvent.type(input, '33');
    await userEvent.keyboard('{ArrowUp}{Enter}');
    if (
      input.ownerDocument.defaultView?.matchMedia('(pointer: coarse)').matches
    ) {
      await expect(input).not.toHaveFocus();
    } else {
      await expect(input).toHaveFocus();
      await userEvent.tab();
    }
    await expect(input).toHaveValue('34');
    await userEvent.click(input);

    await userEvent.clear(input);
    await userEvent.type(input, '24');
    await userEvent.keyboard('{Enter}');
    await expect(input).toHaveValue('24');
    input.blur();
  },
};

export const JumpControls: Story = {
  name: 'Jump Controls',
  parameters: { layout: 'fullscreen' },
  render: () => (
    <BasicPagination initialPage={24} totalPages={80} showJumpButtons />
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const mobile =
      canvasElement.ownerDocument.defaultView?.matchMedia(
        '(width < 640px)',
      ).matches;

    async function expectCurrentPage(page: number) {
      if (mobile) {
        await expect(
          canvas.getByRole('textbox', { name: '현재 페이지' }),
        ).toHaveValue(String(page));

        return;
      }

      await expect(
        canvas.getByRole('button', { name: `${page}쪽` }),
      ).toHaveAttribute('aria-current', 'page');
    }

    await expectCurrentPage(24);
    await userEvent.click(
      canvas.getByRole('button', { name: '10페이지 이전' }),
    );
    await expectCurrentPage(14);
    await userEvent.click(
      canvas.getByRole('button', { name: '10페이지 다음' }),
    );
    await expectCurrentPage(24);
  },
};

export const MobileJumpControls: Story = {
  tags: ['!dev'],
  parameters: { layout: 'fullscreen' },
  globals: Compact.globals,
  render: () => (
    <>
      <BasicPagination
        initialPage={24}
        totalPages={80}
        label="두 자리"
        showJumpButtons
      />
      <BasicPagination
        initialPage={1000}
        totalPages={1234}
        label="네 자리"
        showJumpButtons
      />
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    for (const { label, page, total } of [
      { label: '두 자리', page: 24, total: 80 },
      { label: '네 자리', page: 1000, total: 1234 },
    ]) {
      const nav = canvas.getByRole('navigation', { name: label });
      const pagination = within(nav);
      const input = pagination.getByRole('textbox', { name: '현재 페이지' });
      const controls = [...pagination.getAllByRole('button'), input];
      const navBounds = nav.getBoundingClientRect();
      await expect(controls).toHaveLength(5);
      await expect(input).toHaveValue(String(page));
      await expect(input).toHaveAccessibleDescription(`전체 ${total}쪽`);
      const suffix = pagination.getByText(`/ ${total}`);
      await expect(suffix.scrollWidth).toBeLessThanOrEqual(suffix.clientWidth);
      await expect(suffix.getBoundingClientRect().left).toBeGreaterThanOrEqual(
        input.getBoundingClientRect().right,
      );
      await expect(suffix.getBoundingClientRect().right).toBeLessThanOrEqual(
        pagination
          .getByRole('button', { name: '다음 페이지' })
          .getBoundingClientRect().left,
      );

      for (const control of controls) {
        const { top, left, right, width, height } =
          control.getBoundingClientRect();
        await expect(top).toBe(controls[0].getBoundingClientRect().top);
        await expect(left).toBeGreaterThanOrEqual(navBounds.left);
        await expect(right).toBeLessThanOrEqual(navBounds.right);
        await expect(width).toBeGreaterThanOrEqual(44);
        await expect(height).toBeGreaterThanOrEqual(44);
      }
    }

    const pagination = within(
      canvas.getByRole('navigation', { name: '두 자리' }),
    );
    const input = pagination.getByRole('textbox', { name: '현재 페이지' });
    const previousJump = pagination.getByRole('button', {
      name: '10페이지 이전',
    });
    await userEvent.click(previousJump);
    await expect(input).toHaveValue('14');
    await userEvent.click(previousJump);
    await expect(previousJump).toBeDisabled();
    await expect(input).toHaveValue('4');
    const nextJump = pagination.getByRole('button', { name: '10페이지 다음' });
    await userEvent.click(nextJump);
    await userEvent.click(nextJump);
  },
};

export const ContainerCompact: Story = {
  tags: ['!dev'],
  render: (args) => (
    <div style={{ width: 400 }}>
      <Pagination {...args} label="360px 기준" compactAt="360px" />
      <Pagination {...args} label="640px 기준" compactAt="640px" />
    </div>
  ),
  play: async ({ canvas }) => {
    const numbered = within(
      canvas.getByRole('navigation', { name: '360px 기준' }),
    );
    const compact = within(
      canvas.getByRole('navigation', { name: '640px 기준' }),
    );
    await expect(numbered.getByRole('button', { name: '1쪽' })).toBeVisible();
    await expect(numbered.queryByRole('combobox')).toBeNull();
    await expect(
      compact.getByRole('combobox', { name: '페이지 선택' }),
    ).toBeVisible();
    await expect(compact.queryByRole('button', { name: '1쪽' })).toBeNull();
    await expect(
      compact.getByRole('button', { name: '다음 페이지' }),
    ).toBeVisible();
  },
};

export const ScopedFont: Story = {
  tags: ['!dev'],
  render: (args) => (
    <div>
      <style>{`
        [data-theme="pagination-font-test"] {
          --ui-font-ui: serif;
        }
        [data-theme="pagination-font-test"] .pagination-font-override {
          --ui-pagination-font: monospace;
        }
      `}</style>
      <div data-theme="pagination-font-test">
        <Pagination {...args} label="기본 페이지" variant="numbered" />
        <div className="pagination-font-override">
          <Pagination {...args} label="서체를 바꾼 페이지" variant="numbered" />
          <Pagination
            {...args}
            label="서체를 바꾼 직접 선택"
            variant="select"
          />
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const defaultPages = canvas.getByRole('navigation', {
      name: '기본 페이지',
    });
    const customPages = canvas.getByRole('navigation', {
      name: '서체를 바꾼 페이지',
    });
    const compactPage = canvas.getByRole('combobox', { name: '페이지 선택' });

    await expect(
      within(defaultPages).getByRole('button', { name: '1쪽' }),
    ).toHaveStyle({
      'font-family': 'serif',
      'font-size': '13px',
      'font-weight': '700',
    });
    await expect(compactPage).toHaveStyle({ 'font-family': 'monospace' });

    for (const name of ['1쪽', '2쪽']) {
      await expect(
        within(customPages).getByRole('button', { name }),
      ).toHaveStyle({
        'font-family': 'monospace',
        'font-size': '13px',
        'font-weight': name === '1쪽' ? '700' : '400',
      });
    }
  },
};
