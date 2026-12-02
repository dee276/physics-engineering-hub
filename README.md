# Physics Engineering Hub

Physics Engineering Hub V1 is a standalone Angular/TypeScript learning application for
deterministic statics calculations and transparent laboratory reporting. It preserves the dark
scientific interface while keeping equations in framework-independent modules.

## Implemented V1 features

- ING150-inspired 2D three-force equilibrium laboratory with SVG apparatus, free-body diagram,
  SI units, hanger-convention toggle, local measurements, and CSV report export.
- Framework-independent 3D equilibrium model with sphere-constrained geometry, admissible branch
  selection, force/moment residuals, independent load and counterweight hanger controls, report
  export, and TI-Nspire CAS scaffolding.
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

## Release checklist

- [x] Production build, strict TypeScript check, full headless suite, and targeted browser smoke.
- [x] 2D/3D scientific regressions, report metadata/export, local persistence, and accessibility
      status paths checked.
- [x] Docker Compose production image build and Terraform fmt/init/validate/plan checked locally.
- [ ] Architect review and product-owner approval.
- [ ] GitHub Actions checks for the latest PR update are green.
- [ ] No merge, tag, deployment, physical-validation claim, or hardware-connectivity claim.

Mission 06 release-readiness evidence: 45/45 headless tests passed, the production build passed
with a 241.91 kB initial bundle, and the application passed targeted smoke checks for the
problem-solver default unbalanced force, explicit force editing, concepts answer reveal, training
feedback, settings unit preference, 2D/3D/sandbox numerical controls and equations, and report
CSV/print actions. The product owner has also built and launched the Docker Compose application and
accessed it on port 8080. `npm audit` remains an advisory risk with 11 findings (10 moderate and
1 high transitive finding); no breaking forced upgrade was applied.

## Documentation and roadmap

- [AGENTS.md](AGENTS.md) contains architecture, contribution, and scientific constraints.
- [apps/frontend/README.md](apps/frontend/README.md) contains frontend commands and test scope.

Future work includes advanced dynamics, a reviewed backend/API, richer scientific analysis, and
hardware integrations. Python/FastAPI, NumPy/SciPy/SymPy, C++/WASM, and device connectivity are
roadmap options, not implemented V1 components.
