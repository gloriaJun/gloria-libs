'use client';

import '@glibs/styles/components/select.css';
import { Field as BaseField } from '@base-ui/react/field';
import { type ComponentPropsWithoutRef, forwardRef, useId } from 'react';
import {
  FieldShell,
  fieldSlots,
  type FieldOwnProps,
  type FieldSize,
  type FieldStatus,
  type FieldVariant,
  join,
} from '../../../internal/field/index.js';

export type SelectVariant = FieldVariant;
export type SelectSize = FieldSize;
export type SelectStatus = FieldStatus;

export interface SelectProps
  extends
    FieldOwnProps,
    Omit<ComponentPropsWithoutRef<'select'>, 'size' | 'label'> {}

/** 패키지는 아이콘 라이브러리를 import하지 않는다. 화살표도 CSS가 아니라 이 도형이 그린다. */
const CHEVRON = (
  <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">
    <path
      d="M1 1l4 4 4-4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const DefaultSelect = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      label,
      labelHidden,
      variant = 'outlined',
      size = 'md',
      status = 'default',
      helperText,
      leading,
      trailing,
      focusVisible,
      fieldClassName,
      fieldRef,
      className,
      id: idProp,
      disabled,
      required,
      children,
      ...selectProps
    },
    ref,
  ) {
    const autoId = useId();
    const id = idProp ?? autoId;
    const helpId = `${id}-help`;

    return (
      <FieldShell
        id={id}
        helpId={helpId}
        control="select"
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
      >
        <SelectField
          {...selectProps}
          ref={ref}
          id={id}
          className={className}
          disabled={disabled}
          required={required}
          aria-invalid={status === 'error' || selectProps['aria-invalid']}
          aria-describedby={
            [selectProps['aria-describedby'], helperText && helpId]
              .filter(Boolean)
              .join(' ') || undefined
          }
        >
          {children}
        </SelectField>
      </FieldShell>
    );
  },
);

function SelectField({
  className,
  ref,
  ...props
}: React.ComponentPropsWithRef<'select'>) {
  return (
    <span className="ui-select__value">
      <BaseField.Control
        id={props.id}
        render={
          <select
            {...props}
            ref={ref}
            className={join(
              'ui-field__control',
              'ui-select__control',
              className,
            )}
          />
        }
      />
      <span className="ui-select__chevron" aria-hidden="true">
        {CHEVRON}
      </span>
    </span>
  );
}

export const Select = Object.assign(DefaultSelect, {
  ...fieldSlots('select'),
  Field: SelectField,
});
