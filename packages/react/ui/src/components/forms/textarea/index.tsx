'use client';

import '@glibs/styles/components/textarea.css';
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

export type TextareaVariant = FieldVariant;
export type TextareaSize = FieldSize;
export type TextareaStatus = FieldStatus;

export interface TextareaProps
  extends
    FieldOwnProps,
    Omit<ComponentPropsWithoutRef<'textarea'>, 'size' | 'label'> {
  /**
   * `maxLength`와 함께 줄 때만 글자수를 센다. Input과 같은 이유로 제어 컴포넌트를 전제한다.
   */
  showCount?: boolean;
}

const DefaultTextarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      label,
      labelHidden,
      variant = 'outlined',
      size = 'md',
      status = 'default',
      helperText,
      showCount = false,
      leading,
      trailing,
      focusVisible,
      fieldClassName,
      fieldRef,
      className,
      id: idProp,
      rows = 4,
      maxLength,
      value,
      defaultValue,
      disabled,
      required,
      ...textareaProps
    },
    ref,
  ) {
    const autoId = useId();
    const id = idProp ?? autoId;
    const helpId = `${id}-help`;

    const text = String(value ?? defaultValue ?? '');
    const count =
      showCount && maxLength != null ? `${text.length}/${maxLength}` : null;

    return (
      <FieldShell
        id={id}
        helpId={helpId}
        control="textarea"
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
        footEnd={
          count ? <span className="ui-field__count">{count}</span> : null
        }
      >
        <TextareaField
          {...textareaProps}
          ref={ref}
          id={id}
          className={className}
          rows={rows}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          required={required}
          maxLength={maxLength}
          aria-invalid={status === 'error' || textareaProps['aria-invalid']}
          aria-describedby={
            [textareaProps['aria-describedby'], helperText && helpId]
              .filter(Boolean)
              .join(' ') || undefined
          }
        />
      </FieldShell>
    );
  },
);

function TextareaField({
  className,
  ref,
  ...props
}: React.ComponentPropsWithRef<'textarea'>) {
  return (
    <BaseField.Control
      id={props.id}
      render={
        <textarea
          {...props}
          ref={ref}
          className={join(
            'ui-field__control',
            'ui-textarea__control',
            className,
          )}
        />
      }
    />
  );
}

export const Textarea = Object.assign(DefaultTextarea, {
  ...fieldSlots('textarea'),
  Field: TextareaField,
});
