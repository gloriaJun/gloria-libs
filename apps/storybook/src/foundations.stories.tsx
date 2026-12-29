import type { Meta, StoryObj } from '@storybook/react';
import type { CSSProperties } from 'react';
import colors from 'tailwindcss/colors';
import { Button } from '@glibs/react-ui';
import { colorRoles } from './color-roles';
import '@glibs/styles/tokens.css';
import './foundations.css';

const meta = { title: 'Foundations' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Colors: Story = {
  render: () => (
    <section className="foundations">
      <h2>역할별 색상</h2>
      <p>툴바에서 테마와 색상 모드를 바꾸면 배경색과 글자색이 함께 바뀝니다.</p>
      <div className="foundations__roles">
        {colorRoles.map((role) => (
          <div key={role}>
            <h3>{role}</h3>
            {['', '-hover', '-active', '-soft'].map((suffix) => {
              const token = '--gl-' + role + suffix;
              const ink =
                '--gl-' +
                role +
                (suffix === '-soft' ? '-soft' : '') +
                '-foreground';
              return (
                <div
                  key={token}
                  style={{
                    background: 'var(' + token + ')',
                    color: 'var(' + ink + ')',
                  }}
                >
                  <code>{token}</code>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  ),
};

const colorFamilies = Object.entries(colors)
  .filter(([, shades]) => typeof shades === 'object')
  .map(([family]) => family);
const colorSteps = Object.keys(colors.gray);

export const Palette: Story = {
  name: 'Color Palette',
  render: () => (
    <section className="foundations" aria-label="Color Palette">
      <p>
        Tailwind의 기본 팔레트를 색 계열과 명도 단계로 비교합니다. 예를 들어
        Violet 500은 <code>--ui-palette-violet-500</code>입니다.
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
  ),
};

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
