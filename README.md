# gloria-libs

A workspace for the Utility, Logger, React Hooks, and React UI libraries.

## Development

Use the Node version in `.node-version`. Install Corepack and enable its pnpm shim. Corepack reads the pnpm version from `package.json`.

```sh
npm install --global corepack@0.37.0
corepack enable pnpm
pnpm install --frozen-lockfile
```

Run the library checks and build from the repository root.

```sh
pnpm lint
pnpm type-check
pnpm test
pnpm build
```

See [GitHub Actions](.github/workflows/README.md) for checks by file type and Storybook previews.

## Library guides

Run `pnpm storybook` to open the Utility, Logger, React Hooks, and React UI guides locally. The published guides are available in [Storybook](https://gloriaJun.github.io/gloria-libs/).
