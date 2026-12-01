cat > README.md <<'EOF'

# Physics Engineering Hub

An interactive scientific computing and engineering
platform for physics education, simulation,
visualization and problem solving.

## Core features

- Interactive 2D and 3D physics laboratories
- Step-by-step problem solving
- Free-body diagram visualization
- Scientific computing engines
- TI-Nspire calculator integration
- Experimental data analysis

## Current technology stack

- Angular and TypeScript
- Three.js (current generic 3D viewport)
- SCSS and Angular Router/Forms
- Docker and Docker Compose (configuration present; runtime requires Docker)
- Terraform with the Docker provider (local configuration)
- GitHub Actions

### Future stack, not currently implemented

Python/FastAPI, NumPy/SciPy/SymPy, and C++/WebAssembly are roadmap options only. Do not assume
backend services or native/WASM computation exist until they are added and tested.

## Documentation

- Contributor architecture and scientific constraints: [AGENTS.md](AGENTS.md)
- Frontend commands and Angular notes: [apps/frontend/README.md](apps/frontend/README.md)

## Roadmap

- V1.0: Statics laboratory
- V2.0: Dynamics and kinematics
- V3.0: Waves and vibrations
- V4.0: Electromagnetism
- V5.0: Thermodynamics and fluid mechanics
- V6.0: Astrophysics
- V7.0: Modern and quantum physics

## Status

Under active development.
EOF
