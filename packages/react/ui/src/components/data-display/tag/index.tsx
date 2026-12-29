'use client';

import '@glibs/styles/components/tag.css';
import type { ComponentPropsWithoutRef } from 'react';
import { Toggle } from '@base-ui/react/toggle';
import { Button } from '../../actions/button/index.js';

export interface TagProps extends ComponentPropsWithoutRef<'span'> {
  onRemove?: () => void;
  removeLabel?: string;
}
export interface TagToggleProps extends Omit<
  Toggle.Props,
  'pressed' | 'defaultPressed' | 'onPressedChange' | 'className'
> {
  selected: boolean;
  onSelectedChange: NonNullable<Toggle.Props['onPressedChange']>;
  className?: string;
}

function TagRoot({ className, ...props }: React.ComponentPropsWithRef<'span'>) {
  return (
    <span
      {...props}
      className={['ui-tag', className].filter(Boolean).join(' ')}
    />
  );
}

function TagLabel({
  className,
  ...props
}: React.ComponentPropsWithRef<'span'>) {
  return (
    <span
      {...props}
      className={['ui-tag__label', className].filter(Boolean).join(' ')}
    />
  );
}

function TagRemove({
  className,
  children,
  ...props
}: React.ComponentPropsWithRef<typeof Button>) {
  return (
    <Button
      variant="ghost"
      size="sm"
      iconOnly
      aria-label="태그 제거"
      {...props}
      className={['ui-tag__remove', className].filter(Boolean).join(' ')}
    >
      {children ?? (
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="m3 3 6 6M9 3 3 9" />
        </svg>
      )}
    </Button>
  );
}

function DefaultTag({
  children,
  onRemove,
  removeLabel = '태그 제거',
  ...props
}: TagProps) {
  return (
    <TagRoot {...props}>
      <TagLabel>{children}</TagLabel>
      {onRemove && <TagRemove aria-label={removeLabel} onClick={onRemove} />}
    </TagRoot>
  );
}

function ToggleRoot({
  selected,
  onSelectedChange,
  className,
  children,
  ...props
}: TagToggleProps) {
  return (
    <Toggle
      {...props}
      type="button"
      pressed={selected}
      onPressedChange={onSelectedChange}
      className={['ui-tag', 'ui-tag--toggle', className]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </Toggle>
  );
}

function DefaultTagToggle({ children, ...props }: TagToggleProps) {
  return (
    <ToggleRoot {...props}>
      <TagLabel>{children}</TagLabel>
    </ToggleRoot>
  );
}

export const Tag = Object.assign(DefaultTag, {
  Root: TagRoot,
  Label: TagLabel,
  Remove: TagRemove,
});
export const TagToggle = Object.assign(DefaultTagToggle, {
  Root: ToggleRoot,
  Label: TagLabel,
});
