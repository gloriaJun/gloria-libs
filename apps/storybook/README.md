# Storybook

Run `pnpm storybook` from the repository root to open the library guides and examples. Run `pnpm exec turbo run build --filter=@glibs/storybook` to build the static site to `apps/storybook/storybook-static`.

Package overviews live in `docs/overview.mdx` inside each library. Keep component stories and their MDX guides next to the implementations. Use the package category as the first segment of the story title and attach component guides to their CSF module.
