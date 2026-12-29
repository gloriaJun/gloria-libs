'use client';

import { Field as BaseField } from '@base-ui/react/field';
import type { ReactNode, Ref } from 'react';

export type FieldVariant = 'outlined' | 'underlined' | 'filled';
export type FieldSize = 'sm' | 'md' | 'lg';
export type FieldStatus = 'default' | 'error' | 'success';

/** 세 컴포넌트가 그대로 물려주는 축. 각 컴포넌트의 Props가 이것을 extends 한다. */
export interface FieldOwnProps {
  /** 캡션 텍스트. 라벨 없는 입력은 만들지 않는다. */
  label: string;
  /** 시각적으로만 숨긴 라벨을 스크린 리더에 제공한다. */
  labelHidden?: boolean;
  /** 구조를 바꾸는 축. 스킨은 `--ui-*` 토큰이 담당한다. */
  variant?: FieldVariant;
  size?: FieldSize;
  /** disabled는 네이티브 prop에서 온다 - 상태 축을 두 곳에 두지 않는다. */
  status?: FieldStatus;
  helperText?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  /**
   * 스토리북 상태 매트릭스가 포커스 행을 한 화면에 세우기 위한 훅. 실제 `:focus-within`과
   * 같은 CSS 규칙을 공유하므로 문서용 스타일이 따로 생기지 않는다.
   */
  focusVisible?: boolean;
  /** 바깥 래퍼(.ui-field)에 붙는 클래스. `className`은 컨트롤 자체로 간다. */
  fieldClassName?: string;
  fieldRef?: Ref<HTMLDivElement>;
}

export interface FieldShellProps extends FieldOwnProps {
  id: string;
  helpId: string;
  /** 어떤 컨트롤이 들어 있는지. CSS가 요소 선택자 대신 이 값을 잡는다. */
  control: 'input' | 'select' | 'textarea';
  variant: FieldVariant;
  size: FieldSize;
  disabled?: boolean;
  required?: boolean;
  /** 도움말 줄 오른쪽 끝(글자수처럼 값에 딸린 것). */
  footEnd?: ReactNode;
  children: ReactNode;
}

export function join(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(' ');
}

export type FieldRootProps = Pick<
  FieldOwnProps,
  'variant' | 'size' | 'labelHidden' | 'status'
> & {
  disabled?: boolean;
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ref?: Ref<HTMLDivElement>;
};

function FieldRoot({
  control,
  variant = 'outlined',
  size = 'md',
  labelHidden,
  status = 'default',
  disabled,
  className,
  ...props
}: FieldRootProps & { control: FieldShellProps['control'] }) {
  return (
    <BaseField.Root
      {...props}
      disabled={disabled}
      invalid={!disabled && status === 'error'}
      className={join('ui-field', className)}
      data-variant={variant}
      data-size={size}
      data-state={disabled ? 'disabled' : status}
      data-control={control}
      data-label={labelHidden ? 'hidden' : undefined}
    />
  );
}

function Label({ className, ...props }: React.ComponentPropsWithRef<'label'>) {
  return (
    <BaseField.Label
      {...props}
      className={join('ui-field__caption', className)}
    />
  );
}

function Description({
  className,
  ...props
}: React.ComponentPropsWithRef<'p'>) {
  return (
    <BaseField.Description
      {...props}
      className={join('ui-field__help', className)}
    />
  );
}

function Control({
  className,
  children,
  ...props
}: React.ComponentPropsWithRef<'div'>) {
  return (
    <div {...props} className={join('ui-field__box', className)}>
      <span className="ui-field__rail" aria-hidden="true" />
      {children}
    </div>
  );
}

function Stack({ className, ...props }: React.ComponentPropsWithRef<'span'>) {
  return <span {...props} className={join('ui-field__stack', className)} />;
}

function Prefix({ className, ...props }: React.ComponentPropsWithRef<'span'>) {
  return (
    <span
      aria-hidden="true"
      {...props}
      className={join('ui-field__lead', className)}
    />
  );
}

function Suffix({ className, ...props }: React.ComponentPropsWithRef<'span'>) {
  return (
    <span
      aria-hidden="true"
      {...props}
      className={join('ui-field__trail', className)}
    />
  );
}

export function fieldSlots(control: FieldShellProps['control']) {
  function Root(props: FieldRootProps) {
    return <FieldRoot {...props} control={control} />;
  }
  return { Root, Label, Description, Control, Stack, Prefix, Suffix };
}
export function FieldShell({
  id,
  helpId,
  control,
  label,
  variant,
  size,
  status,
  disabled,
  helperText,
  required,
  labelHidden,
  leading,
  trailing,
  footEnd,
  focusVisible,
  fieldClassName,
  fieldRef,
  children,
}: FieldShellProps) {
  const caption = (
    <Label htmlFor={id}>
      {label}
      {/* 별표는 시각 전용이다. 스크린리더에는 네이티브 `required`가 이미 나가므로
          여기서 한 번 더 읽으면 라벨이 "레시피 이름 별표"가 된다. */}
      {required ? (
        <span className="ui-field__required" aria-hidden="true">
          *
        </span>
      ) : null}
    </Label>
  );

  return (
    <FieldRoot
      control={control}
      ref={fieldRef}
      disabled={disabled}
      status={status}
      className={fieldClassName}
      variant={variant}
      size={size}
      labelHidden={labelHidden}
    >
      {variant === 'underlined' ? caption : null}
      <Control data-focus-visible={focusVisible ? 'true' : undefined}>
        {leading ? <Prefix>{leading}</Prefix> : null}
        <Stack>
          {variant === 'underlined' ? null : caption}
          {children}
        </Stack>
        {trailing ? <Suffix>{trailing}</Suffix> : null}
      </Control>
      {helperText || footEnd ? (
        <div className="ui-field__foot">
          {helperText ? (
            <Description id={helpId}>{helperText}</Description>
          ) : (
            <span />
          )}
          {footEnd}
        </div>
      ) : null}
    </FieldRoot>
  );
}
