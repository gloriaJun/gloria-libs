import assert from 'node:assert/strict';
import test from 'node:test';
import { previousResults, selectValidation } from './validation.mjs';

const docs = {
  full: false,
  workflow: false,
  affected: [],
  tasks: [],
  storybook: false,
};

test('Markdown and templates need no package checks', () => {
  assert.deepEqual(
    selectValidation([
      'README.md',
      '.github/PULL_REQUEST_TEMPLATE.md',
      'packages/utility/README.md',
    ]),
    docs,
  );
});

test('workflow changes run the workflow checks only', () => {
  assert.deepEqual(selectValidation(['.github/workflows/validation.yml']), {
    ...docs,
    workflow: true,
  });
});

test('app and library MDX only build Storybook', () => {
  for (const file of [
    'apps/storybook/src/theme.mdx',
    'packages/logger/docs/overview.mdx',
    'packages/react/ui/src/button.mdx',
  ]) {
    assert.deepEqual(selectValidation([file]), { ...docs, storybook: true });
  }
});

test('a unit test edit checks its package without publishing Storybook', () => {
  assert.deepEqual(selectValidation(['packages/logger/src/logger.spec.ts']), {
    ...docs,
    tasks: [
      '@glibs/logger#lint',
      '@glibs/logger#type-check',
      '@glibs/logger#test',
    ],
  });
});

test('story changes check types and lint, and run adjacent story tests', () => {
  const story =
    'packages/react/ui/src/components/overlays/chatbot-popup/chatbot-popup.stories.tsx';

  assert.deepEqual(selectValidation([story]), {
    ...docs,
    storybook: true,
    tasks: [
      '@glibs/react-ui#lint',
      '@glibs/react-ui#type-check',
      '@glibs/react-ui#test',
    ],
  });
  assert.deepEqual(
    selectValidation(['apps/storybook/src/foundations.stories.tsx']),
    {
      ...docs,
      storybook: true,
      tasks: ['@glibs/storybook#lint', '@glibs/storybook#type-check'],
    },
  );
});

test('mixed changes limit dependency expansion to packages with source changes', () => {
  assert.deepEqual(
    selectValidation([
      'packages/ui/core/src/index.ts',
      'packages/utility/README.md',
      'packages/logger/src/logger.spec.ts',
    ]),
    {
      ...docs,
      affected: ['@glibs/ui-core'],
      storybook: true,
      tasks: [
        '@glibs/logger#lint',
        '@glibs/logger#type-check',
        '@glibs/logger#test',
      ],
    },
  );
});

test('shared or unknown inputs and missing history require every check', () => {
  for (const files of [
    ['pnpm-lock.yaml'],
    ['packages/react/tsconfig.react.base.json'],
    ['unknown'],
    null,
  ]) {
    assert.deepEqual(selectValidation(files), {
      ...docs,
      full: true,
      workflow: true,
      storybook: true,
    });
  }
});

test('a failed validation or missing results force a full run', () => {
  for (const jobs of [[], [{ name: 'Validation', conclusion: 'failure' }]]) {
    assert.deepEqual(previousResults(jobs), { full: true, retry: true });
  }
});

test('failed or superseded publication is retried even on a docs push', () => {
  const validation = { name: 'Validation', conclusion: 'success' };

  for (const publish of [
    { conclusion: 'failure' },
    {
      conclusion: 'success',
      steps: [{ name: 'Publish Storybook', conclusion: 'skipped' }],
    },
  ]) {
    const history = previousResults([
      validation,
      { name: 'Chromatic', ...publish },
    ]);

    assert.deepEqual(selectValidation(['README.md'], history), {
      ...docs,
      storybook: true,
    });
  }

  for (const publish of [
    { conclusion: 'skipped' },
    {
      conclusion: 'success',
      steps: [{ name: 'Publish Storybook', conclusion: 'success' }],
    },
  ]) {
    assert.deepEqual(
      previousResults([validation, { name: 'Chromatic', ...publish }]),
      { full: false, retry: false },
    );
  }
});
