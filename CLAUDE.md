# sveltekit-template

TODO: describe the project in a sentence or two.

Stack: SvelteKit with Svelte 5, Tailwind CSS 4 and shadcn-svelte, Vitest for tests. Use the `shadcn-svelte` and `shadcn-svelte-chat` skills for UI work. Components are added with `pnpm dlx shadcn-svelte@latest add <name>` and live in `src/lib/components/ui`.

## Code comments

Comments describe only the code's current behavior. Do not mention tickets, issues, or PRs (no `#123`, "this ticket", "issue #45"), and do not narrate history or plans ("tracer bullet", "added in", "later", "not yet", "for now", "replaces the old X"). That context belongs in commit messages and PR descriptions. References to durable design docs, such as ADRs, are fine.

## Map and Spec issue titles

When creating a map or a spec, prefix the issue title with `Map:` or `Spec:`, respectively.

## Checks

- `pnpm lint`: prettier in check mode, then eslint (modifies nothing).
- `pnpm format`: prettier with writes.
- `pnpm check`: `svelte-kit sync` then `svelte-check` against `tsconfig.json`.
- `pnpm test`: a single Vitest run. `pnpm test:unit`: Vitest in watch mode (pass `-- --run` for a single run). Vitest has two projects: `client` runs `*.svelte.test.ts` files in Chromium through Vitest browser mode (Playwright is the browser provider), and `server` runs every other `*.test.ts` file in Node.
- `pnpm install` runs the `prepare` script, which installs the Husky pre-commit hook. The hook (`.husky/pre-commit`) runs `lint-staged` (`lint-staged.config.js`): on staged `.ts` and `.svelte` files, `eslint --fix` then `prettier --write`; on staged `.css`, `.html`, and `.json` files, `prettier --write`. Fixes are re-staged.
- `prepare` also registers `scripts/worktree-setup.sh` as a git `post-checkout` hook through git config (`hook.worktree-setup.*`), which every worktree shares. On a branch checkout it creates `.env` from `.env.example` (when the repo has one) and runs `pnpm install`, each only when missing, so a new `git worktree add` is ready to run checks.

CI (`.github/workflows/ci.yml`) runs `pnpm lint`, `pnpm check`, and `pnpm test`. The `test` job caches Playwright's Chromium in `~/.cache/ms-playwright`, keyed on the Playwright version in `pnpm-lock.yaml`. Node comes from `.nvmrc` and pnpm from the `packageManager` field in `package.json`.

## Agent skills

### Issue tracker

GitHub Issues in `shadowgate15/sveltekit-template`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
