# Tours Search App

## Architecture

Layered UI client:

- `services/` — business logic: polling, retry, cache, aggregation, facades
- `components/` — primitives → composed (Combobox) → features
- `hooks/` — thin bridge between services and React state
- `store/` — UI-facing state only: status, criteria, results, error
- `models/` — typed domain models, isolate raw API from UI

## Run locally

Place `api.js` in the project root, then:

```bash
npm install
npm run dev      # http://localhost:5173
npm run test     # Vitest unit tests
npm run build    # TypeScript check + Vite build
```
