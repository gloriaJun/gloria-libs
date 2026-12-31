# GitHub Actions

[Validation](validation.yml) runs on pull requests targeting `main` and on pushes to `main`. In the `main` ruleset, require the `Validation` check and keep `Chromatic` optional. Chromatic publishes PR previews and the latest Storybook on `main`.

## Check a run

Open the run summary in GitHub Actions to see the validation scope and whether the run builds Storybook. After publication, the summary links to the preview and the Chromatic build. A new commit on the same PR cancels the previous run.

When changing the [selection rules](../scripts/validation.mjs), run their tests from the repository root.

```sh
node --test .github/scripts/validation.test.mjs
```

## Checks by file type

Changes across multiple rows trigger the combined checks. For example, editing `ui-core` source and the `utility` README selects `ui-core` and its dependents, `react-ui` and Storybook. The README edit adds no checks for `utility`.

| Changed files                                                 | Checks                                                                                                                          | Build Storybook |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Markdown (`.md`), including READMEs and PR templates          | Skip dependency installation and package checks                                                                                 | No              |
| Other files in `.github/workflows/` or `.github/scripts/`     | Test and lint the workflow scripts                                                                                              | No              |
| MDX in `apps/storybook/src/` or a package's `docs/` or `src/` | Build Storybook only                                                                                                            | Yes             |
| `*.stories.ts` or `*.stories.tsx`                             | Lint and type-check the package. Run package tests if a matching `*.stories.{test,spec}.{ts,tsx}` exists in the same directory. | Yes             |
| JS or TS tests matching `*.test.*` or `*.spec.*`              | Lint, type-check and test the package                                                                                           | No              |
| Package source, styles or configuration                       | Lint, type-check, test and build the package and its dependents                                                                 | Yes             |
| Shared configuration, lockfile or unrecognized files          | Run all checks                                                                                                                  | Yes             |

Turbo runs the tasks each package defines. It runs independent tasks in parallel and builds prerequisites according to the [task graph](../../turbo.json).

PRs compare the target branch with the merge result. Pushes to `main` compare the branch tips before and after the push. If either comparison is unavailable, the workflow runs all checks, including workflow script checks and shared configuration lint. A push also runs all checks if the previous tip of `main` lacks a successful `Validation` job.

## Publish Storybook

Chromatic reuses the validated Storybook build. PRs from this repository get a preview. Fork PRs run the same build checks but skip the upload. On `main`, the workflow checks that the commit is still current before publishing.

Before the first upload, set the GitHub Actions repository secret `CHROMATIC_PROJECT_TOKEN`. Keep [UI Tests and UI Review disabled](https://www.chromatic.com/docs/faq/disable-ui-tests-and-or-review/) in Chromatic to publish without taking snapshots.

If validation passes on `main` but publication fails or a newer commit supersedes the build, the next push rebuilds and publishes Storybook even if only Markdown changed.
