# Physics Engineering Hub contributor guide

## Architecture

V1 is a standalone Angular/TypeScript frontend in `apps/frontend`. Routes and feature screens live
under `src/app/features`; reusable layout and visual components live under `src/app/layout` and
`src/app/shared`. Scientific domain code belongs under `src/app/simulation` and remains independent
of Angular and Three.js where practical.

The implemented slice includes the ING150-inspired 2D three-force laboratory, a generic but tested
3D statics solver and visualization, guided problem-solving tools, local reports, training,
concepts, settings, and deterministic TI-Nspire CAS scaffolding.

## Development commands

Angular 22 requires Node.js `>=22.22.3`; use Node.js 22.23.5 for the supported project
toolchain (the repository pins this version in `.nvmrc`, CI, and the Docker builder).

```bash
cd apps/frontend
npm ci
npm start
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

CI runs the production build and headless tests. Karma may need permission to bind port 9876.

## Design conventions

- Preserve the dark scientific UI, standalone Angular components, strict TypeScript, SCSS, and
  reusable simulation modules.
- Keep equations framework-independent and cover them with focused tests before connecting UI
  behavior.
- Show units beside inputs and outputs; use explicit labels and accessible status/error text.
- Keep theoretical results separate from user-entered measurements. Never fabricate observations,
  uncertainty, calibration, or hardware connectivity.
- Treat local storage as optional: browser storage failures must not prevent a laboratory running.
- Do not add dependencies when platform APIs and existing utilities are sufficient.

## Scientific assumptions and limits

The 2D solver models idealized three-force equilibrium. Its hanger-mass option is provisional and
must be checked against the original ING150 protocol. The 3D solver constrains point B to the
intersection of two spheres and samples an angular equilibrium residual. It reports sampled-search
failure separately from geometric no-solution; finite sampling can miss tangential roots. Neither
solver claims physical apparatus validation or device connectivity. No original course PDF is kept
in this repository.

## Infrastructure

`compose.yaml` and `infrastructure/docker/` provide a local Docker/NGINX build and serve path.
`infrastructure/terraform/environments/local/` describes a local Docker-provider deployment. Run
`docker compose build`, `docker compose up -d`, `terraform fmt -check`, `terraform init`,
`terraform validate`, and `terraform plan` only when the required local tools and Docker daemon are
available. Never apply or deploy without explicit approval.

The production image uses a pinned official `nginx:1-alpine-slim` digest, applies `apk upgrade
--no-cache` from the selected Alpine repositories only, serves on container port 8080 as the
unprivileged `nginx` user, and is mapped to host port 8080. Image updates require a new Scout scan,
digest review, clean build, SPA smoke test, and architect/product-owner review. Never mix
distribution repositories or suppress vulnerability findings.

The GitHub Pages workflow is [`.github/workflows/pages.yml`](.github/workflows/pages.yml). It builds
the static Angular artifact with the `/physics-engineering-hub/` base href and a generated
`404.html` SPA fallback, so direct route navigation works on Pages without changing local Docker
routing. Pull requests run quality gates but never deploy. Only a successful `main` push or an
explicit manual dispatch from `main` can deploy through the protected `github-pages` environment.
The workflow uses locked `npm ci`, blocks production audit findings, inspects the generated artifact
for source maps, credentials, and course documents, and pins official Actions to reviewed SHAs.
Public Pages activation requires architect review; do not enable it, merge, or deploy from a draft
PR.

## Release checklist

1. Run the production build, full headless tests, and browser smoke checks.
2. Verify 2D protocol metadata, hanger convention, units, sign conventions, and report exports.
3. Verify 3D independent-reference values, lengths, force/moment residuals, branch selection, and
   report/TI equation consistency.
4. Inspect npm audit output without forced upgrades; record unresolved risks.
5. Validate Docker/Terraform where available and record unavailable runtime prerequisites.
6. Obtain architect review and product-owner approval before merge, tag, or deployment.

## Current session status

Mission 06 is complete on `codex/mission-05-release` in draft pull request #9 against `main`.
The final QA pass corrected the Problem Solver's hidden balancing-force behavior, added explicit
force/moment regressions, strengthened independent 3D vector-force and geometry references, and
added bounded release-readiness improvements across reports, training, concepts, settings, and the
laboratory screens. Validation evidence is recorded in [SESSION_HANDOFF.md](SESSION_HANDOFF.md)
and issue #10.
The product owner successfully built and launched the application locally with Docker Compose and
accessed it on port 8080. The exact current state, completed missions, remaining work, limitations,
and resume procedure are recorded in [SESSION_HANDOFF.md](SESSION_HANDOFF.md).

The latest validation found 51/51 headless tests passing, a production build with a 241.91 kB
initial bundle, a passing strict TypeScript check, Docker Compose image build, and passing
Terraform fmt/init/validate/plan. npm audit still reports 11 findings (10 moderate, 1 high
transitive); remediation is deferred because the suggested forced upgrade crosses an Angular CLI
major. The final container review reduced the runtime image from 1 critical/8 high across 89
packages and 29 MB to 0 critical/2 high across 26 packages and approximately 12 MB after supported
Alpine upgrades; the remaining BusyBox/musl findings are upstream repository exceptions. Mission 07
remains pending architect review on its existing draft PR. Mission 08.4 is implemented on
`codex/mission-08-lab-visualization` in draft PR #14: the lab visualization now has a mechanically
recognizable procedural 3D rig, compact camera framing, exact attachment geometry, all three view
modes in both laboratories, browser-verified PNG exports, and persistent camera position,
orientation, zoom, and OrbitControls target across parameter and mode changes. The solvers, storage
schema, report format, routes, and Pages security policy remain unchanged. Await architect review
and product-owner acceptance before merging or activating public Pages deployment.

Mission 08.3 adds distinct Fit, Reset, Front, Side, Top, and Isometric camera controls. Fit keeps
the current viewing direction and target while changing distance; Reset restores canonical
isometric framing. The free-body view isolates rigid rod OB and labels O/B/C/G application points,
solver force magnitudes in N, and Cartesian reaction components. Geometry dimensions were moved to
avoid overlap, and browser checks covered non-default Fit versus Reset, persistence, narrow layout,
and decoded PNG export.

Mission 08.4 completed security and deployment-readiness investigation without changing
dependencies, application behavior, or security policy. Angular CLI 20.3.43 with pacote 21.5.3
cannot consume a fixed tar 8.x release without an Angular CLI 22 migration; this blocker and its
separate migration plan are recorded in SESSION_HANDOFF.md. The pinned official nginx:1-alpine-slim
runtime was rebuilt with supported apk upgrades and scanned at 0 critical, 2 high, 0 medium, 0 low
across 26 packages and 12 MB; only upstream musl and BusyBox fixes remain unavailable in the
selected repository.

Do not merge, tag, deploy, or modify application code when resuming unless the architect and
product owner provide the required approval and scope.

## Roadmap

Advanced dynamics and kinematics, richer scientific analysis, a reviewed backend/API, and hardware
integration remain future work. Python/FastAPI, NumPy/SciPy/SymPy, C++/WASM, and hardware services
are not present in this checkout and must not be represented as implemented.
