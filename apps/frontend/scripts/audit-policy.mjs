import fs from 'node:fs';

export const exceptionPolicy = {
  expiresAt: '2027-01-01T00:00:00.000Z',
  advisoryIds: new Set([
    1244623, 1250818, 1251034, 1251052, 1251100, 1251101, 1251102, 1251103, 1251104,
    1251105, 1251106, 1251107, 1251110, 1251111, 1251112, 1251113, 1251114, 1251115,
    1251116, 1251117,
  ]),
  entries: {
    '@angular/cli': { severity: 'moderate', version: '20.3.43', nodes: ['node_modules/@angular/cli'] },
    '@sigstore/tuf': { severity: 'moderate', version: '4.0.2', nodes: ['node_modules/@sigstore/tuf'] },
    '@tufjs/models': { severity: 'moderate', version: '4.1.0', nodes: ['node_modules/@tufjs/models'] },
    glob: { severity: 'moderate', version: '13.0.7', nodes: ['node_modules/@npmcli/package-json/node_modules/glob', 'node_modules/cacache/node_modules/glob'] },
    'ignore-walk': { severity: 'moderate', version: '8.0.0', nodes: ['node_modules/ignore-walk'] },
    minimatch: { severity: 'moderate', version: '10.2.6', nodes: ['node_modules/@npmcli/package-json/node_modules/minimatch', 'node_modules/@tufjs/models/node_modules/minimatch', 'node_modules/cacache/node_modules/minimatch', 'node_modules/ignore-walk/node_modules/minimatch'] },
    'npm-packlist': { severity: 'moderate', version: '10.0.4', nodes: ['node_modules/npm-packlist'] },
    pacote: { severity: 'moderate', version: '21.5.1', nodes: ['node_modules/pacote'] },
    sigstore: { severity: 'moderate', version: '4.1.1', nodes: ['node_modules/sigstore'] },
    tar: { severity: 'high', version: '7.5.24', nodes: ['node_modules/tar'] },
    'tuf-js': { severity: 'moderate', version: '4.1.0', nodes: ['node_modules/tuf-js'] },
  },
  tarDependencyPaths: [
    '@angular/cli > pacote > tar',
    '@angular/cli > pacote > @npmcli/run-script > node-gyp > tar',
  ],
};

function sorted(values) { return [...values].sort(); }

function collectAdvisoryIds(vulnerabilities) {
  const ids = new Set();
  const visited = new Set();
  function visit(name) {
    if (visited.has(name)) return;
    visited.add(name);
    for (const via of vulnerabilities[name]?.via ?? []) {
      if (typeof via === 'object' && Number.isInteger(via.source)) ids.add(via.source);
      if (typeof via === 'string') visit(via);
    }
  }
  for (const name of Object.keys(vulnerabilities)) visit(name);
  return ids;
}

function collectTarPaths(npmLs) {
  const paths = [];
  function visit(node, path = []) {
    if (!node || typeof node !== 'object') return;
    for (const [name, child] of Object.entries(node.dependencies ?? {})) {
      const childPath = [...path, name];
      if (name === 'tar' && child.version === exceptionPolicy.entries.tar.version) paths.push(childPath.join(' > '));
      visit(child, childPath);
    }
  }
  visit(npmLs);
  return paths;
}

function isExpectedMissingTarInventory(npmLs, npmLsExitCode) {
  if (npmLsExitCode !== 1 || !npmLs || typeof npmLs !== 'object') return false;
  if (npmLs.error || npmLs.problems?.length || collectTarPaths(npmLs).length) return false;
  return typeof npmLs.name === 'string'
    && typeof npmLs.version === 'string'
    && (!npmLs.dependencies || Object.keys(npmLs.dependencies).length === 0);
}

