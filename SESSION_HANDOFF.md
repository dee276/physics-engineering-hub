# Physics Engineering Hub session handoff

## Snapshot

- Session endpoint: documentation complete; ready to resume in a new session.
- Branch: `codex/mission-05-release`.
- Draft PR: [#9 — Mission 05: V1 integration and release readiness](https://github.com/dee276/physics-engineering-hub/pull/9).
- PR target: `main`.
- Latest commit before this handoff: `9039569` (`chore: integrate and validate v1 release`).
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

- `npm run build`: passed; production initial bundle was 241.79 kB and below the 500 kB budget.
- `npx tsc -p tsconfig.app.json --noEmit`: passed.
- `npm test -- --watch=false --browsers=ChromeHeadless`: passed, 40/40 tests.
- Browser smoke test: all 11 routes loaded; laboratory controls, solved 3D output, measurements,
  reports, TI-Nspire, training, and settings rendered. A reusable screenshot artifact was not
  produced.
- GitHub Actions: Angular Build and Tests passed; GitGuardian passed.
- Terraform `fmt -check`, `init -backend=false`, and `validate`: passed.
- Terraform `plan` was blocked in the implementation environment by an unavailable Docker daemon.
- `npm audit`: 10 moderate transitive vulnerabilities; no forced upgrade was applied because the
  suggested forced fix crosses to a breaking Angular CLI major.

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

## Exact next steps

1. Resume on `codex/mission-05-release` and verify the working tree is clean.
2. Read the latest review state for [PR #9](https://github.com/dee276/physics-engineering-hub/pull/9)
   and issue #8.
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
