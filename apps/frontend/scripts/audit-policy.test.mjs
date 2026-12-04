import assert from 'node:assert/strict';
import test from 'node:test';
import { exceptionPolicy, evaluateAudit } from './audit-policy.mjs';

const lockfile = { packages: Object.fromEntries(Object.values(exceptionPolicy.entries).flatMap(({ version, nodes }) => nodes.map((node) => [node, { version }])))};
const npmLs = {
  dependencies: {
    '@angular/cli': {
      dependencies: {
        pacote: {
          dependencies: {
            tar: { version: '7.5.24' },
            '@npmcli/run-script': {
              dependencies: {
                'node-gyp': { dependencies: { tar: { version: '7.5.24' } } },
              },
            },
          },
        },
      },
    },
  },
};
function validReport() {
  const entries = Object.fromEntries(Object.entries(exceptionPolicy.entries).map(([name, entry]) => [name, { severity: entry.severity, nodes: entry.nodes, via: [] }]));
  entries.glob.via = [{ source: 1250818 }];
  entries.minimatch.via = [{ source: 1244623 }, { source: 1251034 }];
  entries.tar.via = [...exceptionPolicy.advisoryIds].filter((source) => ![1250818, 1244623, 1251034].includes(source)).map((source) => ({ source }));
  return { metadata: { vulnerabilities: { info: 0, low: 0, moderate: 10, high: 1, critical: 0, total: 11 } }, vulnerabilities: entries };
}
test('accepts the exact locked inventory before expiry', () => assert.equal(evaluateAudit(validReport(), 1, lockfile, new Date('2026-12-15T00:00:00Z'), npmLs).ok, true));
test('accepts a clean post-remediation inventory', () => assert.equal(evaluateAudit({ metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 } }, vulnerabilities: {} }, 0, lockfile, new Date('2026-12-15T00:00:00Z'), npmLs).ok, true));
test('accepts npm ls exit 1 when tar is demonstrably absent', () => assert.equal(evaluateAudit({ metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 } }, vulnerabilities: {} }, 0, lockfile, new Date('2026-12-15T00:00:00Z'), { name: 'frontend', version: '0.0.0' }, 1).ok, true));
test('rejects an unexplained npm ls inventory failure', () => assert.match(evaluateAudit({ metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 } }, vulnerabilities: {} }, 0, lockfile, new Date('2026-12-15T00:00:00Z'), { name: 'frontend', version: '0.0.0', problems: ['invalid: package tree'] }, 1).errors.join('\n'), /inventory inspection failed/));
test('rejects a clean inventory with an audit execution error', () => assert.match(evaluateAudit({ metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 } }, vulnerabilities: {} }, 2, lockfile, new Date('2026-12-15T00:00:00Z'), npmLs).errors.join('\n'), /execution failed|clean inventory/));
test('rejects a changed advisory ID', () => { const report = validReport(); report.vulnerabilities.tar.via[0].source = 9999999; assert.match(evaluateAudit(report, 1, lockfile, new Date('2026-12-15T00:00:00Z'), npmLs).errors.join('\n'), /advisory IDs changed/); });
test('rejects a changed locked version', () => { const changed = structuredClone(lockfile); changed.packages['node_modules/tar'].version = '7.5.25'; assert.match(evaluateAudit(validReport(), 1, changed, new Date('2026-12-15T00:00:00Z'), npmLs).errors.join('\n'), /changed from locked 7.5.24/); });
test('rejects changed dependency paths', () => { const changed = structuredClone(npmLs); delete changed.dependencies['@angular/cli'].dependencies.pacote.dependencies['@npmcli/run-script']; assert.match(evaluateAudit(validReport(), 1, lockfile, new Date('2026-12-15T00:00:00Z'), changed).errors.join('\n'), /dependency paths changed/); });
test('rejects the expired exception', () => assert.match(evaluateAudit(validReport(), 1, lockfile, new Date('2027-01-01T00:00:00Z'), npmLs).errors.join('\n'), /expired/));
test('rejects malformed reports and audit execution errors', () => { const result = evaluateAudit({ error: { summary: 'registry unavailable' } }, 1, lockfile); assert.match(result.errors.join('\n'), /returned an error/); assert.match(result.errors.join('\n'), /complete vulnerability report/); });
