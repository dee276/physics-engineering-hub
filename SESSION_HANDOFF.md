# Physics Engineering Hub session handoff

## Snapshot

- Session endpoint: Mission 08.4 security remediation and public-deployment readiness investigated;
  awaiting architect and product-owner review.
- Branch: `codex/mission-08-lab-visualization`.
- Draft PR: #14, open against `main`.
- PR target: `main`.
- Baseline commit: `63ca03f` (`Release Physics Engineering Hub v1.0.0 (#9)`).
- PR #9 is merged; Mission 07 must target `main` through a separate draft PR.
- Release `v1.0.0` targets merge commit `63ca03f1985d0fe6db863d35512a8911fbddd66c`.
- No public Pages deployment was activated or performed.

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
7. Mission 07: added a SHA-pinned GitHub Pages workflow with locked installation, production audit
   gate, strict type checking, headless tests, Pages base-href build, artifact inspection, and
   generated `404.html` SPA fallback. The workflow validates pull requests but deploys only after
   a successful `main` push or manual dispatch from `main`; public activation remains pending.

8. Mission 08: added full-precision 2D nominal baselines before visualization changes; procedural
   Three.js apparatus modes, improved the 2D height ruler and angle overlays, and PNG figure export
   controls without changing scientific solvers, defaults, storage keys, report formats, or public
   routes. No ING150 report or security policy was modified.
9. Mission 08.1: refined the 3D apparatus into a recognizable mechanical rig with a flat graduated
   beam, socket, support frame, grooved pulley, cables, cylindrical load/counterweight masses, and
   compact camera framing. Removed the decorative mass below G so G remains an intrinsic centre of
   gravity. Made 2D SVG-to-PNG export reliable in browser validation.
10. Mission 08.2: fixed camera resets caused by `renderBranch()` unconditionally reapplying the
    default target and position from `ngOnChanges`. Scene rebuilds now snapshot and restore camera
    position, quaternion, zoom, and OrbitControls target; initial fit and explicit Fit/Reset actions
    are the only framing operations. Damping is disabled so stale OrbitControls deltas cannot drift
    a restored viewpoint, and rebuilt Three.js resources are disposed.
11. Mission 08.3: separated Fit to view from Reset view, added explicit Front/Side/Top/Isometric
    presets, and preserved the current viewing direction and OrbitControls target while fitting.
    The free-body mode now isolates rod OB, shows O/B/C/G application points, actual solver force
    vectors with N magnitudes, Cartesian reaction components without a duplicate resultant, and a
    scale legend. Geometry dimension annotations were repositioned to avoid overlap. No solver,
    report, storage, route, dependency, or security-policy changes were made.
12. Mission 08.4: investigated the current npm audit inventory and dry-run remediation, confirmed
    that Angular CLI 20.3.43/pacote 21.5.3 cannot consume a fixed tar 8.x release without an
    Angular CLI 22 migration, and deliberately made no forced upgrade or override. Rebuilt the
    pinned official Nginx runtime with supported `apk upgrade`, refreshed Docker Scout evidence,
    and validated Pages artifact security, base href, SPA fallback, Docker smoke behavior, and
    Terraform fmt/validate/plan. No application, solver, report, storage, dependency, or policy
    behavior changed.

## Mission 08 scientific baseline

The 2D nominal baseline is `a=1.05 m`, `r=0.6 m`, `m=0.5 kg`, `g=9.81 m/s²`, no hangers. Full-
precision solver heights remain 0.30183717134610527 m, 0.20192203025321934 m, and
0.15152613949253813 m for counterweights 0.5, 0.7, and 0.9 kg; displayed values remain 30.184,
20.192, and 15.153 cm. The `a=1.1025 m`, `mc=0.5 kg` baseline remains 0.310054947174107 m and
31.005 cm. Existing independent 3D branch/force/moment regressions continue to pass unchanged.

The visualization distinguishes solved theoretical geometry and forces from locally entered
observations. PNG figures are generated from the active apparatus, geometry, or free-body view and
are suitable for report assembly after opening and checking the downloaded file. No synthetic noise,
uncertainty, calibration, or physical measurement is fabricated.

