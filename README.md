# Physics Engineering Hub

Physics Engineering Hub V1 is a standalone Angular/TypeScript learning application for
deterministic statics calculations and transparent laboratory reporting. It preserves the dark
scientific interface while keeping equations in framework-independent modules.

## Implemented V1 features

- ING150-inspired 2D three-force equilibrium laboratory with SVG apparatus, free-body diagram,
  SI units, hanger-convention toggle, local measurements, CSV report export, graduated height ruler,
  angle overlays, view modes, and PNG figure export.
- Framework-independent 3D equilibrium model with sphere-constrained geometry, admissible branch
  selection, force/moment residuals, independent load and counterweight hanger controls, report
  export, TI-Nspire CAS scaffolding, procedural graduated rod/pulley/load geometry, world-Y-up
  camera controls, labels, dimensions, view modes, and PNG figure export.
- Guided problem-solving tools for resultant force, moment, 2D equilibrium, constant acceleration,
  and Newton's second law.
- Concepts, training, settings, sandbox, report catalog, and TI-Nspire screens with browser-safe
  local persistence. Storage failures do not prevent the laboratories from running.
- Lazy-loaded 2D/3D laboratory routes so the initial bundle does not include Three.js laboratory
  code.

## Run locally

```bash
cd apps/frontend
npm ci
npm start
```

Open `http://localhost:4200/`. Production validation uses:

