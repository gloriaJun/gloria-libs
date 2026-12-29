'use client';

import { useInputRef } from '../../../internal/use-input-ref.js';
import '@glibs/styles/components/checkbox.css';
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import {
  createContext,
  useContext,
  forwardRef,
  useLayoutEffect,
  useEffect,
  useState,
} from 'react';
import type { ReactNode } from 'react';

export type CheckboxSize = 'md' | 'lg';

export interface CheckboxProps extends Omit<
  BaseCheckbox.Root.Props,
  'render' | 'ref' | 'nativeButton' | 'inputRef' | 'children' | 'className'
> {
  ref?: React.Ref<HTMLInputElement>;
  size?: CheckboxSize;
  /** 기본 체크 표시를 대체할 노드. 패키지는 아이콘 라이브러리를 import하지 않는다. */
  indicator?: ReactNode;
  children?: ReactNode;
  className?: string;
  labelClassName?: string;
}

function join(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(' ');
}

type CheckboxRootProps = Omit<CheckboxProps, 'indicator'>;
const CheckboxContext = createContext<CheckboxRootProps | null>(null);

function CheckboxRoot({
  size = 'md',
  labelClassName,
  children,
  ...props
}: CheckboxRootProps) {
  return (
    <label
      className={join('ui-checkbox', labelClassName)}
      data-size={size}
      data-disabled={props.disabled ? 'true' : undefined}
    >
      <CheckboxContext value={props}>{children}</CheckboxContext>
    </label>
  );
}

function CheckboxBox({
  children,
  className,
  style,
}: Pick<React.ComponentProps<'span'>, 'children' | 'className' | 'style'>) {
  const checkbox = useContext(CheckboxContext);
  if (!checkbox) throw new Error('Checkbox.Box requires Checkbox.Root');
  const {
    ref,
    disabled,
    checked,
    defaultChecked = false,
    onCheckedChange,
    form,
    className: rootClass,
    ...props
  } = checkbox;
  const { inputRef, setInputRef } = useInputRef(ref);
  const [uncontrolledChecked, setUncontrolledChecked] =
    useState(defaultChecked);

  // Native reset restores defaultChecked even when React owns the value.
  useLayoutEffect(() => {
    if (inputRef.current && checked !== undefined) {
      inputRef.current.defaultChecked = checked;
    }
  }, [checked, inputRef]);

  useEffect(() => {
    const formElement = inputRef.current?.form;
    if (!formElement || checked !== undefined) return;
    const reset = (event: Event) => {
      queueMicrotask(() => {
        if (!event.defaultPrevented) {
          setUncontrolledChecked(
            inputRef.current?.defaultChecked ?? defaultChecked,
          );
        }
      });
    };
    formElement.addEventListener('reset', reset);
    return () => formElement.removeEventListener('reset', reset);
  }, [checked, defaultChecked, form, inputRef]);

  return (
    <BaseCheckbox.Root
      {...props}
      nativeButton={false}
      style={style ?? props.style}
      disabled={disabled}
      form={form}
      checked={checked ?? uncontrolledChecked}
      onCheckedChange={(nextChecked, details) => {
        onCheckedChange?.(nextChecked, details);
        if (checked === undefined && !details.isCanceled)
          setUncontrolledChecked(nextChecked);
      }}
      inputRef={setInputRef}
      className={join('ui-checkbox__box', rootClass, className)}
    >
      {children}
    </BaseCheckbox.Root>
  );
}

function CheckboxIndicator({
  className,
  children,
  ...props
}: Omit<BaseCheckbox.Indicator.Props, 'className'> & { className?: string }) {
  return (
    <BaseCheckbox.Indicator
      {...props}
      className={join('ui-checkbox__indicator', className)}
    >
      {children ?? <span className="ui-checkbox__mark" />}
    </BaseCheckbox.Indicator>
  );
}

function CheckboxLabel({
  className,
  ...props
}: React.ComponentPropsWithRef<'span'>) {
  return <span {...props} className={join('ui-checkbox__label', className)} />;
}

const DefaultCheckbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox({ indicator, children, ...props }, ref) {
    return (
      <CheckboxRoot {...props} ref={ref}>
        <CheckboxBox>
          <CheckboxIndicator>{indicator}</CheckboxIndicator>
        </CheckboxBox>
        {children ? <CheckboxLabel>{children}</CheckboxLabel> : null}
      </CheckboxRoot>
    );
  },
);

export const Checkbox = Object.assign(DefaultCheckbox, {
  Root: CheckboxRoot,
  Box: CheckboxBox,
  Indicator: CheckboxIndicator,
  Label: CheckboxLabel,
});