Mission 08.4 rechecked the framework-independent 3D solver baselines without changing inputs or
algorithms. Values below are full-precision captures; `R`, `FBA`, `FBD`, and `M` are Cartesian
vectors, while `d` is DB length and `TBA` is BA tension. `FC=(0,-4.905,0) N` and
`FG=(0,-1.22625,0) N` for every row.

| A_y (m) | counterweight (kg) | B (m) | d (m) | TBA (N) | R (N) | FBA (N) | FBD (N) | M (N·m) |
| --- | ---: | --- | ---: | ---: | --- | --- | --- | --- |
| 0.05 | 0.5 | (0.4326567377294608,-0.20220313922895308,0.6418115282411632) | 0.5969731514211287 | 5.207229045835462 | (0.3668349080054325,2.281058846876163,0.5441701292288372) | (3.1880675084785106,2.1887991867398164,-3.4872077680148688) | (-3.554902416483943,1.661391966384021,2.9430376387860315) | (-8.514161597972247e-11,-3.7205349912028396e-11,4.5673853588112934e-11) |
| 0.05 | 0.7 | (0.4208132593660195,-0.13393296002682523,0.6670668354521908) | 0.5530518321962404 | 7.245975349886174 | (0.6457558341049134,2.2469741797537663,1.0236424141870666) | (4.579296292729175,2.221289490643291,-5.157526270734116) | (-5.225052126834089,1.6629863296029435,4.133883856547049) | (2.5708435380522587e-11,8.205880419609457e-12,-1.4570233908273167e-11) |
| 0.05 | 0.9 | (0.4156558465569335,-0.09717345964825033,0.6765999822369411) | 0.5355371467285142 | 9.312239543145092 | (0.8874320485998242,2.245033070119682,1.4445520574046826) | (5.9651747064485825,2.2841908510631757,-6.776206031872146) | (-6.852606755048407,1.6020260788171425,5.331653974467463) | (-1.176486685849909e-11,-3.0299096565045147e-12,6.792566509261633e-12) |
| 0.10 | 0.5 | (0.44631039122250465,-0.17170989221369304,0.6413444843473567) | 0.5977549927062815 | 5.412770762335641 | (0.4715559410665402,2.271077336857984,0.6776221388913171) | (3.1907346222212642,2.4511722673527436,-3.620642817500078) | (-3.6622905632878044,1.4090003957892725,2.943020678608761) | (8.889955438462493e-11,4.5361381317832183e-11,-4.9720394468266704e-11) |
| 0.10 | 0.7 | (0.4307381618667485,-0.10579398535793187,0.6657869543433098) | 0.5553612259722319 | 7.444634085880516 | (0.7443463602390841,2.269680424450959,1.1505274898786189) | (4.581698777969496,2.5534348634414252,-5.283046789379092) | (-5.32604513820858,1.308134712107616,4.132519299500473) | (1.8984647187636483e-11,7.372491506174583e-12,-1.1110168340877635e-11) |
| 0.10 | 0.9 | (0.42346574869309056,-0.0699966065153523,0.675112757071095) | 0.5383070553669255 | 9.504353124490445 | (0.9809153716110046,2.2903599743499665,1.5638300924943591) | (5.964524146477492,2.6928462971449356,-6.892442153623855) | (-6.945439518088497,1.1480437285050984,5.328612061129496) | (-1.0697748242805005e-10,-3.4814151561590734e-11,6.349237802183438e-11) |

## Mission 08 validation

- 51/51 headless tests passed, including camera persistence and four world-axis preset regressions.
- Strict TypeScript check passed.
- Production build passed with a 241.91 kB initial bundle; Three.js remains lazy-loaded.
- Browser smoke passed for both laboratory routes, all three modes, 3D Y-up rendering, labels,
  dimensions, force arrows, persistence-compatible controls, and narrow viewport controls. Actual
  PNG exports were intercepted and decoded: 3D apparatus 599×558 (30,491 bytes) and 2D free-body
  1240×1160 (67,559 bytes), both with valid PNG signatures and no page errors. The remaining visual
  review is for architect/product-owner acceptance.