```bash
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

The Karma command needs permission to bind local port 9876 in restricted environments.

## Scientific boundaries

The 2D and 3D engines are theoretical, deterministic models. They do not claim physical
validation, instrument uncertainty, calibration, hardware connectivity, or automatic observation
capture. The 2D hanger mass is an explicit provisional convention pending confirmation against the
original ING150 protocol. The 3D solver uses finite angular sampling; a valid geometry with no
sampled sign change is reported as `sampled-search-failure`, not as a proof of no solution, because
tangential roots can be missed. The TI-Nspire output is an unverified copyable CAS scaffold.

## Infrastructure validation

The repository includes a Docker/NGINX production image and a local Terraform Docker-provider
configuration. These are local validation aids only:

```bash
docker compose build
docker compose up -d
cd infrastructure/terraform/environments/local
terraform fmt -check
terraform init
terraform validate
terraform plan
```

Do not run `terraform apply`, deploy, or publish an image without approval. Runtime validation is
environment-dependent when Docker or the Docker daemon is unavailable.

## GitHub Pages deployment

Mission 07 adds a reviewed GitHub Actions workflow at
[.github/workflows/pages.yml](.github/workflows/pages.yml). It builds the browser artifact with
`/physics-engineering-hub/` as its base href, preserves Angular's normal path routing, and copies
`index.html` to `404.html` so GitHub Pages can recover direct links and refreshes without server
rewrites. This keeps the local Docker/NGINX route behavior unchanged. Pull requests run the full
quality and production-dependency security gates; only a successful `main` push or an explicit
manual dispatch from `main` can upload and deploy the Pages artifact. Public Pages activation
remains pending architect review.

The production audit gate uses `npm audit --omit=dev --audit-level=low`, so any production
vulnerability blocks the workflow. The full audit is checked by the narrow policy in
`apps/frontend/scripts/audit-policy.mjs`: only the ten documented moderate development packages are
listed as exceptions, and the approved high `tar@7.5.24` findings are tied to exact advisory IDs,
locked node paths, and the `@angular/cli@20.3.43 -> pacote@21.5.1` dependency path. The temporary
exception expires at `2027-01-01T00:00:00Z`; changed versions, paths, advisory IDs, counts, malformed
reports, audit execution errors, low/unknown findings, and critical findings fail the gate. A Pages
deep link may return HTTP 404 from GitHub Pages while the generated `404.html` loads Angular and
renders the requested route; browser verification must check both the HTTP status and the rendered
application.

To reproduce the Pages artifact locally:

```bash
cd apps/frontend
npm ci
npm run build:pages
cp dist/frontend/browser/index.html dist/frontend/browser/404.html
```

The published artifact is static frontend output only: it contains no backend, Docker/NGINX
runtime, Node.js dependencies, source maps, credentials, or course documents. Before activation,
verify the repository Pages source is GitHub Actions, HTTPS is enforced, and the `github-pages`
environment is protected according to the repository's review policy. Rollback is performed by
disabling the Pages workflow or redeploying a previously reviewed artifact; no Terraform change is
involved.

The runtime image is pinned to the inspected official `nginx:1-alpine-slim` digest, applies the
selected Alpine repository's `apk upgrade --no-cache`, serves on container port 8080 as the
unprivileged `nginx` user, and is mapped to host port 8080 by Compose/Terraform. To update it,
select a newly scanned official digest, update the `FROM` line in
`infrastructure/docker/frontend.Dockerfile`, rebuild with `docker compose build --pull --no-cache`,
run Docker Scout, and repeat the static SPA smoke test before review. Do not mix Alpine repositories
or suppress vulnerability findings.

## Release checklist

- [x] Production build, strict TypeScript check, full headless suite, and targeted browser smoke.
- [x] 2D/3D scientific regressions, report metadata/export, local persistence, and accessibility
      status paths checked.
- [x] Mission 08 visualization update: full-precision 2D baseline regressions, apparatus/geometry/
      free-body modes, procedural 3D apparatus, instrument overlays, and PNG export paths.
- [x] Docker Compose production image build and Terraform fmt/init/validate/plan checked locally.
- [x] Pinned non-root Nginx Slim image: 26 packages, approximately 12 MB, 0 critical and 2 high
      findings after supported Alpine upgrades.
- [ ] Architect review and product-owner approval.
- [ ] GitHub Actions checks for the latest PR update are green.
- [ ] GitHub Pages workflow reviewed; public activation and first deployment remain pending.
- [ ] No merge, tag, deployment, physical-validation claim, or hardware-connectivity claim.

Mission 06 release-readiness evidence: 45/45 headless tests passed, the production build passed
with a 241.91 kB initial bundle, and the application passed targeted smoke checks for the
problem-solver default unbalanced force, explicit force editing, concepts answer reveal, training
feedback, settings unit preference, 2D/3D/sandbox numerical controls and equations, and report
CSV/print actions. The product owner has also built and launched the Docker Compose application and
accessed it on port 8080. `npm audit` remains an advisory risk with 11 findings (10 moderate and
1 high transitive finding); no breaking forced upgrade was applied.

Container security review: the prior `nginx:1-alpine` image scanned at 1 critical, 8 high, 10
medium, 6 low, and 1 unspecified finding across 89 packages/29 MB. The selected pinned
`nginx:1-alpine-slim` runtime scans at 0 critical, 2 high, 0 medium, and 0 low across 26
packages/approximately 12 MB after `apk upgrade`. The remaining BusyBox and musl findings are
upstream Alpine package exceptions with fixed versions not yet available in the selected supported
repository; the final image is non-root and contains no Node.js build dependencies.

Mission 08 validation records 47/47 headless tests passing, a passing strict TypeScript check and
production build with the same 241.91 kB initial bundle, and browser verification of both lab routes,
all view modes, Y-up 3D rendering, labels, dimensions, and export controls. Export files should be
opened as PNGs before inclusion in the LaTeX report; they are figures of simulated/theoretical
results, not physical measurements. Public Pages routing and its security policy were not changed.

## Documentation and roadmap

- [AGENTS.md](AGENTS.md) contains architecture, contribution, and scientific constraints.
- [apps/frontend/README.md](apps/frontend/README.md) contains frontend commands and test scope.

Future work includes advanced dynamics, a reviewed backend/API, richer scientific analysis, and
hardware integrations. Python/FastAPI, NumPy/SciPy/SymPy, C++/WASM, and device connectivity are
roadmap options, not implemented V1 components.
