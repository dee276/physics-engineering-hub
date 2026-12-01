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

## Release checklist

1. Run the production build, full headless tests, and browser smoke checks.
2. Verify 2D protocol metadata, hanger convention, units, sign conventions, and report exports.
3. Verify 3D independent-reference values, lengths, force/moment residuals, branch selection, and
   report/TI equation consistency.
4. Inspect npm audit output without forced upgrades; record unresolved risks.
5. Validate Docker/Terraform where available and record unavailable runtime prerequisites.
6. Obtain architect review and product-owner approval before merge, tag, or deployment.

## Current session status

Mission 05 is complete on `codex/mission-05-release` in draft pull request #9 against `main`.
The product owner successfully built and launched the application locally with Docker Compose and
accessed it on port 8080. The exact current state, completed missions, remaining work, limitations,
and resume procedure are recorded in [SESSION_HANDOFF.md](SESSION_HANDOFF.md).

Do not merge, tag, deploy, or modify application code when resuming unless the architect and
product owner provide the required approval and scope.

## Roadmap

Advanced dynamics and kinematics, richer scientific analysis, a reviewed backend/API, and hardware
integration remain future work. Python/FastAPI, NumPy/SciPy/SymPy, C++/WASM, and hardware services
are not present in this checkout and must not be represented as implemented.