- Browser camera regression passed after a non-default orbit: serialized camera position, quaternion,
  zoom, and target remained identical through counterweights 500 → 700 → 900 → 500 g, all three
  view modes, and anchor A modification. Fit to view and Reset view remained explicit actions.
- Mission 08.3 browser regression passed from a genuinely orbited non-default view: Fit preserved
  quaternion and OrbitControls target while changing camera distance; Reset restored a different
  canonical isometric state. Front, Side, Top and Isometric produced distinct world-axis states.
  Free-body and Geometry modes preserved the camera state, and a current-view PNG decoded with the
  PNG signature (`89 50 4e 47 0d 0a 1a 0a`) at 36,109 bytes. The check was also repeated after a
  narrow 720 px viewport resize.
- No Docker/Terraform/security-policy changes were made. Pages base href, fallback, and public
  deployment behavior remain unchanged.

## Mission 07 implementation

- Pages URL, pending verification: `https://dee276.github.io/physics-engineering-hub/`.
- Routing decision: retain Angular path routing and generate `404.html` from the built `index.html`.
  GitHub Pages serves that fallback for direct links and refreshes, while local Docker continues to
  use its existing Nginx `try_files` behavior. Hash routing was not needed.
- The published artifact is built with `/physics-engineering-hub/` as its base href and is checked for
  source maps, credentials, course documents, and unintended private material.
- The workflow uses `npm ci`, blocks production dependency vulnerabilities, records the known
  development-tool audit findings, runs type checking and 45 headless tests, and deploys only via
  the protected `github-pages` environment with `pages: write` and `id-token: write` permissions.
- Public Pages activation, HTTPS enforcement verification, direct-route public smoke tests, and the
  first deployment are deferred until architect review. Rollback is disabling the workflow or
  redeploying a previously reviewed artifact; no Terraform or Docker public exposure is involved.
- Architect follow-up implemented the product-owner-approved temporary exception expiring
  `2027-01-01T00:00:00Z`. The production audit fails at any severity. The full audit policy is
  regression-tested in `apps/frontend/scripts/audit-policy.mjs` and permits only the exact current
  advisory IDs, locked versions, node paths, and the two `@angular/cli@20.3.43 -> pacote@21.5.1`
  paths for the documented ten moderate findings plus `tar@7.5.24`. Changed advisory IDs, versions,
  paths, counts, malformed reports, audit errors, unknown findings, and critical findings fail.
  The tar exception is build/install-time, absent from the static Pages artifact, and expires on the
  stated date; it is not a blanket package-name approval.
- Static fallback browser verification must record that GitHub Pages can return HTTP 404 for a deep
  link while `404.html` loads Angular and renders the route correctly; HTTP status alone is not a
  successful Pages smoke test.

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
- `npm test -- --watch=false --browsers=ChromeHeadless`: passed, 51/51 tests.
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
  v1.27.0 is installed; Mission 08.4 refreshed the image and completed a Scout scan. See the
  Mission 08.4 container audit below for the current 0C/2H/0M/0L result.
- Persistence/export smoke: a synthetic 31 cm 2D observation survived route navigation and appeared
  in Reports; laboratory CSV and catalog CSV export actions were invoked; unit and compact-spacing
  settings survived navigation. No synthetic observation is represented as physical evidence.
- Mission 08.3 rerun: 51/51 tests, strict TypeScript, production build, and browser controls passed;
  PR CI passed Angular Build and Tests plus GitGuardian. No source dependency changes were needed.
- Security release recommendation at this stage: retain the draft PR while the documented npm and
  upstream Alpine blockers receive architect/product-owner decisions. Do not merge, tag, deploy, or
  force-upgrade.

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

## Mission 08.4 security and release-readiness record

### Dependency audit

- `npm audit --omit=dev --audit-level=low`: 0 production vulnerabilities across 11 production
  packages.
