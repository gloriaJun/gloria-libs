'use client';

import { useCallback, useRef, type Ref } from 'react';

export function useInputRef(ref?: Ref<HTMLInputElement>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const setInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      const cleanup = typeof ref === 'function' ? ref(node) : undefined;
      if (ref && typeof ref !== 'function') ref.current = node;
      return () => {
        inputRef.current = null;
        if (cleanup) cleanup();
        else if (typeof ref === 'function') ref(null);
        else if (ref) ref.current = null;
      };
    },
    [ref],
  );
  return { inputRef, setInputRef };
}
