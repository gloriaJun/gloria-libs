import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = process.cwd();

const manifest = JSON.parse(
  readFileSync(resolve(root, 'package.json'), 'utf8'),
);

const tsEntry = resolve(root, 'src/index.ts');

const entry = existsSync(tsEntry) ? tsEntry : resolve(root, 'src/index.tsx');

const dependencies = Object.keys({
  ...manifest.dependencies,
  ...manifest.peerDependencies,
});

export default defineConfig({
  build: {
    lib: {
      entry,
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'style',
    },
    rolldownOptions: {
      external: (id) =>
        dependencies.some(
          (dependency) => id === dependency || id.startsWith(`${dependency}/`),
        ),
    },
  },
});
