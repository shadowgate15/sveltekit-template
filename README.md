# sveltekit-template

<!-- template:start -->

A GitHub template for SvelteKit projects: Svelte 5, Tailwind CSS 4, shadcn-svelte, ESLint, Prettier, Husky with lint-staged, Vitest (browser and Node), GitHub Actions CI, monthly Dependabot updates, and docs and skills for coding agents.

## Start a project from this template

```sh
gh repo create <name> --template shadowgate15/sveltekit-template --private --clone
cd <name>
pnpm install
pnpm run init
```

If the clone comes up empty, GitHub was still copying the files: run `git pull origin main`.

`pnpm run init` (not `pnpm init`, which is a pnpm built-in) runs once. It reads the new repo's name from the `origin` remote, puts it in place of the template's, creates the issue labels the agent skills use, and removes this section, the template's `LICENSE` and itself. Review and commit the result, then fill in the `TODO` in `CLAUDE.md` and choose a license if the project needs one.

<!-- template:end -->

## Setup

Requirements: Node (see `.nvmrc`) and pnpm (pinned by `packageManager` in `package.json`, so `corepack enable` picks it up).

```sh
pnpm install                           # dependencies, plus the Husky pre-commit hook
pnpm exec playwright install chromium  # the browser the component tests run in
pnpm dev                               # start the dev server
```

## Checks

```sh
pnpm lint       # prettier --check + eslint
pnpm format     # prettier --write
pnpm check      # svelte-check
pnpm test       # Vitest, single run
pnpm test:unit  # Vitest, watch mode
```
