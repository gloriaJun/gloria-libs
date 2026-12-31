import assert from 'node:assert/strict';
import test from 'node:test';
import { deploymentRequired } from './deployment.mjs';
import { selectValidation } from './validation.mjs';

const published = {
  name: 'Deploy Storybook',
  conclusion: 'success',
  steps: [{ name: 'Publish Storybook', conclusion: 'success' }],
};

const unchanged = {
  name: 'Build Storybook',
  conclusion: 'success',
  steps: [{ name: 'Skip unchanged Storybook', conclusion: 'success' }],
};

test('main publishes changed stories and falls back to a build when comparison fails', () => {
  for (const files of [
    ['apps/storybook/src/theme.mdx'],
    ['packages/logger/src/logger.ts'],
    null,
  ]) {
    assert.equal(
      deploymentRequired(selectValidation(files), [published]),
      true,
    );
  }
});

test('main skips unrelated changes after a publication or an intentional skip', () => {
  const scope = selectValidation([
    'README.md',
    '.github/workflows/deployment.yml',
    'packages/logger/src/logger.spec.ts',
  ]);

  for (const jobs of [
    [published],
    [unchanged, { name: 'Deploy Storybook', conclusion: 'skipped' }],
  ]) {
    assert.equal(deploymentRequired(scope, jobs), false);
  }
});

test('main retries a missing, failed, or superseded deployment even on a docs push', () => {
  const scope = selectValidation(['README.md']);

  for (const jobs of [
    [],
    [
      { name: 'Build Storybook', conclusion: 'failure' },
      { name: 'Deploy Storybook', conclusion: 'skipped' },
    ],
    [{ name: 'Deploy Storybook', conclusion: 'failure' }],
    [
      {
        ...published,
        steps: [{ name: 'Publish Storybook', conclusion: 'skipped' }],
      },
    ],
  ]) {
    assert.equal(deploymentRequired(scope, jobs), true);
  }
});
