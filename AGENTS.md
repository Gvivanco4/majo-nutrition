# Repository Guidelines

## Project Structure & Module Organization
- `src/` contains the app code, organized by feature and layer (examples: `src/app/`, `src/pages/`, `src/steps/`, `src/wizard/`, `src/domain/`, `src/infrastructure/`, `src/utils/`).
- UI assets live in `src/assets/` and `public/`; global styles are in `src/index.css` (Tailwind entry point).
- Build output is generated into `dist/` (also the Netlify publish directory).

## Build, Test, and Development Commands
- `npm install`: install dependencies.
- `npm run dev`: start the Vite dev server with HMR.
- `npm run build`: type-check and produce a production build in `dist/`.
- `npm run lint`: run ESLint over the repo.
- `npm run preview`: serve the production build locally.

## Coding Style & Naming Conventions
- React + Vite with `.jsx` entry points (e.g., `src/main.jsx`).
- Use 2-space indentation and match the local file’s quote/semicolon style; ESLint enforces baseline rules.
- Name React components in PascalCase (files and exports like `NutriWizardPage.jsx`).
- Prefer camelCase for variables/functions and `useX` naming for hooks.

## Testing Guidelines
- No automated test runner is configured yet. For new tests, co-locate them with modules and use `*.test.jsx` naming.
- Until a test script exists, rely on `npm run lint` and `npm run build` for validation.

## Commit & Pull Request Guidelines
- Current history uses short, imperative-style summaries (e.g., “Completed Ingredient Database”). Keep messages single-line and descriptive.
- PRs should include a concise summary, key changes, and UI screenshots when visual changes are involved. Link related issues when applicable.

## Configuration & Deployment Notes
- Netlify is configured via `netlify.toml` to run `npm run build` and publish `dist/`.
- No `.env` files are present; add root-level `.env` files only when required and document new variables.
