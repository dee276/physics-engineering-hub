# Physics Engineering Hub session handoff

## Snapshot

- Session endpoint: final container security remediation complete; ready for final architect and
  product-owner review.
- Branch: `codex/mission-05-release`.
- Draft PR: [#9 — Mission 05: V1 integration and release readiness](https://github.com/dee276/physics-engineering-hub/pull/9).
- PR target: `main`.
- Latest commit: this Mission 06 implementation and release-readiness update (see Git history).
- PR #9 must remain open and must not be merged by the implementation agent.
- No tag or deployment was created.

## Completed missions

1. Mission 01: repository audit and architecture/scientific baseline posted to GitHub.
2. Mission 02: scientific foundations, typed vectors/forces, equilibrium domain tests, storage,
   and CI baseline.
3. Mission 03: framework-independent 3D equilibrium solver, visualization, branch handling,
   measurements, reports, and TI-Nspire CAS scaffolding.
4. Mission 04: application workflows for 2D/3D laboratories, problem solving, reports, concepts,
   training, settings, and CI triggering for stacked pull requests.
5. Mission 05: final integration and release-readiness work, including scientific corrections,
   independent references, integration tests, lazy routes, documentation, and validation.
6. Mission 06: final QA and release-readiness corrections. The Problem Solver now exposes every
   force explicitly and reports a single 10 N force as unbalanced; moment residuals are included in
   equilibrium checks. 3D references assert coordinates, cable lengths, vector force balance
   including reaction, and moment residuals. Reports include setup metadata and catalog CSV export;
   concepts, training, settings, TI scaffolding, 2D, 3D, sandbox, and dashboard received bounded
   usability/accessibility improvements.

## Current implementation state

The V1 frontend is an Angular/TypeScript standalone application under `apps/frontend`. It contains:

- 2D idealized three-force equilibrium with SVG apparatus, free-body diagram, units, provisional
  hanger convention, local measurements, and deterministic CSV reports.
- 3D sphere-constrained equilibrium with positive-tension branch handling, continuous signed
  moment residual, force/moment residual reporting, measurements, deterministic reports, and
  unverified TI-Nspire CAS text.
- Guided problem-solving calculations, sandbox, concepts, training, settings, local reports, and
  responsive dark scientific UI.
- Lazy-loaded feature routes, including both laboratories.

The product owner successfully built and launched the application locally with Docker Compose and
accessed it at `http://localhost:8080`. This confirms the owner’s local Docker Compose runtime
path; it does not authorize deployment or change the scientific validity limits.

## Validation completed

- `npm run build`: passed; production initial bundle was 241.91 kB and below the 500 kB budget.
- `npx tsc -p tsconfig.app.json --noEmit`: passed.
- `npm test -- --watch=false --browsers=ChromeHeadless`: passed, 45/45 tests.
- Browser smoke and targeted interactions passed: Problem Solver default/resultant and explicit
  force editing, Concepts answer reveal, Training wrong-answer feedback, Settings hidden units,
  2D numeric controls/equations, 3D coordinates/equations, Sandbox numeric controls/equations,
  and Reports CSV/print actions. No reusable screenshot artifact was produced.
- GitHub Actions: Angular Build and Tests passed; GitGuardian passed.
- Docker Compose production image build passed; the product owner also built/launched the stack and
  accessed it at `http://localhost:8080`.
- Final container remediation builds from pinned official `nginx:1-alpine-slim` digest
  `sha256:c293b28729906d97fa5302fce3bd79bd27a3ea9a5d9604e21c6ff0ebf14549fc`, applies supported
  `apk upgrade --no-cache`, runs as UID/GID 101 `nginx`, and serves internally on 8080. Compose and
  Terraform retain host port 8080 by mapping to that internal port.
- Terraform `fmt -check`, `init -backend=false`, `validate`, and `plan -refresh=false`: passed with
  no changes.
- `npm audit`: 11 findings (10 moderate and 1 high transitive `tar` finding); no forced upgrade was
  applied because the suggested fix crosses to a breaking Angular CLI major.

## Final security review

- Production dependency audit: `npm audit --omit=dev` reports 0 vulnerabilities across 11
  production packages.
- Full audit: 10 moderate development-tool findings in `glob`/`minimatch` and related npm signing
  and packaging paths, plus 1 high `tar` finding. The vulnerable tree is reached through
  `@angular/cli@20.3.43 -> pacote@21.5.1`; the installed `tar` is `7.5.24`.
- Compatibility investigation: Angular CLI 20.3.43 is the latest published Angular 20 CLI/build
  line. `npm audit fix --dry-run` proposes a non-major tar remediation in the abstract, but the
  complete remediation path requires `@angular/cli@22.3.0` and reports a breaking change. No
  Angular-20-compatible tar/pacote update is available. `npm audit fix --force` was not run, and no
  incompatible override was added.
- Exposure and mitigation: the affected packages are build/install-time tooling and are absent
  from the production Nginx image. The image was built and inspected successfully; it contains
  static frontend assets and Nginx, with no `node`, `npm`, or `/app` build directory. Docker Scout
  v1.27.0 is installed, but its CVE scan could not run because Docker authentication is required
  in this environment. This is an owner follow-up, not evidence of a clean image scan.
- Persistence/export smoke: a synthetic 31 cm 2D observation survived route navigation and appeared
  in Reports; laboratory CSV and catalog CSV export actions were invoked; unit and compact-spacing
  settings survived navigation. No synthetic observation is represented as physical evidence.
- Final rerun: 45/45 tests, strict TypeScript, production build, and Docker Compose build passed;
  PR CI passed Angular Build and Tests plus GitGuardian. No source dependency changes were needed.
- Security release recommendation: acceptable for final architect and product-owner review with the
  documented development-tool blocker and Docker Scout authentication follow-up. Do not merge,
  tag, deploy, or force-upgrade until the owner accepts these risks and completes the final review.

## Final container security remediation

- Candidate comparison with Docker Scout: prior official `nginx:1-alpine` was 89 packages/29 MB
  with 1 critical, 8 high, 10 medium, 6 low, and 1 unspecified finding. Official
  `nginx:1-alpine-slim` was 26 packages and approximately 8.3 MB before the application layer,
  with 1 critical, 7 high, 1 medium, and 1 unspecified finding. Official `nginx:1-bookworm` was
  232 packages with 10 critical, 98 high, 92 medium, 116 low, and 11 unspecified findings.
  `nginxinc/nginx-unprivileged:1-alpine` scanned at 9 critical/37 high, and its unprivileged
  Bookworm variant at 9 critical/98 high. Debian was rejected despite its non-root option because
  the actual vulnerability and package counts were substantially worse.
- Selected runtime: pinned official `nginx:1-alpine-slim` with no repository mixing. The final
  image applies `apk upgrade --no-cache`; the build log upgraded supported BusyBox, musl, OpenSSL,
  zlib, and related Alpine packages. The final Scout result is 0 critical, 2 high, 0 medium, 0 low,
  26 packages, and approximately 12 MB.
- Remaining exceptions: BusyBox `1.37.0-r32` remains affected by CVE-2026-140044, fixed upstream
  at `1.38.0-r9`; musl `1.2.6-r3` remains affected by CVE-2026-107891, fixed upstream at
  `1.2.6-r6`. Those fixed packages were not available in the selected supported Alpine repository
  during the build. No repository mixing, scanner suppression, or unsupported override was used.
  Exposure is limited to the minimal static Nginx runtime; Node.js/npm/build dependencies are absent.
- Non-root compatibility: Nginx listens on internal 8080, uses writable `/tmp/nginx` paths, and
  bypasses root-only first-start entrypoint mutations because the pinned configuration is complete.
  Container smoke tests confirmed UID/GID 101, HTTP 200 for `/`, HTTP 200 for the deep SPA route,
  identical SPA fallback content, and valid Nginx syntax. Compose and Terraform port mappings were
  updated from 80 to 8080 without changing the host URL.
- Docker Scout authentication was available for this review. The final image was scanned locally;
  the Scout result was not suppressed. The image digest and scan procedure should be repeated on
  each runtime update: select a newly scanned official digest, update the Dockerfile, run
  `docker compose build --pull --no-cache`, scan the resulting image, and repeat SPA smoke tests.
- Final security recommendation: zero critical vulnerabilities was achieved and the high count was
  reduced from 8 to 2. Final owner/architect acceptance is required for the two upstream package
  exceptions before merge, tag, or deployment.

## Known limitations and risks

- 2D and 3D solvers are theoretical deterministic models; no physical apparatus validation,
  calibration, uncertainty, instrument resolution, or hardware connectivity is claimed.
- The 2D 50 g hanger convention remains provisional pending confirmation against the original
  ING150 protocol.
- The 3D angular search can miss tangential roots. It reports `sampled-search-failure` separately
  from geometric `no-solution`; the former is not proof that no solution exists.
- TI-Nspire syntax and device behavior are unverified; no direct device connection exists.
- The original course PDF is intentionally not stored in the repository.
- Docker/Terraform runtime checks depend on the local owner environment, even though the product
  owner has confirmed Docker Compose build/launch on port 8080.
- npm audit findings remain unresolved intentionally; do not run a breaking forced upgrade without
  architect review.
- The final QA pass did not add full adaptive training, expanded ING150 chapters, rich sandbox
  direction plots, complete 3D labels/preset camera views, or physical/hardware integrations.
- Browser smoke was targeted and interaction-focused; final visual review remains part of architect
  and product-owner approval.

## Exact next steps

1. Verify the working tree is clean on `codex/mission-05-release` and confirm the latest PR checks.
2. Read the latest review state for [PR #9](https://github.com/dee276/physics-engineering-hub/pull/9)
   and Mission 06 issue #10.
3. Wait for architect review and product-owner approval.
4. Address only explicitly requested review changes, preserving the scientific limits above.
5. If approval is granted, follow the repository owner’s merge/release process separately; this
   handoff does not authorize merge, tagging, deployment, or dependency upgrades.

## Resume commands

```bash
cd /home/d3ed0c/projects/physics_engineering-hub
git switch codex/mission-05-release
git status --short --branch
gh pr view 9 --repo dee276/physics-engineering-hub
gh pr checks 9 --repo dee276/physics-engineering-hub
```

For normal local validation:

```bash
cd apps/frontend
npm ci
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

For the owner-validated local container path:

```bash
docker compose build
docker compose up -d
# Open http://localhost:8080
```
