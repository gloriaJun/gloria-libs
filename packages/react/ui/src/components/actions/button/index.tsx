'use client';

import '@glibs/styles/components/button.css';
import { Button as BaseButton } from '@base-ui/react/button';
import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';

export type ButtonVariant = 'solid' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonTone = 'default' | 'danger';

export type ButtonColor =
  'accent' | 'default' | 'success' | 'warning' | 'danger';

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /**
   * 파괴적 조작. variant와 직교하는 축이라 따로 둔다 - 삭제는 solid로도 ghost로도 나오고,
   * variant 목록에 danger를 끼워 넣으면 "빨간 ghost 삭제"를 표현할 방법이 사라진다.
   */
  tone?: ButtonTone;
  /**
   * 아이콘 하나만 담는 정사각 버튼. 좌우 여백을 없애고 폭을 높이에 맞춘다.
   * 라벨이 보이지 않으므로 `aria-label`은 호출자가 반드시 준다.
   */
  iconOnly?: boolean;
}

function join(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(' ');
}

/**
 * 버튼. Input과 높이·반경비율·포커스 링 토큰을 공유하므로 한 줄에 놓으면 모서리가 맞는다.
 * `type` 기본값을 "button"으로 둔다 - 폼 안에서 의도치 않게 제출되는 사고가 더 잦다.
 */
const ButtonRoot = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'solid',
    size = 'md',
    tone = 'default',
    color = tone === 'danger' ? 'danger' : undefined,
    iconOnly = false,
    type = 'button',
    className,
    ...props
  },
  ref,
) {
  return (
    <BaseButton
      {...props}
      render={<button ref={ref} />}
      type={type}
      className={join('ui-button', className)}
      data-color={color}
      data-variant={variant}
      data-size={size}
      data-tone={tone === 'danger' && color === 'danger' ? tone : undefined}
      data-icon-only={iconOnly ? 'true' : undefined}
    />
  );
});

function ButtonIcon(props: React.ComponentPropsWithRef<'span'>) {
  return <span aria-hidden="true" {...props} />;
}

function ButtonLabel(props: React.ComponentPropsWithRef<'span'>) {
  return <span {...props} />;
}

export const Button = Object.assign(ButtonRoot, {
  Root: ButtonRoot,
  Icon: ButtonIcon,
  Label: ButtonLabel,
});
