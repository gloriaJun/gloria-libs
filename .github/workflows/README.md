# GitHub Actions

## Validation

[validation.yml](validation.yml) selects checks based on the files changed in a pull request targeting `main`.

### Workflow overview

```mermaid
flowchart TD
    PR[PR targeting main] --> V[Validation · Run selected checks]
    V -->|Checks passed and Storybook built| C{PR from this repository?}
    V -->|Checks failed or Storybook build skipped| S[Skip preview]
    C -->|Yes| P[Chromatic · PR preview]
    C -->|No| S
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
- **Full validation** also runs when the workflow cannot compare commits.

## Deployment

On pushes to `main`, [deployment.yml](deployment.yml) builds only Storybook when the changes require a Storybook build in the matrix above. It skips the package checks already run on the PR.

```mermaid
flowchart TD
    M[Push to main] --> C{Storybook changed or publication pending?}
    C -->|Yes| B[Build Storybook]
    C -->|No| S[Skip publication]
    B --> H{Commit still at the tip of main?}
    H -->|Yes| D[Chromatic · Publish main]
    H -->|No| S
```

The workflow also builds Storybook on the first deployment or when it cannot compare commits. If publication fails or a newer commit supersedes the build, the next push to `main` retries publication.
