import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';

const checks = ['lint', 'type-check', 'test', 'build'];

export function selectValidation(files) {
  const all = {
    full: true,
    workflow: true,
    affected: [],
    tasks: [],
    storybook: true,
  };

  if (!files) return all;

  let workflow = false;
  let storybook = false;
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

export function readScope() {
  const { TURBO_SCM_BASE: base, GITHUB_SHA: head } = process.env;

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

    return selectValidation(files);
  } catch (error) {
    console.warn(
      'Cannot compare commits. Assuming all files changed.',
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
