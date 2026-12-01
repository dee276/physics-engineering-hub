# Physics Engineering Hub contributor guide

## Architecture

The V1 application is a standalone Angular/TypeScript frontend in `apps/frontend`. Routes and
feature screens live under `src/app/features`; reusable layout and visual components live under
`src/app/layout` and `src/app/shared`. Scientific domain code belongs under `src/app/simulation`
and must remain independent of Angular and Three.js where practical.

The current implemented vertical slice is the ING150 2D static-equilibrium laboratory. It uses
an SVG apparatus and free-body diagram, a typed vector/force foundation, and a deterministic
equilibrium solver. The Three.js viewport currently supports generic 3D force visualization; it
is not a 3D statics solver.

## Design conventions

- Preserve the dark scientific UI, standalone Angular components, strict TypeScript, SCSS, and
  reusable simulation modules.
- Keep equations in framework-independent TypeScript and cover them with focused tests before
  connecting UI behavior.
- Show units beside inputs and outputs. Use explicit labels and accessible status/error text.
- Keep theoretical results separate from user-entered measurements. Never fabricate observations,
  uncertainty, calibration, or hardware connectivity.
- Treat local storage as optional: browser storage failures must not prevent the laboratory from
  running.
- Do not add dependencies when platform APIs and existing utilities are sufficient.

## Scientific assumptions and limits

The existing 2D solver models an idealized three-force equilibrium. The hanger-mass convention is
provisional and must be checked against the original ING150 protocol. The repository does not yet
contain that protocol, uncertainty/instrument-resolution data, or a validated 3D apparatus model.
Do not change equations or claim experimental validity without domain-owner review.

## Roadmap and acceptance criteria

1. Keep CI green with meaningful shell, domain, storage, and report tests.
2. Validate and document the 2D protocol, assumptions, units, and sign conventions.
3. Complete the 2D measurement/report workflow without unsupported uncertainty claims.
4. Build a tested, framework-independent 3D statics domain model before rendering protocol-specific
   UI.
5. Add scoped problem-solving, reports, and deterministic TI-Nspire command export; do not claim
   hardware connectivity.
6. Validate Docker/Terraform locally and document the required tooling.

The README describes future Python/FastAPI, scientific Python, and C++/WASM possibilities. Those
components are not present in this checkout and must not be represented as implemented.
