// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';

import { usePrevious } from './usePrevious';

describe('usePrevious', () => {
  it('should be exported', () => {
    expect(usePrevious).toBeDefined();
  });

  it('should be return the first value', () => {
    const value = { foo: 'bar' };
    const { result } = renderHook(() => usePrevious(value));

    expect(result.current).toBe(value);
  });

  it('should be return the changing value', () => {
    const value = { foo: 'bar' };
    const newValue = { foo: 'baz' };

    const { result, rerender } = renderHook(usePrevious, {
      initialProps: value,
    });

    rerender(newValue);
    expect(result.current).toBe(value);
    rerender({ foo: 'qux' });
    expect(result.current).toBe(newValue);
  });
});