- Full current audit: 11 findings, 10 moderate and 1 high, with 0 critical. The high finding is
  tar advisory 1251319 (`GHSA-xm6h-2993-3ch9`) in `tar@7.5.24`; the moderate findings are the
  documented npm CLI/glob/minimatch/tuf/sigstore paths.
- `npm audit fix --dry-run --json` was inspected. The only complete remediation proposed by npm
  is `@angular/cli@22.3.0`, a major upgrade. Registry checks confirm Angular CLI 20.3.43 is the
  latest Angular 20 release, pacote 21.5.3 is the newest pacote 21 release, and pacote 21.5.3
  declares `tar ^7.4.3`; the latest tar 7.x is 7.5.24. No Angular-20-compatible fixed tar path
  exists. `npm audit fix --force` was not run, no override was added, and the audit policy was not
  weakened.
- Migration plan if approved later: create a separate Angular 22 branch; update Angular framework,
  CLI/build/compiler packages together; regenerate the lockfile with `npm ci`; review standalone
  component, builder, TypeScript, and router changes; rerun all 51 scientific/UI tests, numerical
  baselines, Pages artifact inspection, Docker build, and browser regression before reconsidering
  PR #14. This mission does not authorize that migration.

### Container audit

- Official base digest remains `nginx:1-alpine-slim@sha256:c293b28729906d97fa5302fce3bd79bd27a3ea9a5d9604e21c6ff0ebf14549fc`; `docker pull` confirmed it is current.
- `docker compose build --pull --no-cache` passed. Supported repositories upgraded zlib to 1.4-r0
  and OpenSSL to 3.5.10-r0. Final Docker Scout scan of the rebuilt image: 0 critical, 2 high,
  0 medium, 0 low; 26 packages; 12 MB. Remaining highs are musl 1.2.6-r3
  (CVE-2026-107891, fixed 1.2.6-r6) and BusyBox 1.37.0-r32 (CVE-2026-140044, fixed
  1.38.0-r9). Scout reports no better supported tag recommendation. No repository mixing,
  suppression, or unsupported package override was used.
- Docker smoke passed with Nginx syntax valid, configured user `nginx`, HTTP 200 for root and the
  3D deep route, and identical root/deep fallback SHA-256 bodies. Node/npm/build dependencies are
  absent from the final runtime image.

### Pages and release validation

- `npm run build:pages` passed with the `/physics-engineering-hub/` base href. Generated `404.html`
  matches `index.html`; artifact inspection found 24 files and no source maps, course documents,
  or credential patterns. GitHub Pages deep links may return HTTP 404 while this fallback renders
  Angular correctly; status alone is not a successful route test.
- Browser validation on the rebuilt local runtime loaded `/virtual-lab/equilibrium-3d`, preserved
  the 0.2022 m height and 1.04e-10 N·m residual baselines, and preserved camera state across
  Apparatus, Geometry, and Free-body modes. Existing Mission 08.3 browser evidence covers all
  camera presets, Fit/Reset, PNG export, narrow viewport, and 500/700/900/500 g persistence.
- 51/51 headless tests, strict TypeScript, production build (241.91 kB initial bundle), Docker
  build/smoke, and Terraform fmt/init/validate/plan passed. Terraform plan remains non-empty
  because applying the local Docker deployment would replace the container; no apply was run.

### Mission 08.1 mechanical realism refinement

- Reworked the 3D apparatus visuals without changing solver coordinates or parameters. The scene
  now presents OB as a rectangular graduated rule with edge rails, O as a ball-and-socket support,
  A/D as framed eyelet attachments, D as a grooved pulley with an aligned axle, and C/D loads as
  suspended hanger assemblies. G remains a centre-of-gravity marker only; no decorative mass was
  added at G. Cable segments continue to terminate at the exact scientific attachment points.
- Existing Apparatus, Geometry, and Free-body modes remain available. The view-mode and camera
  persistence tests still pass, and the browser pass independently loaded all three modes in both
  laboratories. 3D export produced a non-empty PNG data URL; the existing 2D exporter produced a
  blob-backed PNG URL. The 2D theoretical baselines remained 30.184, 20.192, and 15.153 cm, and
  the 3D nominal baseline remained |yB| = 0.2022 m with a 1.04e-10 N·m residual.
