# AGENTS.md

This file is for coding agents working in `/Users/e.zaykov/Documents/trash/wfrp-shadcn-codex`.
It documents the current toolchain, validation commands, and repository conventions.

## Project Snapshot

- Framework: Next.js App Router (`next@16`)
- Language: TypeScript with `strict: true`
- UI: React 19 + shadcn-style components
- Styling: Tailwind CSS v4 via `app/globals.css`
- Theme handling: `next-themes`
- Package manager: npm
- Import alias: `@/*` -> repository root

## Agent Rule Files

- No `.cursor/rules/` directory was found.
- No `.cursorrules` file was found.
- No `.github/copilot-instructions.md` file was found.
- If any of those appear later, treat them as higher-priority instructions and update this file.

## Install / Run Commands

- Install dependencies:
  ```bash
  npm install
  ```
- Start the dev server:
  ```bash
  npm run dev
  ```
- Build production output:
  ```bash
  npm run build
  ```
- Start the production server:
  ```bash
  npm run start
  ```

## Lint / Format / Typecheck

- Lint:
  ```bash
  npm run lint
  ```
- Type-check:
  ```bash
  npm run typecheck
  ```
- Format TS / TSX files:
  ```bash
  npm run format
  ```

## Test Status

- There is no test runner configured right now.
- There is no `npm test` script.
- No Jest, Vitest, Playwright, or Cypress config is checked in.
- For now, validation is done with:
  - `npm run lint`
  - `npm run typecheck`
  - `npm run build`

## Running a Single Test

- Not currently available because no test framework is configured.
- If tests are added later, also add:
  - a top-level `npm test` script
  - a documented single-test command here
  - the required runner config files

## Required Verification

For non-trivial changes, run all of these before handing off:

```bash
npm run lint
npm run typecheck
npm run build
```

If one of them cannot run, say so clearly in your handoff.

## Repository Structure

- `app/`: routes, layout, and global CSS
- `components/`: reusable components
- `components/ui/`: shadcn-style primitives
- `hooks/`: client-side state hooks
- `lib/`: shared utilities and domain logic
- `lib/wfrp/`: WFRP types, data, and engine logic

## Imports

- Prefer absolute imports with `@/`.
- Group imports as:
  1. framework / external
  2. blank line
  3. internal `@/...`
- Prefer `import type` for type-only imports.
- Keep side-effect imports first when needed, e.g. `import "./globals.css"`.

## Formatting Rules

Prettier is the source of truth. Current settings:

- semicolons: no
- quotes: double
- trailing commas: `es5`
- tab width: 2 spaces
- print width: 80
- line endings: `lf`
- Tailwind class ordering: `prettier-plugin-tailwindcss`

Do not hand-format against Prettier output.

## TypeScript Guidelines

- Keep the codebase strictly typed.
- Avoid `any`; use explicit types, unions, generics, or `unknown` with narrowing.
- Put reusable domain shapes in `lib/wfrp/types.ts`.
- Prefer small pure functions for derived calculations.
- Keep state updates immutable.

## React / Next.js Guidelines

- Use server components by default.
- Add `"use client"` only when hooks, browser APIs, or event handlers are required.
- Keep UI state in hooks or feature-level containers, not in utility modules.
- Keep rule calculations out of JSX; put them in `lib/wfrp/engine/*`.
- Follow existing App Router patterns already used in the repo.

## Naming Conventions

- Components: PascalCase
- Hooks: `useSomething`
- Functions: camelCase
- Type aliases / interfaces: PascalCase
- Constants: UPPER_SNAKE_CASE for true constants
- File names: kebab-case for components, hooks, data, and engine modules

## Domain Modeling Guidance

- Keep WFRP rules data declarative.
- Treat `lib/wfrp/data/*` as source-of-truth rules data.
- Treat `lib/wfrp/engine/*` as pure derivation / calculation logic.
- Prefer typed maps and records over scattered conditionals.
- Do not bury rules logic inside presentation components.

## State and Persistence

- Preserve the current state-container approach in `hooks/use-character-builder.ts`.
- When adding fields, update both draft state and computed derivations.
- Keep `localStorage` parsing and persistence localized.
- Use defensive parsing for imported or persisted JSON.

## Styling Guidance

- Reuse `cn(...)` for class merging.
- Prefer existing `components/ui/*` primitives before adding custom markup.
- Preserve the existing “Old World dossier / parchment” visual direction.
- Keep layouts usable on both desktop and mobile.
- Avoid replacing intentional styling with a generic dashboard look.

## Error Handling

- Fail safely when reading JSON or persisted state.
- Prefer explicit fallbacks over crashes.
- Keep invalid states predictable and typed.
- Surface invalid user input clearly instead of silently corrupting state.

## Editing Guidance

- Make the smallest coherent change that solves the task.
- Do not rename or move files without a clear reason.
- Keep new patterns consistent with nearby code.
- Update this file if commands or conventions materially change.

## Before You Hand Off

- Re-read changed files for accidental formatting drift.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run build` for substantial UI or data-model changes.
- Summarize what changed, what you verified, and any remaining limitations.
