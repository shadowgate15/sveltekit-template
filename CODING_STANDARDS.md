# Coding standards

Judgement calls to apply when reviewing a diff. Formatting and lint rules are enforced by `pnpm lint` and are not repeated here.

- **Domain terms.** Name identifiers, types and UI text with the terms in `GLOSSARY.md`, not the aliases it lists under _Avoid_.
- **Seams, not module mocks.** Pass external dependencies such as SDK clients, id generators, clocks and timers in as parameters; tests supply fakes instead of using `vi.mock`. Browser globals such as `fetch` and `EventSource` may be stubbed with `vi.stubGlobal`.
- **Unknown errors.** Turn a caught `unknown` into text with `errorMessage()` from `#lib/errors.js` rather than casting it to read `.message`.
- **Comments.** Comments describe the code's current behavior only: no issue or PR references, and no history or plans ("added in", "for now", "later"). References to durable design docs, such as ADRs, are fine.