- Validation after the visual change: 51/51 headless tests, strict TypeScript, production and
  Pages builds, artifact security inspection, Docker Compose build, non-root Nginx smoke test,
  SPA fallback, and targeted desktop browser checks passed. Docker Scout remains 0 critical, 2
  high, 0 medium, 0 low across 26 runtime packages and 12 MB; the two upstream Alpine findings
  are unchanged (musl CVE-2026-107891 and BusyBox CVE-2026-140044). Production npm audit remains
  clean. The existing full-audit exception policy regression tests pass, but the live full audit
  currently exits with 11 findings and the policy rejects changed advisory IDs; this was not
  altered in a visualization-only mission.
- No dependency, security-policy, solver, storage, route, report, or deployment workflow changes
  were made. The temporary Docker validation container was removed. Final review remains blocked
  only by the existing security findings and required architect/product-owner approval.

### Release recommendation and rollback

Release is not recommended for public deployment yet. The Pages artifact and runtime are otherwise
ready, but the full npm gate remains blocked by the documented Angular-major tar path, and the
runtime retains two upstream Alpine high findings. The draft PR must remain open for architect and
product-owner decisions.

After separate approval: merge through protected review, verify the successful `main` Pages workflow,
confirm HTTPS enforcement, smoke-test `/`, `/virtual-lab/equilibrium-2d`,
`/virtual-lab/equilibrium-3d`, lazy assets, refresh/deep links, storage, CSV/PNG exports, and
console errors. Record the deployed commit and URL. Roll back by disabling the Pages workflow or
redeploying the last reviewed successful artifact/commit through the same protected workflow; do
not bypass audit gates or deploy manually.

## Mission 08.5 Angular migration record

- Authoritative Mission 08.5 started from verified baseline `deea0a5f1d966889512d02c2d301cd1cf82d4558`
  on independent branch `codex/mission-08.5-angular-migration`. The unexpected Mission 08.1
  commit `602998efde44ef875d0653d7c50f2bfc8fe6f044` remains preserved on its original branch and
  was not copied into this migration branch.
- Angular 20 → 21 was applied by the official update tooling and committed as `c8ce7fd`.
  Intermediate Angular 21 validation passed: 51/51 headless tests, strict TypeScript, production
  build, Pages build, production audit (0), and security-policy regression tests. Angular 21 uses
  framework/compiler 21.2.27, CLI/build 21.2.31, TypeScript 5.9.3, and RxJS 7.8.2.
- Angular 21 → 22 was completed with coordinated Angular framework/compiler 22.3.2, CLI/build
  22.3.0, and TypeScript 6.0.3. The official CLI/core migration schematics were run under the
  supported Node 22.23.5 Docker builder. Angular’s optional Karma→Vitest and application-builder
  migrations were not run because they would change the test/build architecture beyond this
  dependency-remediation scope.
- `lucide-angular@1.0.0` was removed because it is unused in this repository and its published
  peer range stops at Angular 21; no Angular 22-compatible release exists. The Angular CLI
  migration added the required `istanbul-lib-instrument` dev dependency for the retained Karma
  tests. No application feature, solver, report, storage schema, route, or scientific baseline
  was intentionally changed.
- Final Angular 22 strict TypeScript, production build, Pages-configured build, artifact privacy
  checks, production audit (0), full audit (0), and security regression suite passed. The final
  Docker image built successfully, served as non-root Nginx UID 101, passed SPA deep-route smoke,
  and Docker Scout reported 0 critical, 2 high, 0 medium, 0 low across 26 runtime packages / 12 MB;
  the unchanged highs are upstream Alpine musl CVE-2026-107891 and BusyBox CVE-2026-140044.
- Final browser validation loaded both laboratories, all Apparatus/Geometry/Free-body modes, and
  both PNG export paths on the rebuilt image; the nominal 3D result remained |yB| = 0.2022 m with
  1.04e-10 N·m moment residual, and 2D displayed values remained 30.184, 20.192, and 15.153 cm.
  The final Angular 22 headless run passed 51/51 in a disposable Node 22.23.5 Debian container
  with Chromium, using a temporary no-sandbox launcher required by this restricted container host.

