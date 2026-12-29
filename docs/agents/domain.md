# Domain Docs

How the engineering skills should consume this repo's domain documentation. This is a single-context repo: one glossary and one set of ADRs at the root.

## Before exploring, read these

- **`GLOSSARY.md`** at the root, the glossary of domain terms.
- **`docs/adr/`**: read ADRs that touch the area you're about to work in.

If any of these files don't exist, **proceed silently**. Don't flag their absence; don't suggest creating them upfront. The `/domain-modeling` skill creates them lazily when terms or decisions actually get resolved.

## File structure

```
/
├── GLOSSARY.md
└── docs/adr/
    ├── 0001-<decision>.md
    └── 0002-<decision>.md
```

## Edit the glossary in a worktree

Make glossary and ADR edits in a git worktree on its own branch, and commit them there as soon as each term or decision is resolved. Keep the main checkout clean on `main`, so a draft term never sits uncommitted there and collides with the same term arriving later on a feature branch.

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in `GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal: either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0007 (event-sourced orders), but worth reopening because…_
