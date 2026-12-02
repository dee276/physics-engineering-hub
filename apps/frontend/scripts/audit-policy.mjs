import fs from 'node:fs';

export const documentedModeratePackages = new Set([
  '@angular/cli',
  '@sigstore/tuf',
  '@tufjs/models',
  'glob',
  'ignore-walk',
  'minimatch',
  'npm-packlist',
  'pacote',
  'sigstore',
  'tuf-js',
]);

export function evaluateAudit(report, auditExitCode = 0) {
  const errors = [];
  const vulnerabilities = report?.vulnerabilities;

  if (auditExitCode !== 0 && auditExitCode !== 1) {
    errors.push(`npm audit execution failed with exit code ${auditExitCode}.`);
  }
  if (report?.error) {
    errors.push(`npm audit returned an error: ${report.error.summary ?? 'unknown error'}.`);
  }
  if (!report?.metadata?.vulnerabilities || !vulnerabilities || typeof vulnerabilities !== 'object') {
    errors.push('npm audit did not return a complete vulnerability report.');
    return { ok: false, errors };
  }

  for (const [packageName, finding] of Object.entries(vulnerabilities)) {
    if (finding.severity === 'high' || finding.severity === 'critical') {
      errors.push(
        `${finding.severity} finding in ${packageName} is not automatically approved; owner review is required. ` +
          'The documented tar finding is build-time only and remains a release blocker.',
      );
      continue;
    }
    if (finding.severity !== 'moderate' || !documentedModeratePackages.has(packageName)) {
      errors.push(`Unapproved ${finding.severity} finding in ${packageName}.`);
    }
  }

  return { ok: errors.length === 0, errors };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const reportPath = process.argv[2];
  const auditExitCode = Number(process.argv[3] ?? 0);
  if (!reportPath) {
    console.error('Usage: node scripts/audit-policy.mjs <audit-json> <npm-audit-exit-code>');
    process.exit(2);
  }

  let report;
  try {
    report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  } catch (error) {
    console.error(`Unable to read or parse npm audit JSON: ${error.message}`);
    process.exit(2);
  }

  const result = evaluateAudit(report, auditExitCode);
  const counts = report.metadata.vulnerabilities;
  console.log(
    `Full audit policy: ${counts.total} findings ` +
      `(${counts.critical} critical, ${counts.high} high, ${counts.moderate} moderate, ${counts.low} low).`,
  );
  console.log(
    'Documented exception scope: ten named moderate development packages only. ' +
      'High and critical findings require explicit owner review.',
  );
  if (!result.ok) {
    for (const error of result.errors) console.error(`SECURITY GATE: ${error}`);
    process.exit(1);
  }
  console.log('Full audit policy passed.');
}
