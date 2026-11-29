export interface CucumberResult {
  status?: string;
  error_message?: string;
}

export interface CucumberStep {
  name?: string;
  keyword?: string;
  hidden?: boolean;
  result?: CucumberResult;
}

export interface CucumberElement {
  type?: string;
  name?: string;
  steps?: CucumberStep[];
}

export interface CucumberFeature {
  name?: string;
  elements?: CucumberElement[];
}

export interface CucumberVerificationIssue {
  scenarioName: string;
  status: string;
  kind: 'step' | 'hook';
  name: string;
  detail?: string;
}

export interface CucumberVerificationResult {
  scenarioCount: number;
  issues: CucumberVerificationIssue[];
}

const unsuccessfulStatuses = new Set([
  'failed',
  'undefined',
  'pending',
  'ambiguous',
  'skipped',
]);

export function verifyCucumberReport(
  report: CucumberFeature[],
  minimumScenarioCount = 1,
): CucumberVerificationResult {
  if (!Number.isSafeInteger(minimumScenarioCount) || minimumScenarioCount < 1) {
    throw new Error('Minimum scenario count must be a positive integer.');
  }

  const scenarios = report.flatMap((feature) => feature.elements ?? [])
    .filter((element) => element.type === 'scenario');
  const issues: CucumberVerificationIssue[] = [];

  for (const scenario of scenarios) {
    for (const step of scenario.steps ?? []) {
      const status = step.result?.status?.toLowerCase();
      if (!status || !unsuccessfulStatuses.has(status)) {
        continue;
      }

      const keyword = step.keyword?.trim() ?? '';
      const isHook = keyword === 'Before' || keyword === 'After';
      issues.push({
        scenarioName: scenario.name ?? '<unnamed scenario>',
        status,
        kind: isHook ? 'hook' : 'step',
        name: isHook ? keyword : (step.name ?? '<unnamed step>'),
        detail: step.result?.error_message,
      });
    }
  }

  if (scenarios.length < minimumScenarioCount) {
    issues.push({
      scenarioName: '<report>',
      status: 'insufficient-scenario-count',
      kind: 'step',
      name: `Executed ${scenarios.length}; minimum required ${minimumScenarioCount}`,
    });
  }

  return { scenarioCount: scenarios.length, issues };
}
