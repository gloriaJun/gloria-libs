# @glibs/react-ui

React components for browser applications. React and React DOM must both satisfy `^19.2.4`.

```sh
pnpm add @glibs/react-ui@0.2.0 @glibs/styles@0.2.0
```

Component entries import their CSS. Use a bundler with CSS support. In Vitest, include
`@glibs/react-ui` in `test.server.deps.inline` if Node tries to load CSS directly.

```tsx
import { Button, ThemeProvider } from '@glibs/react-ui';

export function SaveButton() {
  return (
    <ThemeProvider theme="lavender" colorScheme="system">
      <Button color="accent">Save</Button>
    </ThemeProvider>
  );
}
```

Use `@glibs/react-ui/button` for an individual entry. Use `@glibs/styles/tokens.css`
for global tokens or `@glibs/styles` to load all styles. The existing
`@glibs/react-ui/style.css` entry loads Toast styles. For scoped notifications,
call the function returned by `useToast()` inside the provider. The standalone
`toast(message)` uses the document theme.

[Storybook](https://gloriaJun.github.io/gloria-libs/) covers component composition,
CSS variables and theme switching.
