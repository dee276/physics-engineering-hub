# Frontend

This Angular 20 standalone application contains the Physics Engineering Hub V1 learning slice:
2D and 3D statics laboratories, guided problem solving, reports, concepts, training, settings,
sandbox, and deterministic TI-Nspire CAS scaffolding.

## Development server

```bash
npm ci
npm start
```

Open `http://localhost:4200/`. The application reloads when source files change.

## Build and tests

```bash
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

The production build lazy-loads the 2D and 3D laboratory routes. Tests cover the application
shell, vector/force math, 2D and 3D equilibrium solvers, independent 3D reference values,
measurement storage, experimental-analysis helpers, problem-solving calculations, and deterministic
report exports. The Karma server needs permission to bind localhost port 9876 in restricted
environments.

## Scientific boundaries

The engines are deterministic theoretical models, not physical validation or hardware interfaces.
Measurements are user observations stored locally by apparatus setup; no uncertainty or instrument
resolution is inferred. The 2D 50 g hanger option is explicitly provisional pending the original
ING150 protocol. The 3D finite angular search reports sampled-search failure separately from proven
geometric no-solution and documents its tangential-root limitation. TI-Nspire output is an
unverified copyable CAS scaffold.

See the repository [contributor guide](../../AGENTS.md) for architecture, release checks, and the
future roadmap.
