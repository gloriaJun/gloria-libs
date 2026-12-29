'use client';

import '@glibs/styles/components/search-bar.css';
import { createContext, useContext, useRef } from 'react';
import { Input } from '../input/index.js';
import { Button } from '../../actions/button/index.js';

export interface SearchBarProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  onSearch: (query: string) => void;
  showClear?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

type SearchState = Omit<SearchBarProps, 'className' | 'onSearch'> & {
  composing: React.RefObject<boolean>;
};
const SearchContext = createContext<SearchState | null>(null);

function useSearch() {
  const search = useContext(SearchContext);
  if (!search) throw new Error('SearchBar slots require SearchBar.Root');
  return search;
}

function SearchRoot({
  children,
  onSearch,
  className,
  ...props
}: SearchBarProps & { children: React.ReactNode }) {
  const { label, value, disabled } = props;
  const composing = useRef(false);
  return (
    <form
      role="search"
      aria-label={label}
      className={['ui-search-bar', className].filter(Boolean).join(' ')}
      onSubmit={(event) => {
        event.preventDefault();
        if (!disabled && !composing.current && value.trim())
          onSearch(value.trim());
      }}
    >
      <SearchContext value={{ ...props, composing }}>{children}</SearchContext>
    </form>
  );
}

function SearchInput(
  props: Pick<
    React.ComponentProps<typeof Input>,
    'className' | 'style' | 'ref' | 'leading' | 'trailing' | 'placeholder'
  >,
) {
  const {
    composing,
    label,
    value,
    disabled,
    showClear,
    onValueChange,
    placeholder,
  } = useSearch();
  return (
    <Input
      type="search"
      label={label}
      labelHidden
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      showClear={showClear}
      onClear={() => onValueChange('')}
      onChange={(event) => onValueChange(event.target.value)}
      onCompositionStart={() => {
        composing.current = true;
      }}
      onCompositionEnd={() => {
        composing.current = false;
      }}
      onKeyDown={(event) => {
        if (
          event.key === 'Enter' &&
          (composing.current ||
            event.nativeEvent.isComposing ||
            event.keyCode === 229)
        )
          event.preventDefault();
      }}
      leading={
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 5 5" />
        </svg>
      }
      {...props}
    />
  );
}

function SearchSubmit({
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { disabled, value } = useSearch();
  return (
    <Button
      iconOnly={!children}
      aria-label={children ? undefined : '검색'}
      {...props}
      type="submit"
      disabled={props.disabled || disabled || !value.trim()}
    >
      {children ?? (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      )}
    </Button>
  );
}

function DefaultSearchBar(props: SearchBarProps) {
  return (
    <SearchRoot {...props}>
      <SearchInput />
      <SearchSubmit />
    </SearchRoot>
  );
}

export const SearchBar = Object.assign(DefaultSearchBar, {
  Root: SearchRoot,
  Input: SearchInput,
  Submit: SearchSubmit,
});
