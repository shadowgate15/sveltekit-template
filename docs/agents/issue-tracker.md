# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues in `shadowgate15/sveltekit-template`. Use the `gh` CLI for all operations and pass `--repo shadowgate15/sveltekit-template`, so commands work from any directory, worktrees included.

## Conventions

- **Create an issue**: `gh issue create --repo shadowgate15/sveltekit-template --title "..." --body "..."`. Use a heredoc for multi-line bodies.
- **Read an issue**: `gh issue view <number> --repo shadowgate15/sveltekit-template --comments`, filtering comments by `jq` and also fetching labels.
- **List issues**: `gh issue list --repo shadowgate15/sveltekit-template --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with additional `--label` and `--state` filters as needed.
- **Comment on an issue**: `gh issue comment <number> --repo shadowgate15/sveltekit-template --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --repo shadowgate15/sveltekit-template --add-label "..."` / `--remove-label "..."`
- **Close**: `gh issue close <number> --repo shadowgate15/sveltekit-template --comment "..."`

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Set to `yes` if external PRs should be treated as feature requests; `/triage` reads this flag.)_

## When a skill says "publish to the issue tracker"

Create a GitHub issue in `shadowgate15/sveltekit-template`.

## When a skill says "fetch the relevant ticket"

Run `gh issue view <number> --repo shadowgate15/sveltekit-template --comments`.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single issue with **child** issues as tickets. Every `gh` call passes `--repo shadowgate15/sveltekit-template`.

- **Map**: a single issue labelled `wayfinder:map`, holding the Notes / Decisions-so-far / Fog body. `gh issue create --repo shadowgate15/sveltekit-template --label wayfinder:map`.
- **Child ticket**: an issue linked to the map as a GitHub sub-issue (`gh api` on the sub-issues endpoint). Where sub-issues aren't enabled, add the child to a task list in the map body and put `Part of #<map>` at the top of the child body. Labels: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Once claimed, the ticket is assigned to the driving dev.
- **Blocking**: GitHub's **native issue dependencies**, the canonical, UI-visible representation. Add an edge with `gh api --method POST repos/shadowgate15/sveltekit-template/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, where `<blocker-db-id>` is the blocker's numeric **database id** (`gh api repos/shadowgate15/sveltekit-template/issues/<n> --jq .id`, _not_ the `#number` or `node_id`). GitHub reports `issue_dependencies_summary.blocked_by` (open blockers only, the live gate). Where dependencies aren't available, fall back to a `Blocked by: #<n>, #<n>` line at the top of the child body. A ticket is unblocked when every blocker is closed.
- **Frontier query**: list the map's open children (`gh issue list --repo shadowgate15/sveltekit-template --state open`, scoped to the map's sub-issues / task list), drop any with an open blocker (`issue_dependencies_summary.blocked_by > 0`, or an open issue in the `Blocked by` line) or an assignee; first in map order wins.
- **Claim**: `gh issue edit <n> --repo shadowgate15/sveltekit-template --add-assignee @me`, the session's first write.
- **Resolve**: `gh issue comment <n> --repo shadowgate15/sveltekit-template --body "<answer>"`, then `gh issue close <n> --repo shadowgate15/sveltekit-template`, then append a context pointer (gist + link) to the map's Decisions-so-far.
