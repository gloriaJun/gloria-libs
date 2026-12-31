import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';

const checks = ['lint', 'type-check', 'test', 'build'];

export function previousResults(jobs) {
  const validation = jobs.find((job) => job.name === 'Validation');
  const chromatic = jobs.find((job) => job.name === 'Chromatic');

  const published = chromatic?.steps?.some(
    (step) =>
      step.name === 'Publish Storybook' && step.conclusion === 'success',
  );

  return {
    full: validation?.conclusion !== 'success',
    retry: chromatic?.conclusion !== 'skipped' && !published,
  };
}

export function selectValidation(files, { full = false, retry = false } = {}) {
  const all = {
    full: true,
    workflow: true,
    affected: [],
    tasks: [],
    storybook: true,
  };

  if (full || !files) return all;

  let workflow = false;
  let storybook = retry;
  const affected = new Set();
  const tasks = new Set();

  for (const file of files) {
    if (file.endsWith('.md')) continue;

    if (/^\.github\/(workflows|scripts)\//.test(file)) {
      workflow = true;
      continue;
    }

    if (
      /^(apps\/storybook\/src\/|packages\/.+\/(docs|src)\/).*\.mdx$/s.test(file)
    ) {
      storybook = true;
      continue;
    }

    if (!/^(apps|packages)\//.test(file)) return all;
    let dir = dirname(file);

    while (dir !== '.' && !existsSync(dir + '/package.json'))
      dir = dirname(dir);

    if (dir === '.') return all;
    const { name } = JSON.parse(readFileSync(dir + '/package.json', 'utf8'));

    const story = /\.stories\.tsx?$/.test(file);

    if (story || /\.(test|spec)\.[cm]?[jt]sx?$/.test(file)) {
      tasks.add(name + '#lint');
      tasks.add(name + '#type-check');
      const stem = file.slice(0, file.lastIndexOf('.'));

      if (
        !story ||
        ['test.ts', 'test.tsx', 'spec.ts', 'spec.tsx'].some((suffix) =>
          existsSync(stem + '.' + suffix),
        )
      ) {
        tasks.add(name + '#test');
      }

      if (story) storybook = true;
    } else {
      affected.add(name);
      storybook = true;
    }
  }

  return {
    full: false,
    workflow,
    affected: [...affected],
    tasks: [...tasks],
    storybook,
  };
}

function readScope() {
  const {
    TURBO_SCM_BASE: base,
    GITHUB_SHA: head,
    GITHUB_REPOSITORY,
    GITHUB_EVENT_NAME,
  } = process.env;

  const read = (command, ...args) =>
    execFileSync(command, args, { encoding: 'utf8' });

  try {
    read('git', 'merge-base', '--is-ancestor', base, head);

    const files = read(
      'git',
      'diff',
      '--name-only',
      '--no-renames',
      '-z',
      base,
      head,
    )
      .split('\0')
      .filter(Boolean);

    if (GITHUB_EVENT_NAME !== 'push') return selectValidation(files);

    const actions = 'repos/' + GITHUB_REPOSITORY + '/actions';

    const run = read(
      'gh',
      'api',
      actions +
        '/workflows/validation.yml/runs?branch=main&event=push&per_page=1&head_sha=' +
        base,
      '--jq',
      '.workflow_runs[0].id',
    ).trim();

    if (!run) return selectValidation(null);

    const { jobs } = JSON.parse(
      read('gh', 'api', actions + '/runs/' + run + '/jobs'),
    );

    return selectValidation(files, previousResults(jobs));
  } catch (error) {
    console.warn(
      'Cannot establish a safe comparison. Running all checks.',
      error.message,
    );

    return selectValidation(null);
  }
}

function runValidation(scope) {
  const tasks = new Set(scope.tasks);

  if (scope.full) {
    for (const check of checks) tasks.add(check);
  } else {
    if (scope.affected.length) {
      const filters = scope.affected.map((name) => '--filter=...' + name);

      const { packages } = JSON.parse(
        execFileSync(
          'pnpm',
          ['exec', 'turbo', 'ls', '--output=json', ...filters],
          { encoding: 'utf8' },
        ),
      );

      if (!packages.count) throw new Error('No matching workspace packages');

      for (const { name } of packages.items) {
        for (const check of checks) tasks.add(name + '#' + check);
      }
    }

    if (scope.storybook) tasks.add('@glibs/storybook#build');
  }

  if (!tasks.size) return;
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    '\nRequested Turbo tasks\n\n' +
      [...tasks].map((task) => '- `' + task + '`\n').join(''),
  );
  execFileSync('pnpm', ['exec', 'turbo', 'run', ...tasks], {
    stdio: 'inherit',
  });
}

if (import.meta.main) {
  if (process.env.VALIDATION_SCOPE) {
    runValidation(JSON.parse(process.env.VALIDATION_SCOPE));
  } else {
    const scope = readScope();
    const install = scope.workflow || scope.storybook || scope.tasks.length > 0;
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      'scope=' + JSON.stringify(scope) + '\ninstall=' + install + '\n',
    );
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      '### Validation\n\n' +
        (scope.full
          ? 'Full workspace'
          : install
            ? 'Changed files and affected packages'
            : 'No code changes') +
        '\n\nStorybook build: ' +
        (scope.storybook ? 'yes' : 'no') +
        '\n',
    );
  }
}