export function evaluateAudit(report, auditExitCode = 0, lockfile, now = new Date(), npmLs, npmLsExitCode = 0) {
  const errors = [];
  const vulnerabilities = report?.vulnerabilities;
  const expectedNames = Object.keys(exceptionPolicy.entries);
  if (now >= new Date(exceptionPolicy.expiresAt)) errors.push(`Temporary audit exception expired at ${exceptionPolicy.expiresAt}.`);
  if (auditExitCode !== 0 && auditExitCode !== 1) errors.push(`npm audit execution failed with exit code ${auditExitCode}.`);
  if (report?.error) errors.push(`npm audit returned an error: ${report.error.summary ?? 'unknown error'}.`);
  if (!report?.metadata?.vulnerabilities || !vulnerabilities || typeof vulnerabilities !== 'object') {
    errors.push('npm audit did not return a complete vulnerability report.');
    return { ok: false, errors };
  }
  const counts = report.metadata.vulnerabilities;
  const countTotal = ['info', 'low', 'moderate', 'high', 'critical'].reduce((total, severity) => total + Number(counts[severity] ?? 0), 0);
  if (counts.total !== countTotal) errors.push('npm audit metadata counts do not match the reported vulnerability inventory.');
  if (counts.total !== 0 && counts.total !== expectedNames.length) errors.push('npm audit metadata counts do not match the approved exception inventory.');
  if (auditExitCode !== 0 && counts.total === 0) errors.push('npm audit reported a clean inventory with a nonzero exit code.');
  const expectedMissingTar = isExpectedMissingTarInventory(npmLs, npmLsExitCode);
  if (npmLsExitCode !== 0 && !expectedMissingTar) errors.push(`npm ls tar inventory inspection failed with exit code ${npmLsExitCode}.`);
  if (counts.total === 0 && Object.keys(vulnerabilities).length === 0 && errors.length === 0) {
    return { ok: true, errors: [] };
  }
  if (sorted(Object.keys(vulnerabilities)).join('|') !== sorted(expectedNames).join('|')) errors.push('npm audit package inventory differs from the approved exception inventory.');
  for (const [packageName, expected] of Object.entries(exceptionPolicy.entries)) {
    const finding = vulnerabilities[packageName];
    if (!finding) continue;
    if (finding.severity !== expected.severity) errors.push(`${packageName} severity changed from ${expected.severity} to ${finding.severity}.`);
    if (sorted(finding.nodes ?? []).join('|') !== sorted(expected.nodes).join('|')) errors.push(`${packageName} dependency nodes changed.`);
    for (const node of expected.nodes) {
      const version = lockfile?.packages?.[node]?.version;
      if (version !== expected.version) errors.push(`${node} changed from locked ${expected.version} to ${version ?? 'missing'}.`);
    }
  }
  if (sorted(collectAdvisoryIds(vulnerabilities)).join('|') !== sorted(exceptionPolicy.advisoryIds).join('|')) errors.push('npm audit advisory IDs changed; no new advisory is automatically enrolled.');
  if (npmLs && !expectedMissingTar && sorted(collectTarPaths(npmLs)).join('|') !== sorted(exceptionPolicy.tarDependencyPaths).join('|')) errors.push('tar dependency paths changed from the approved Angular CLI paths.');
  return { ok: errors.length === 0, errors };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [reportPath, auditExitCodeText, lockfilePath, npmLsPath, npmLsExitCodeText] = process.argv.slice(2);
  if (!reportPath || !auditExitCodeText || !lockfilePath || !npmLsPath || !npmLsExitCodeText) {
    console.error('Usage: node scripts/audit-policy.mjs <audit-json> <audit-exit-code> <package-lock> <npm-ls-json> <npm-ls-exit-code>');
    process.exit(2);
  }
  let report, lockfile, npmLs;
  try {
    report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
    lockfile = JSON.parse(fs.readFileSync(lockfilePath, 'utf8'));
    npmLs = JSON.parse(fs.readFileSync(npmLsPath, 'utf8'));
  } catch (error) {
    console.error(`Unable to read or parse audit policy inputs: ${error.message}`);
    process.exit(2);
  }
  const result = evaluateAudit(report, Number(auditExitCodeText), lockfile, new Date(), npmLs, Number(npmLsExitCodeText));
  const counts = report.metadata?.vulnerabilities ?? {};
  console.log(`Full audit policy: ${counts.total ?? 'unknown'} findings (${counts.critical ?? 'unknown'} critical, ${counts.high ?? 'unknown'} high, ${counts.moderate ?? 'unknown'} moderate, ${counts.low ?? 'unknown'} low).`);
  console.log(`Temporary exception expiry: ${exceptionPolicy.expiresAt}.`);
  if (!result.ok) {
    for (const error of result.errors) console.error(`SECURITY GATE: ${error}`);
    process.exit(1);
  }
  console.log('Full audit policy passed for the approved locked inventory.');
}
