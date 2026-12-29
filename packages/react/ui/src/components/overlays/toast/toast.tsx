import type { ComponentPropsWithoutRef } from 'react';
import '@glibs/styles/components/toast.css';

function Region({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`gl-toast-region ${className}`}
      {...props}
    />
  );
}

function Item({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div className={`gl-toast ${className}`} {...props} />;
}

function DefaultToast(props: ComponentPropsWithoutRef<'div'>) {
  return (
    <Region>
      <Item {...props} />
    </Region>
  );
}

export const Toast = Object.assign(DefaultToast, { Root: Region, Item });
