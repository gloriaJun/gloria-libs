import type { Meta, StoryObj } from '@storybook/react';
import { Button, Portal, useToast } from '@glibs/react-ui';
import { ThemeProvider, useTheme } from '@glibs/react-ui/theme';

const meta = { title: 'React UI/ThemeProvider' } satisfies Meta;
export default meta;

function ThemeControls() {
  const { theme, colorScheme, setTheme, setColorScheme } = useTheme();
  const notify = useToast();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      <Button onClick={() => setTheme(theme === 'pink' ? 'lavender' : 'pink')}>
        {theme === 'pink' ? 'Lavender' : 'Pink'} 테마로 전환
      </Button>
      <Button
        color="default"
        onClick={() =>
          setColorScheme(colorScheme === 'dark' ? 'light' : 'dark')
        }
      >
        {colorScheme === 'dark' ? 'Light' : 'Dark'} 모드로 전환
      </Button>
      <Button variant="outline" onClick={() => notify('설정을 저장했습니다.')}>
        Toast 표시
      </Button>
      <Portal>
        <p style={{ color: 'var(--gl-accent-soft-foreground)' }}>
          Portal의 테마는 {theme}, 색상 모드는 {colorScheme}입니다.
        </p>
      </Portal>
    </div>
  );
}

export const ScopedTheme: StoryObj<typeof meta> = {
  render: () => (
    <>
      <p>
        툴바에서 바꾼 테마는 이 영역에 적용됩니다. 아래 영역에서는 테마와 모드를
        따로 선택할 수 있습니다.
      </p>
      <ThemeProvider
        defaultTheme="pink"
        defaultColorScheme="dark"
        style={{
          background: 'var(--gl-background)',
          color: 'var(--gl-foreground)',
          padding: 20,
        }}
      >
        <ThemeControls />
      </ThemeProvider>
    </>
  ),
};
