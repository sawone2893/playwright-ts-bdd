import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  type CucumberFeature,
  verifyCucumberReport,
} from '../src/support/cucumber-report-verifier';

const reportPath = path.resolve('reports/cucumber-report.json');

if (!fs.existsSync(reportPath)) {
  throw new Error(`Cucumber JSON report was not found: ${reportPath}`);
}

const report = JSON.parse(
  fs.readFileSync(reportPath, 'utf8'),
) as CucumberFeature[];

const minimumScenarioCount = 1;
const verification = verifyCucumberReport(report, minimumScenarioCount);

if (verification.issues.length > 0) {
  console.error('Cucumber report contains unsuccessful results:');
  for (const issue of verification.issues) {
    const label = issue.kind === 'hook' ? `failed ${issue.name} hook` : issue.status;
    console.error(`- ${issue.scenarioName}: ${label}${issue.detail ? `\n  ${issue.detail}` : ''}`);
  }
  process.exitCode = 1;
} else {
  console.log(`All ${verification.scenarioCount} Cucumber scenarios passed.`);
}
