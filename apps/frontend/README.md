# Frontend

The current frontend is an Angular 20 standalone application. The implemented product slice is
the ING150 2D static-equilibrium laboratory; other routed screens remain intentionally scoped or
placeholder until their domain requirements are supplied.

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.3.43.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

CI runs `npm test -- --watch=false --browsers=ChromeHeadless`. The Karma server needs permission
to bind localhost port 9876. Tests cover the application shell, vector/force math, equilibrium
solver, experimental-analysis helpers, measurement storage, and deterministic report exports.

## Scientific boundaries

The solver uses an idealized three-force model. Measurements are user observations stored locally
by apparatus setup; no uncertainty or instrument resolution is inferred. The 50 g hanger option is
an unverified convention pending the original ING150 lab protocol. See the repository
[contributor guide](../../AGENTS.md) for architecture and roadmap constraints.

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
