# GitHub Actions

## Validation

[validation.yml](validation.yml) selects checks based on the files that changed.

### Workflow overview

```mermaid
flowchart TD
    PR[PR targeting main] --> V[Validation · Run selected checks]
    M[Push to main] --> V
    V -->|Checks failed or Storybook build skipped| S[Skip publication]
    V -->|Checks passed and Storybook built| C{Publish Storybook?}
    C -->|Same-repository PR| P[Chromatic · PR preview]
    C -->|Commit matches main HEAD before upload| D[Chromatic · Publish main]
    C -->|Fork PR or superseded commit| S
```

### Validation matrix

| Changed files                                                         | Scope                              | Lint | Type check |           Test            | Package build | Storybook build |
| --------------------------------------------------------------------- | ---------------------------------- | :--: | :--------: | :-----------------------: | :-----------: | :-------------: |
| `*.md`                                                                | None                               |  —   |     —      |             —             |       —       |        —        |
| Files other than `*.md` in `.github/workflows/` or `.github/scripts/` | Workflow scripts                   |  ✓   |     —      |             ✓             |       —       |        —        |
| `*.mdx` loaded by Storybook                                           | Storybook                          |  —   |     —      |             —             |       —       |        ✓        |
| `*.stories.ts`, `*.stories.tsx`                                       | Changed package                    |  ✓   |     ✓      | If a matching test exists |       —       |        ✓        |
| JS or TS tests in `apps/` or `packages/` (`*.test.*`, `*.spec.*`)     | Changed package                    |  ✓   |     ✓      |             ✓             |       —       |        —        |
| Package source, styles or configuration                               | Changed package and its dependents |  ✓   |     ✓      |             ✓             |       ✓       |        ✓        |
| Shared configuration, lockfile or unrecognized files                  | Entire workspace                   |  ✓   |     ✓      |             ✓             |       ✓       |        ✓        |

### Execution strategy

- **Mixed changes** trigger the combined [checks for each file type](../scripts/validation.mjs).
- **Parallel execution** follows the [Turbo task graph](../../turbo.json). Turbo runs independent tasks concurrently and builds prerequisites before dependent tasks.
- **Full validation** also runs when the workflow cannot compare commits or cannot confirm that `Validation` passed on the previous tip of `main` before a push.
- **Publication retries** apply only to `main`. If publication fails or a newer commit supersedes the build, the next push to `main` retries publication.