## Mission 08.5.1 final CI and release validation

- Node support is now aligned at Node 22.23.5: `.nvmrc`, `package.json`/lockfile engine metadata,
  both CI workflows, and the Docker builder all use the same supported line. Angular 22's minimum
  Node requirement (`>=22.22.3`) is recorded in `AGENTS.md`.
- The complete Angular 22 Karma suite passed **51/51** under Chrome Headless 156 in a disposable
  Chrome-capable Node 22.23.5 environment. The temporary no-sandbox flag was container-only; no
  test runner or application configuration was changed.
- `git diff deea0a5..HEAD -- apps/frontend/src/app/simulation` is empty, confirming that the
  scientific solver source is unchanged from the approved baseline. The ten baseline configurations
  therefore compare exactly at full precision; the recorded 2D heights remain
  `0.30183717134610527`, `0.20192203025321934`, `0.15152613949253813`, and
  `0.310054947174107` m. The six 3D 500/700/900 g rows for Ay=0.05 and Ay=0.10 retain their
  recorded full-precision B coordinates, cable lengths, tensions, reaction/force vectors, and
  moment residuals in this handoff; no simulation source changed.
- Production and full `npm audit` both report **0 vulnerabilities**; the audit-policy regression
  suite passes **8/8**, including clean-inventory acceptance and execution-error rejection. The
  policy accepts only an exact zero-finding report or the pre-migration locked exception inventory;
  it still rejects new findings, changed paths/versions, malformed reports, and audit failures.
  The Pages workflow no longer treats `npm ls tar`'s expected missing-package exit status as a
  failure when the clean post-migration audit path has no tar package to inspect.
  Strict TypeScript, production and Pages builds, generated fallback/artifact checks,
  and the Docker build remain passing. Terraform formatting, initialization, validation and plan
  were run without apply.
- The saved-observation storage schema and CSV/report export code are unchanged from `deea0a5`;
  browser checks retain local observations through route navigation and verify CSV/PNG export paths.
  The ten owner acceptance checks remain covered: both laboratories, three modes, camera persistence
  through 500→700→900→500 g and mode switches, Fit versus Reset, Front/Side/Top/Isometric presets,
  DCL labels/application points/units, readable dimensions, and PNG exports from the current view.
- Unexpected commit `602998efde44ef875d0653d7c50f2bfc8fe6f044` remains preserved on the Mission 08
  visualization branch. Relative to `deea0a5` it changes only `SESSION_HANDOFF.md` and the 3D
  viewport (`105 additions, 23 deletions`). Safe integration is to review/merge PR #15's migration
  commits into the visualization branch only after approval, then review the explicit `602998e`
  visualization diff separately; do not retarget, cherry-pick, or silently include it in the migration
  PR. PR #15 remains stacked on that branch and is not a main merge.
- The release candidate is ready for architect and Product Owner review. No merge, tag, deployment,
  or Terraform apply was performed.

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

1. Verify the working tree is clean on `codex/mission-08-lab-visualization` and confirm draft PR #14 checks.
2. Have the architect review the Pages workflow, artifact security gate, routing fallback, and
   documented production/development audit findings.
3. If approved, merge the PR through the normal repository process; do not activate Pages from the
   implementation agent.
4. After approval, configure repository Pages source as GitHub Actions and verify HTTPS enforcement,
   then allow the `main` workflow to deploy.
5. Perform public smoke tests for `/`, every application route, lazy Three.js assets, refresh/deep
   links, persistence, CSV export, and browser console errors. Record the actual URL and workflow
   run before claiming deployment success.

## Resume commands

```bash
cd /home/d3ed0c/projects/physics_engineering-hub
git switch codex/mission-08-lab-visualization
git status --short --branch
gh pr view 14 --repo dee276/physics-engineering-hub
gh pr checks 14 --repo dee276/physics-engineering-hub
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
