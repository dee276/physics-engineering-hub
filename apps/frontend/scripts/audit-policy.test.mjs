import assert from 'node:assert/strict';
import test from 'node:test';

import { documentedModeratePackages, evaluateAudit } from './audit-policy.mjs';

function report(entries, error) {
  const vulnerabilities = Object.fromEntries(
    entries.map(([name, severity]) => [name, { severity }]),
  );
  const counts = Object.values(vulnerabilities).reduce(
    (result, finding) => ({ ...result, [finding.severity]: result[finding.severity] + 1 }),
    { info: 0, low: 0, moderate: 0, high: 0, critical: 0 },
  );
  return {
    ...(error ? { error: { summary: error } } : {}),
    metadata: { vulnerabilities: { ...counts, total: entries.length } },
    vulnerabilities,
  };
}

test('allows exactly the documented moderate development findings', () => {
  const result = evaluateAudit(
    report([...documentedModeratePackages].map((name) => [name, 'moderate'])),
    1,
  );
  assert.equal(result.ok, true);
});

test('rejects the existing high tar finding for owner review', () => {
  const result = evaluateAudit(report([['tar', 'high']]), 1);
  assert.equal(result.ok, false);
  assert.match(result.errors[0], /tar finding is build-time only/);
});

test('rejects a new low finding outside the exception list', () => {
  const result = evaluateAudit(report([['new-package', 'low']]), 1);
  assert.equal(result.ok, false);
  assert.match(result.errors[0], /Unapproved low finding/);
});

test('rejects a new moderate finding outside the exception list', () => {
  const result = evaluateAudit(report([['new-package', 'moderate']]), 1);
  assert.equal(result.ok, false);
  assert.match(result.errors[0], /Unapproved moderate finding/);
});

test('rejects audit execution failures even with no findings', () => {
  const result = evaluateAudit(report([], 'registry unavailable'), 1);
  assert.equal(result.ok, false);
  assert.match(result.errors[0], /npm audit returned an error/);
});

test('rejects unexpected audit exit codes', () => {
  const result = evaluateAudit(report([]), 2);
  assert.equal(result.ok, false);
  assert.match(result.errors[0], /exit code 2/);
});
