import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { readScope } from './validation.mjs';

export function deploymentRequired(scope, jobs) {
  if (scope.storybook) return true;

  // A superseded build can finish successfully without publishing.
  return !jobs.some(
    (job) =>
      job.conclusion === 'success' &&
      job.steps?.some(
        (step) =>
          step.conclusion === 'success' &&
          (step.name === 'Publish Storybook' ||
            step.name === 'Skip unchanged Storybook'),
      ),
  );
}

function previousDeploymentJobs() {
  const { GITHUB_REPOSITORY, TURBO_SCM_BASE } = process.env;
  const actions = 'repos/' + GITHUB_REPOSITORY + '/actions/';

  const read = (path) =>
    JSON.parse(
      execFileSync('gh', ['api', actions + path], { encoding: 'utf8' }),
    );

  try {
    const { workflow_runs } = read(
      'workflows/deployment.yml/runs?branch=main&event=push&per_page=1&head_sha=' +
        TURBO_SCM_BASE,
    );

    const previous = workflow_runs[0];

    if (previous?.conclusion !== 'success') return [];

    return read('runs/' + previous.id + '/jobs').jobs;
  } catch (error) {
    console.warn(
      'Cannot confirm previous deployment. Retrying.',
      error.message,
    );

    return [];
  }
}

if (import.meta.main) {
  const scope = readScope();
  const jobs = scope.storybook ? [] : previousDeploymentJobs();
  const deploy = deploymentRequired(scope, jobs);

  appendFileSync(process.env.GITHUB_OUTPUT, 'deploy=' + deploy + '\n');
}
