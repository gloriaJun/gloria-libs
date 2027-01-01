import type { Meta, StoryObj } from '@storybook/react';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import colors from 'tailwindcss/colors';
import { Button } from '@glibs/react-ui';
import { useTheme } from '@glibs/react-ui/theme';
import { colorRoles } from './color-roles';
import '@glibs/styles/tokens.css';
import './foundations.css';

const meta = { title: 'Foundations' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const baseColors = {
  background: '화면 배경',
  surface: '카드·대화상자 배경',
  foreground: '기본 텍스트·아이콘',
  muted: '보조 텍스트·아이콘',
  border: '테두리와 구분선',
  focus: '키보드 포커스 링',
};

const roleExamples = {
  accent: '주요 액션 · 저장',
  default: '일반 액션 · 취소',
  success: '성공 · 저장 완료',
  warning: '주의 · 만료 예정',
  danger: '위험 · 삭제',
};

const roleIcons = {
  accent: 'M4 3h12l4 4v14H4z M8 3v6h7V3 M8 21v-8h8v8',
  default: 'M6 6l12 12M18 6L6 18',
  success: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M7 12l3 3 7-7',
  warning: 'M12 3L2 21h20z M12 10v4 M12 17v.1',
  danger: 'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
};

const colorVariants = [
  { label: '기본', suffix: '' },
  { label: 'Hover', suffix: '-hover' },
  { label: 'Active', suffix: '-active' },
  { label: 'Soft', suffix: '-soft' },
];

export const Colors: Story = {
  render: () => <ColorsGuide />,
};

function ColorsGuide() {
  const { theme, colorScheme } = useTheme();
  const guide = useRef<HTMLDivElement>(null);
  const [hexValues, setHexValues] = useState<Record<string, string>>({});

  useLayoutEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return;

    const readColors = () => {
      if (!guide.current) return;
      const values: Record<string, string> = {};
      for (const sample of guide.current.querySelectorAll('[data-token]')) {
        // Canvas converts resolved color-mix() values to 8-bit sRGB.
        context.fillStyle = getComputedStyle(sample).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        const { data } = context.getImageData(0, 0, 1, 1);
        const hex = Array.from(data.slice(0, 3), (channel) =>
          channel.toString(16).padStart(2, '0'),
        ).join('');
        values[sample.getAttribute('data-token')!] = '#' + hex.toUpperCase();
      }
      setHexValues(values);
    };

    readColors();
    const system =
      colorScheme === 'system' ? matchMedia('(prefers-color-scheme: dark)') : null;
    system?.addEventListener('change', readColors);
    import.meta.hot?.on('vite:afterUpdate', readColors);
    return () => {
      system?.removeEventListener('change', readColors);
      import.meta.hot?.off('vite:afterUpdate', readColors);
    };
  }, [theme, colorScheme]);

  return (
    <div className="gl-docs foundations__colors" ref={guide}>
      <section>
        <h2>Base Colors</h2>
        <p>툴바에서 테마와 색상 모드를 바꿔 화면의 기본 색상을 비교하세요.</p>
        <ul className="foundations__base-colors" role="list">
          {Object.entries(baseColors).map(([name, usage]) => (
            <li key={name}>
              <span
                className="foundations__swatch"
                style={{ backgroundColor: `var(--gl-${name})` }}
              />
              <strong>{usage}</strong>
              <code>--gl-{name}</code>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Semantic Colors</h2>
        <p>
          텍스트와 아이콘에는 배경과 같은 역할의 전경색(<code>-foreground</code>)을
          사용합니다.
        </p>
        <div>
          <table
            className="foundations__roles"
            role="table"
            aria-label="Semantic Colors"
          >
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">
                  사용 예시
                </th>
                <th scope="col" role="columnheader">
                  Background
                </th>
                <th scope="col" role="columnheader">
                  Foreground
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {colorRoles.map((role) => (
                <tr role="row" key={role}>
                  <th scope="row" role="rowheader">
                    <span className="foundations__role-label" aria-hidden="true">
                      사용 예시
                    </span>
                    <strong
                      style={{
                        backgroundColor: `var(--gl-${role})`,
                        color: `var(--gl-${role}-foreground)`,
                      }}
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        width="20"
                        height="20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d={roleIcons[role]} />
                      </svg>
                      {roleExamples[role]}
                    </strong>
                  </th>
                  {['', '-foreground'].map((suffix) => {
                    const token = `--gl-${role}${suffix}`;
                    return (
                      <td role="cell" key={token}>
                        <span className="foundations__role-label" aria-hidden="true">
                          {suffix ? 'Foreground' : 'Background'}
                        </span>
                        <div className="foundations__role-color">
                          <span
                            aria-hidden="true"
                            className="foundations__swatch"
                            data-token={token}
                            style={{ backgroundColor: `var(${token})` }}
                          />
                          <code>{token}</code>
                          <code>{hexValues[token]}</code>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <ColorStates hexValues={hexValues} />
      <ColorPalette />
    </div>
  );
}

function ColorStates({ hexValues }: { hexValues: Record<string, string> }) {
  return (
    <section>
      <h2>States &amp; Variants</h2>
      <p>
        저장(Accent)과 취소(Default) 버튼에 포인터를 올리면 Hover 색상으로,
        버튼을 누르고 있으면 Active 색상으로 바뀝니다.
      </p>
      <div className="foundations__color-actions">
        <Button variant="solid" color="accent">
          저장
        </Button>
        <Button variant="solid" color="default">
          취소
        </Button>
      </div>
      <p>
        아래 예시는 상태별 배경색과 HEX 값을 보여줍니다. 강조도를 낮추려면
        Soft 배경과 같은 역할의 <code>-soft-foreground</code>를 함께 사용합니다.
      </p>
      {colorRoles.map((role) => (
        <div className="foundations__variants" key={role}>
          <h3>{role}</h3>
          {colorVariants.map(({ label, suffix }) => {
            const token = `--gl-${role}${suffix}`;
            const foreground = suffix === '-soft' ? token : `--gl-${role}`;
            return (
              <div key={token}>
                <strong
                  data-token={token}
                  style={{
                    backgroundColor: `var(${token})`,
                    color: `var(${foreground}-foreground)`,
                  }}
                >
                  {label}
                </strong>
                <code>{token}</code>
                <code>{hexValues[token]}</code>
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}

const colorFamilies = Object.entries(colors)
  .filter(([, shades]) => typeof shades === 'object')
  .map(([family]) => family);
const colorSteps = Object.keys(colors.gray);

function ColorPalette() {
  return (
    <section aria-label="Color Palette">
      <h2>Color Palette</h2>
      <p>
        새 테마를 만들 때 Tailwind 기본 색상을 계열과 명도별로 비교하세요.
        예를 들어 Violet 500은 <code>--ui-palette-violet-500</code>입니다.
      </p>
      <ul className="foundations__palette-solids" role="list">
        {['black', 'white'].map((color) => {
          const token = '--ui-palette-' + color;
          return (
            <li key={color}>
              <div
                aria-hidden="true"
                className="foundations__swatch"
                style={{ backgroundColor: 'var(' + token + ')' }}
              />
              <code>{token}</code>
            </li>
          );
        })}
      </ul>
      <div
        className="foundations__palette-scroll"
        role="region"
        aria-label="Palette swatches"
        tabIndex={0}
      >
        <table className="foundations__palette-table">
          <thead>
            <tr>
              <th scope="col">Color</th>
              {colorSteps.map((shade) => (
                <th scope="col" key={shade}>
                  {shade}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {colorFamilies.map((family) => (
              <tr key={family}>
                <th scope="row">{family}</th>
                {colorSteps.map((shade) => {
                  const token = '--ui-palette-' + family + '-' + shade;
                  return (
                    <td key={shade} title={token}>
                      <div
                        className="foundations__swatch"
                        style={{ backgroundColor: 'var(' + token + ')' }}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const typographySamples = [
  { label: 'H1', element: 'h1', size: '4xl', dimensions: '36px / 40px' },
  { label: 'H2', element: 'h2', size: '2xl', dimensions: '24px / 32px' },
  { label: 'H3', element: 'h3', size: 'xl', dimensions: '20px / 28px' },
  { label: 'Body', element: 'p', size: 'base', dimensions: '16px / 24px' },
  { label: 'Caption', element: 'p', size: 'sm', dimensions: '14px / 20px' },
  { label: 'Code', element: 'code', size: 'sm', dimensions: '14px / 20px' },
] as const;

export const TypographyAndSpacing: Story = {
  name: 'Typography',
  render: () => (
    <section className="foundations" aria-label="Typography">
      <p>
        제목과 본문에 크기·행간 토큰을 연결한 예입니다. 픽셀 값은 기본 글자 크기
        16px 기준입니다.
      </p>
      <dl className="foundations__type-list">
        {typographySamples.map(
          ({ label, element: Element, size, dimensions }) => (
            <div key={label}>
              <dt>
                <strong>{label}</strong> <code>--ui-text-{size}</code>{' '}
                <span>{dimensions}</span>
              </dt>
              <dd>
                <Element
                  className="foundations__type-sample"
                  style={{
                    fontSize: 'var(--ui-text-' + size + ')',
                    lineHeight: 'var(--ui-text-' + size + '--line-height)',
                  }}
                >
                  {Element === 'code'
                    ? 'pnpm install'
                    : '기술을 배우고 기록합니다.'}
                </Element>
              </dd>
            </div>
          ),
        )}
      </dl>
    </section>
  ),
};

const spacingSteps = [1, 2, 3, 4, 6, 8] as const;

const spacingDescriptions = {
  gap: '블록 두 개 사이의 간격입니다. 양쪽 블록의 크기는 같습니다.',
  margin: '왼쪽 점선에서 블록까지의 바깥 여백입니다.',
  padding:
    '테두리 안쪽에서 블록까지의 여백입니다. 네 방향에 같은 값을 적용합니다.',
};

function SpacingExamples({
  property,
}: {
  property: keyof typeof spacingDescriptions;
}) {
  return (
    <section className="foundations" aria-label={property}>
      <p>{spacingDescriptions[property]}</p>
      <ul className="foundations__spacing-list" role="list">
        {spacingSteps.map((step) => (
          <li className="foundations__spacing-row" key={step}>
            <span className="foundations__spacing-label">
              <code>--ui-space-{step}</code> · {step * 4}px
            </span>
            <div
              aria-hidden="true"
              className={
                'foundations__spacing-demo foundations__spacing-demo--' +
                property
              }
              style={
                {
                  '--foundations-space': 'var(--ui-space-' + step + ')',
                } as CSSProperties
              }
            >
              <div className="foundations__spacing-block" />
              {property === 'gap' && (
                <div className="foundations__spacing-block" />
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export const Gap: Story = { render: () => <SpacingExamples property="gap" /> };
export const Margin: Story = {
  render: () => <SpacingExamples property="margin" />,
};
export const Padding: Story = {
  render: () => <SpacingExamples property="padding" />,
};

function SurfaceExamples({
  steps,
  token,
  property,
}: {
  steps: readonly (string | number)[];
  token: string;
  property: 'borderRadius' | 'boxShadow' | 'borderWidth';
}) {
  return (
    <ul className="foundations__surface-list" role="list">
      {steps.map((step) => {
        const name = token + '-' + step;
        return (
          <li key={step}>
            <div
              aria-hidden="true"
              className={
                'foundations__surface foundations__surface--' + property
              }
              style={{ [property]: 'var(' + name + ')' }}
            />
            <code>{name}</code>
          </li>
        );
      })}
    </ul>
  );
}

export const Radius: Story = {
  render: () => (
    <section className="foundations" aria-label="Radius">
      <SurfaceExamples
        steps={['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl']}
        token="--ui-radius"
        property="borderRadius"
      />
    </section>
  ),
};

export const Shadows: Story = {
  render: () => (
    <section className="foundations" aria-label="Shadows">
      <SurfaceExamples
        steps={['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl']}
        token="--ui-shadow"
        property="boxShadow"
      />
    </section>
  ),
};

export const Borders: Story = {
  render: () => (
    <section className="foundations" aria-label="Borders">
      <SurfaceExamples
        steps={[1, 2, 4]}
        token="--ui-border-width"
        property="borderWidth"
      />
      <div>
        <h2>Focus Ring</h2>
        <p>Tab으로 버튼에 포커스를 옮겨 포커스 링을 확인합니다.</p>
        <Button variant="outline">Focus Example</Button>
      </div>
    </section>
  ),
};

export const ZIndex: Story = {
  name: 'Z-index',
  render: () => (
    <section className="foundations" aria-label="Z-index">
      <p>같은 stacking context에서는 z-index가 큰 요소가 앞에 표시됩니다.</p>
      <div className="foundations__layer-stack">
        <div className="foundations__layer foundations__layer--dropdown">
          <span>Dropdown</span>
          <code>--ui-z-dropdown</code>
        </div>
        <div className="foundations__layer foundations__layer--modal">
          <span>Modal</span>
          <code>--ui-z-modal</code>
        </div>
        <div className="foundations__layer foundations__layer--toast">
          <span>Toast</span>
          <code>--ui-z-toast</code>
        </div>
      </div>
    </section>
  ),
};
