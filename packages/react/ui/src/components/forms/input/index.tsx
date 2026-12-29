'use client';

import { useInputRef } from '../../../internal/use-input-ref.js';
import '@glibs/styles/components/input.css';
import { Input as BaseInput } from '@base-ui/react/input';
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useId,
  useState,
} from 'react';
import {
  FieldShell,
  fieldSlots,
  type FieldOwnProps,
  type FieldSize,
  type FieldStatus,
  type FieldVariant,
  join,
} from '../../../internal/field/index.js';

export type InputVariant = FieldVariant;
export type InputSize = FieldSize;
export type InputStatus = FieldStatus;

export interface InputProps
  extends
    FieldOwnProps,
    Omit<ComponentPropsWithoutRef<'input'>, 'size' | 'label'> {
  /**
   * `maxLength`와 함께 줄 때만 글자수를 센다. 길이를 `value`에서 읽으므로 **제어 컴포넌트로
   * 써야 한다** - 비제어로 두면 첫 렌더의 `defaultValue` 길이에서 멈춘다.
   */
  showCount?: boolean;
  /** 값이 있고 입력 또는 지우기 버튼에 focus가 있을 때 지우기를 표시한다. 기본값은 `false`. */
  showClear?: boolean;
  /** 지우기 동작. `showClear`와 함께 제어 값으로 사용한다. */
  onClear?: () => void;
  clearIcon?: ReactNode;
  clearLabel?: string;
}

const CLEAR_GLYPH = (
  <svg
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M3 3l6 6M9 3l-6 6"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const DefaultInput = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    labelHidden,
    variant = 'outlined',
    size = 'md',
    status = 'default',
    helperText,
    showCount = false,
    showClear = false,
    leading,
    trailing,
    onClear,
    clearIcon,
    clearLabel = '입력 지우기',
    focusVisible,
    fieldClassName,
    fieldRef,
    className,
    id: idProp,
    maxLength,
    value,
    defaultValue,
    disabled,
    readOnly,
    required,
    ...inputProps
  },
  ref,
) {
  const autoId = useId();
  const { inputRef, setInputRef } = useInputRef(ref);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  const id = idProp ?? autoId;
  const helpId = `${id}-help`;

  const text = String(value ?? defaultValue ?? '');
  const count =
    showCount && maxLength != null ? `${text.length}/${maxLength}` : null;
  const shouldShowClear =
    showClear &&
    Boolean(onClear) &&
    !disabled &&
    !readOnly &&
    text.length > 0 &&
    isFocusedWithin;

  return (
    <FieldShell
      id={id}
      helpId={helpId}
      control="input"
      label={label}
      labelHidden={labelHidden}
      variant={variant}
      size={size}
      disabled={disabled}
      status={status}
      helperText={helperText}
      required={required}
      leading={leading}
      trailing={trailing}
      focusVisible={focusVisible}
      fieldClassName={fieldClassName}
      fieldRef={fieldRef}
      footEnd={count ? <span className="ui-field__count">{count}</span> : null}
    >
      <span
        className="ui-input__line"
        onFocusCapture={() => setIsFocusedWithin(true)}
        onBlurCapture={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setIsFocusedWithin(false);
          }
        }}
      >
        <InputField
          {...inputProps}
          ref={setInputRef}
          id={id}
          className={className}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          maxLength={maxLength}
          aria-invalid={status === 'error' || inputProps['aria-invalid']}
          aria-describedby={
            [inputProps['aria-describedby'], helperText && helpId]
              .filter(Boolean)
              .join(' ') || undefined
          }
        />
        {shouldShowClear ? (
          <button
            className="ui-field__clear"
            type="button"
            aria-label={clearLabel}
            onMouseDown={(event) => {
              if (event.button === 0) event.preventDefault();
            }}
            onClick={() => {
              onClear?.();
              inputRef.current?.focus();
            }}
          >
            {clearIcon ?? CLEAR_GLYPH}
          </button>
        ) : null}
      </span>
    </FieldShell>
  );
});

function InputField({
  className,
  ref,
  ...props
}: React.ComponentPropsWithRef<'input'>) {
  return (
    <BaseInput
      {...props}
      render={<input ref={ref} />}
      className={join('ui-field__control', className)}
    />
  );
}

export const Input = Object.assign(DefaultInput, {
  ...fieldSlots('input'),
  Field: InputField,
});
