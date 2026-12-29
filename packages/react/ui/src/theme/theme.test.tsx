import { Activity } from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Portal } from '../components/utilities/portal/index.js';
import { Toast, toast, useToast } from '../components/overlays/toast/index.js';
import { ThemeProvider, useTheme } from './index.js';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function Controls() {
  const { setTheme, setColorScheme } = useTheme();
  const notify = useToast();
  return (
    <button
      onClick={() => {
        setTheme('pink');
        setColorScheme('dark');
        notify('saved');
      }}
    >
      save
    </button>
  );
}

it('keeps portal content, focus and notifications in the nearest theme', () => {
  vi.useFakeTimers();
  render(
    <ThemeProvider>
      <ThemeProvider data-testid="scope">
        <Controls />
        <Portal>
          <p>dialog</p>
        </Portal>
      </ThemeProvider>
    </ThemeProvider>,
  );
  const scope = screen.getByTestId('scope');
  expect(scope).toHaveAttribute('data-theme', 'lavender');
  const button = screen.getByRole('button');
  button.focus();
  fireEvent.click(button);
  expect(scope).toHaveAttribute('data-theme', 'pink');
  expect(scope).toHaveAttribute('data-color-scheme', 'dark');
  expect(scope).toContainElement(screen.getByText('dialog'));
  expect(scope).toContainElement(screen.getByText('saved'));
  expect(button).toHaveFocus();
  act(() => vi.advanceTimersByTime(3000));
  expect(screen.queryByText('saved')).toBeNull();
});

it('requests controlled changes without overriding the owner', () => {
  const theme = vi.fn(),
    scheme = vi.fn();
  render(
    <ThemeProvider
      data-testid="scope"
      theme="ricetta"
      colorScheme="light"
      onThemeChange={theme}
      onColorSchemeChange={scheme}
    >
      <Controls />
    </ThemeProvider>,
  );
  fireEvent.click(screen.getByRole('button'));
  expect(theme).toHaveBeenCalledWith('pink');
  expect(scheme).toHaveBeenCalledWith('dark');
  expect(screen.getByTestId('scope')).toHaveAttribute('data-theme', 'ricetta');
  expect(screen.getByTestId('scope')).toHaveAttribute(
    'data-color-scheme',
    'light',
  );
});

it('inherits a custom theme and scheme until a nested provider overrides them', () => {
  render(
    <ThemeProvider defaultTheme="pink" defaultColorScheme="dark">
      <ThemeProvider data-testid="inherited">
        <ThemeProvider
          data-testid="custom"
          defaultTheme="lavender"
          defaultColorScheme="light"
        />
      </ThemeProvider>
    </ThemeProvider>,
  );
  expect(screen.getByTestId('inherited')).toHaveAttribute('data-theme', 'pink');
  expect(screen.getByTestId('inherited')).toHaveAttribute(
    'data-color-scheme',
    'dark',
  );
  expect(screen.getByTestId('custom')).toHaveAttribute(
    'data-theme',
    'lavender',
  );
  expect(screen.getByTestId('custom')).toHaveAttribute(
    'data-color-scheme',
    'light',
  );
});

it('mounts unscoped portals after hydration and unmounts only their own children', () => {
  const container = document.body.appendChild(document.createElement('div'));
  const tree = <Portal>first</Portal>;
  container.innerHTML = renderToString(tree);
  expect(container).toBeEmptyDOMElement();
  const onRecoverableError = vi.fn();
  const first = render(tree, { container, hydrate: true, onRecoverableError });
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(screen.getByText('first')).toBeInTheDocument();
  render(<Portal>second</Portal>);
  first.unmount();
  expect(document.querySelector('#layer-portal')).toHaveTextContent('second');
  expect(screen.queryByText('first')).toBeNull();
});

it('retains only the last three global messages and removes the queue when idle', () => {
  vi.useFakeTimers();
  act(() => ['one', 'two', 'three', 'four'].forEach(toast));
  expect(screen.getByRole('status')).toHaveTextContent(/^fourthreetwo$/);
  act(() => vi.advanceTimersByTime(3000));
  expect(screen.getByRole('status')).toHaveTextContent(/^fourthree$/);
  act(() => vi.advanceTimersByTime(6000));
  expect(screen.queryByRole('status')).toBeNull();
});

it('supports both a single toast and a composed live region', () => {
  const view = render(<Toast>saved</Toast>);
  expect(screen.getByRole('status')).toHaveTextContent('saved');
  view.rerender(
    <Toast.Root>
      <Toast.Item>ready</Toast.Item>
    </Toast.Root>,
  );
  expect(screen.getByRole('status')).toHaveTextContent('ready');
});

it('dismisses a notification after a suspended provider becomes visible again', () => {
  vi.useFakeTimers();
  const tree = (mode: 'visible' | 'hidden') => (
    <Activity mode={mode}>
      <ThemeProvider>
        <Controls />
      </ThemeProvider>
    </Activity>
  );
  const view = render(tree('visible'));
  fireEvent.click(screen.getByRole('button'));
  expect(screen.getByText('saved')).toBeVisible();
  view.rerender(tree('hidden'));
  view.rerender(tree('visible'));
  act(() => vi.advanceTimersByTime(3000));
  expect(screen.queryByText('saved')).toBeNull();
});
