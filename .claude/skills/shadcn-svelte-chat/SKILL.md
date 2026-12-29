---
name: shadcn-svelte-chat
description: Rules for building chat, messaging, and AI assistant UI with shadcn-svelte's chat components (MessageScroller, Message, Bubble, Attachment, Marker, Trace, CodeBlock). Use alongside the shadcn-svelte skill when building a chat thread, message list, streaming AI reply, tool-call or reasoning rows, prompt input, or any AI Elements pattern (Tool, Reasoning, Chain of Thought, Sources, Checkpoint, Confirmation) in a Svelte project with a components.json file.
user-invocable: false
---

# shadcn-svelte chat & messaging

Components for conversation and chat UI. Compose these instead of hand-rolling
bubbles, scroll containers, dividers, or attachment cards. Follow the
`shadcn-svelte` skill for everything else (imports, styling, forms, CLI).

Install: `npx shadcn-svelte@latest add message-scroller message bubble attachment marker trace code-block`

Every chat component is multi-part, so import it as a namespace from the
project's `ui` alias in `components.json` (examples use `$lib/components/ui`):

```svelte
<script lang="ts">
  import * as MessageScroller from "$lib/components/ui/message-scroller/index.js";
  import * as Message from "$lib/components/ui/message/index.js";
  import * as Bubble from "$lib/components/ui/bubble/index.js";
  import * as Trace from "$lib/components/ui/trace/index.js";
</script>
```

For each component's full API, read its page at
`https://shadcn-svelte.com/docs/components/<name>` and the AI Elements pages at
`https://shadcn-svelte.com/docs/ai-elements/<name>`.

## Critical rules

- **Chat UI composes the chat primitives.** Threads use `MessageScroller`, rows use `Message`, surfaces use `Bubble`. Never hand-rolled bubble `div`s or a raw scroll container.
- **`MessageScroller` owns scroll behavior.** Streaming follow, anchoring, and jump-to-latest (`MessageScroller.Button`) are built in. Don't write a stick-to-bottom `$effect`, a `ResizeObserver`, or `scrollTop` math.
- **Attachments use `Attachment`; system notes and dividers use `Marker`.** Not `Item` cards or `Separator` plus a label.
- **Assistant activity uses `Trace`.** Reasoning, tool calls, sources and steps are `Trace.Line`s in a `Trace.Root`, one `Trace.Root` per run of message parts. Behavior wraps the line: `Trace.Collapsible`, a dialog or sheet trigger, or a link. Not a hand-rolled `Collapsible` or a `Marker`.
- **Code and tool output use `CodeBlock`.** Never a hand-rolled `<pre>`.

---

## Scrollable threads use MessageScroller

A conversation that scrolls, follows new messages, restores position, or jumps
to a message uses `MessageScroller`. Don't build a raw overflow container with
manual scroll wiring, and don't reach for `ScrollArea`.

The parts nest in a fixed order. Every direct child of `MessageScroller.Content`
is wrapped in a `MessageScroller.Item` so the scroller can measure, anchor,
preserve position, track visibility, and jump to it. `MessageScroller.Button`
sits inside `MessageScroller.Root`, after the viewport. `MessageScroller.Root`
fills its parent, so put it in a height-constrained container.

**Incorrect:**

```svelte
<!-- Hand-rolled scroll container with manual stick-to-bottom logic. -->
<div bind:this={scrollEl} onscroll={handleScroll} class="flex-1 overflow-y-auto">
  <div class="flex flex-col gap-6 p-4">
    {#each messages as m (m.id)}
      <ChatMessage message={m} />
    {/each}
  </div>
</div>
```

**Correct:**

```svelte
<MessageScroller.Provider autoScroll>
  <MessageScroller.Root class="flex-1">
    <MessageScroller.Viewport>
      <MessageScroller.Content>
        {#each messages as message (message.id)}
          <MessageScroller.Item
            messageId={message.id}
            scrollAnchor={message.role === "user"}
          >
            <Message.Root align={message.role === "user" ? "end" : "start"}>
              <!-- message content -->
            </Message.Root>
          </MessageScroller.Item>
        {/each}
      </MessageScroller.Content>
    </MessageScroller.Viewport>
    <MessageScroller.Button />
  </MessageScroller.Root>
</MessageScroller.Provider>
```

---

## Message rows use Message

`Message.Root` lays out a single row: avatar, header, content, footer, with
alignment. Group consecutive rows from one sender with `Message.Group`. Don't
rebuild the row from flex divs.

`align="end"` is the current user's side; `align="start"` is everyone else.

```svelte
<Message.Root align="start">
  <Message.Avatar>
    <Avatar.Root>
      <Avatar.Image src={sender.avatar} alt={sender.name} />
      <Avatar.Fallback>{initials}</Avatar.Fallback>
    </Avatar.Root>
  </Message.Avatar>
  <Message.Content>
    <Message.Header>{sender.name}</Message.Header>
    <Bubble.Root>
      <Bubble.Content>{text}</Bubble.Content>
    </Bubble.Root>
    <Message.Footer>{time}</Message.Footer>
  </Message.Content>
</Message.Root>
```

---

## Message surfaces use Bubble

The colored message surface is `Bubble.Root` + `Bubble.Content`, never a styled
`div` with `bg-muted` / `bg-primary` and hand-managed corners.

- `variant`: `default`, `secondary`, `muted`, `tinted`, `outline`, `ghost`, `destructive`.
- `align`: `start` or `end` (matches the `Message.Root` side).

`Bubble.Reactions` renders the reaction cluster. `side` (`top` | `bottom`) and
`align` (`start` | `end`) position it against the bubble. Don't lay reactions
out with absolutely positioned `Badge`s.

**Incorrect:**

```svelte
<div class="w-fit rounded-2xl bg-primary px-3 py-2 text-primary-foreground">
  {text}
</div>
```

**Correct:**

```svelte
<Bubble.Root variant="default" align="end">
  <Bubble.Content>{text}</Bubble.Content>
  <Bubble.Reactions side="bottom" align="end">
    <Badge variant="secondary">👍 2</Badge>
  </Bubble.Reactions>
</Bubble.Root>
```

---

## Attachments use Attachment

File and image attachments use `Attachment`, not `Item` or a custom card. It
carries upload state, so wire `state` to the real status rather than rendering a
separate spinner.

- `state`: `idle`, `uploading`, `processing`, `error`, `done` (default). `uploading`
  and `processing` apply the `shimmer` animation to the title automatically.
- `size`: `default`, `sm`, `xs`. `orientation`: `horizontal`, `vertical`.
- Use `Attachment.Group` to lay out several attachments in a scrolling row.

```svelte
<Attachment.Root state="done">
  <Attachment.Media variant="icon">
    <FileTextIcon />
  </Attachment.Media>
  <Attachment.Content>
    <Attachment.Title>homepage-feedback.pdf</Attachment.Title>
    <Attachment.Description>PDF · 2.4 MB</Attachment.Description>
  </Attachment.Content>
  <Attachment.Actions>
    <Attachment.Action>
      <DownloadIcon />
    </Attachment.Action>
  </Attachment.Actions>
</Attachment.Root>
```

For an image, use `<Attachment.Media variant="image">` with an `img` child.

---

## System notes and dividers use Marker

Status lines ("Sarah joined the conversation"), date dividers ("Today"), and
labeled separators are `Marker`, not a `Separator` plus a centered span.

- `variant`: `default` (plain row), `separator` (centered label with rules on
  each side), `border` (bottom-bordered row).
- `Marker.Icon` holds a leading icon; `Marker.Content` holds the label.

**Incorrect:**

```svelte
<div class="flex items-center gap-3 py-2">
  <Separator class="flex-1" />
  <span class="text-xs text-muted-foreground">Today</span>
  <Separator class="flex-1" />
</div>
```

**Correct:**

```svelte
<Marker.Root variant="separator">
  <Marker.Content>Today</Marker.Content>
</Marker.Root>
```

---

## Assistant activity uses Trace

What the assistant did or is doing (reasoning, tool calls, chain of thought,
steps, sources, file reads) is a `Trace.Line` in a `Trace.Root`, not a
hand-rolled `Collapsible` or a `Marker`. One line reports one thing; it may have
detail.

- `Trace.Line` is always the line: a `Trace.Icon` and a `Trace.Title`, then an
  optional `Trace.Description` for a count, a duration or a diff stat. `status`
  goes on the `Trace.Line`. Never hand-roll a span for secondary text.
- Behavior wraps the line. To make a line do something, wrap it in that thing's
  trigger:
  - nothing to open: the `Trace.Line` alone;
  - expands: `Trace.Collapsible` > `Trace.CollapsibleTrigger` > `Trace.Line`,
    then `Trace.CollapsibleContent`. The trigger adds its own chevron;
  - link: `<a href>` > `Trace.Line`;
  - overlay: `<Sheet.Trigger>` > `Trace.Line` (`Dialog`, `Drawer` and
    `Popover` the same).
- Never make the line the trigger: no `child` snippet on a trigger that renders
  a `Trace.Line`. The trigger must stay a real button.
- A `Trace.CollapsibleTrigger` always has a `Trace.CollapsibleContent`. A tool
  row is a `Trace.Line` until its output arrives, then a `Trace.Collapsible`.
- Rows rendered from message parts go in one `Trace.Root` per run of parts. A
  text part or a pending approval ends the run. A heading for a run is plain
  text above it, or a collapsible summary row.
- A pending approval (`approval-requested`) is a prompt, not a row. Render it
  outside `Trace.Root` as an `Item.Root` with Approve and Deny in
  `Item.Actions`. See /docs/ai-elements/confirmation. Once answered, the tool
  part is a line again.
- A summary (sources, a task, a whole turn) is a `Trace.Collapsible` whose
  `Trace.CollapsibleContent` holds a `Trace.Root`. Set the parent line's status
  and title from its children yourself.
- `status` is `"running"`, `"error"` or `"pending"` (a plan step that has not
  started), or omitted. The words agree: Running, Ran, Failed to run. Never dim
  a line with `opacity-*`. Map SDK states yourself; never pass one through.
- Add a trailing `Trace.Icon` only for a link (arrow-up-right for a new tab,
  with sr-only " (opens in a new tab)" in the `Trace.Title`) or an overlay
  (chevron-right).
- Open state goes on `Trace.Collapsible`: `bind:open`, or `open` with
  `onOpenChange`. Rows start closed. To open a row while it streams and let the
  reader's click win, pass `open={open ?? running}` with
  `onOpenChange={(value) => (open = value)}`.
- Use `Marker` for notes and dividers between turns, not for activity.
- A checkpoint marks a turn the reader can return to. Render a separator
  `Marker` after that message, with a `Button` that sets
  `chat.messages = chat.messages.slice(0, index + 1)`. See
  /docs/ai-elements/checkpoint.
- A folder of files is nested `Collapsible`s, one folder per row, and a file is
  a `Button`. See /docs/ai-elements/file-tree. A single file the assistant read
  is still a `Trace.Line`.
- A person's turn is a `Message.Root` with `align="end"` and a `Bubble.Root`.
  The assistant's answer is a `Message.Root`. See /docs/ai-elements/message.
- A thread is those turns in `MessageScroller`. The person's turn is the
  `scrollAnchor`, and `autoScroll` follows the reply. See
  /docs/ai-elements/chat.
- A prompt is an `InputGroup`: a textarea, an attachment chip, and a submit
  button. See /docs/ai-elements/prompt-input.
- A suggestion is a `Button` that sends its label with
  `chat.sendMessage({ text })`. See /docs/ai-elements/suggestion.
- A model picker is a `DropdownMenu` with a `DropdownMenu.RadioGroup`, next to a
  second one for effort. Send the selected ids on `sendMessage` as `body.model`
  and `body.effort`. See /docs/ai-elements/model-selector.
- An inline citation is a `HoverCard` on a short `Button` in the sentence, from
  a `source-url` part. See /docs/ai-elements/inline-citation. A list of sources
  after the answer is still Sources.
- Context usage is a `HoverCard` with `Progress`, read from message metadata
  `usage`. The window size is the model's limit. See /docs/ai-elements/context.
- Asked for an AI Elements component such as Tool, Reasoning, Chain of Thought,
  Task, Plan, Sources or Subagent? It is a page built with Trace (for example
  /docs/ai-elements/tool). Install `trace` and copy the composition. Message is
  one turn (/docs/ai-elements/message). Chat is the thread in Message Scroller
  (/docs/ai-elements/chat). Checkpoint is a Marker
  (/docs/ai-elements/checkpoint). File Tree is nested Collapsibles
  (/docs/ai-elements/file-tree). Confirmation is an Item
  (/docs/ai-elements/confirmation). Prompt Input is an Input Group
  (/docs/ai-elements/prompt-input). Suggestion is a Button
  (/docs/ai-elements/suggestion). Model Selector is a Dropdown Menu
  (/docs/ai-elements/model-selector). Inline Citation is a Hover Card
  (/docs/ai-elements/inline-citation). Context is a Hover Card and Progress
  (/docs/ai-elements/context).

All `/docs/...` paths are on `https://shadcn-svelte.com`.

**Incorrect:**

```svelte
<script lang="ts">
  let open = $state(true);
</script>

<Collapsible.Root bind:open>
  <Collapsible.Trigger class="text-sm text-muted-foreground">
    {isStreaming ? "Thinking..." : "Thought for a few seconds"}
  </Collapsible.Trigger>
  <Collapsible.Content>{part.text}</Collapsible.Content>
</Collapsible.Root>
```

**Correct:**

```svelte
<Trace.Collapsible>
  <Trace.CollapsibleTrigger>
    <Trace.Line status={running ? "running" : undefined}>
      <Trace.Icon>
        <BrainIcon />
      </Trace.Icon>
      <Trace.Title>{running ? "Thinking" : "Thought"}</Trace.Title>
    </Trace.Line>
  </Trace.CollapsibleTrigger>
  <Trace.CollapsibleContent>{part.text}</Trace.CollapsibleContent>
</Trace.Collapsible>
```

**Incorrect:** a tool row whose output may not exist yet.

```svelte
<Trace.Collapsible>
  <Trace.CollapsibleTrigger>
    <Trace.Line {status}>…</Trace.Line>
  </Trace.CollapsibleTrigger>
  {#if output}
    <Trace.CollapsibleContent>{output}</Trace.CollapsibleContent>
  {/if}
</Trace.Collapsible>
```

**Correct:** a `Trace.Line` until there is something to open.

```svelte
<!-- tool-row.svelte -->
<script lang="ts">
  import type { Component } from "svelte";
  import * as Trace from "$lib/components/ui/trace/index.js";
  import * as CodeBlock from "$lib/components/ui/code-block/index.js";

  let {
    icon: Icon,
    title,
    status,
    output,
  }: {
    icon: Component;
    title: string;
    status?: "running" | "error";
    output?: string;
  } = $props();
</script>

{#snippet line()}
  <Trace.Line {status}>
    <Trace.Icon><Icon /></Trace.Icon>
    <Trace.Title>{title}</Trace.Title>
  </Trace.Line>
{/snippet}

{#if output === undefined}
  {@render line()}
{:else}
  <Trace.Collapsible>
    <Trace.CollapsibleTrigger>{@render line()}</Trace.CollapsibleTrigger>
    <Trace.CollapsibleContent>
      <CodeBlock.Root size="sm">
        <CodeBlock.Content wrap class="max-h-64" code={output} />
      </CodeBlock.Root>
    </Trace.CollapsibleContent>
  </Trace.Collapsible>
{/if}
```

**Incorrect:** the trigger renders as the line, so it is a span.

```svelte
<Sheet.Root>
  <Sheet.Trigger>
    {#snippet child({ props })}
      <Trace.Line {...props}>…</Trace.Line>
    {/snippet}
  </Sheet.Trigger>
</Sheet.Root>
```

**Correct:** the trigger stays a button and wraps the line.

```svelte
<Sheet.Root>
  <Sheet.Trigger>
    <Trace.Line>
      <Trace.Title>Searched the web for cache keys</Trace.Title>
      <Trace.Icon>
        <ChevronRightIcon />
      </Trace.Icon>
    </Trace.Line>
  </Sheet.Trigger>
  <Sheet.Content>…</Sheet.Content>
</Sheet.Root>
```

**Correct:** sources, each link wrapping its own line.

```svelte
<Trace.Collapsible>
  <Trace.CollapsibleTrigger>
    <Trace.Line>
      <Trace.Icon>
        <GlobeIcon />
      </Trace.Icon>
      <Trace.Title>Used {sources.length} sources</Trace.Title>
    </Trace.Line>
  </Trace.CollapsibleTrigger>
  <Trace.CollapsibleContent>
    <Trace.Root>
      {#each sources as source (source.url)}
        <a href={source.url} target="_blank" rel="noreferrer">
          <Trace.Line>
            <Trace.Icon>
              <GlobeIcon />
            </Trace.Icon>
            <Trace.Title>
              {source.title}
              <span class="sr-only"> (opens in a new tab)</span>
            </Trace.Title>
            <Trace.Icon>
              <ArrowUpRightIcon />
            </Trace.Icon>
          </Trace.Line>
        </a>
      {/each}
    </Trace.Root>
  </Trace.CollapsibleContent>
</Trace.Collapsible>
```

---

## Code and tool output use CodeBlock

Code, terminal output, tool input and output, logs, stack traces and diffs are
a `CodeBlock`, never a hand-rolled `<pre>`.

- `CodeBlock.Content` takes a `code` string, or `CodeBlock.Line` children. Add
  `wrap` for tool output and errors, `lineNumbers` for source, and a `max-h-*`
  class to cap the height.
- Errors use `variant="destructive"` on `CodeBlock.Root`. Don't recolor the block.
- For diffs and highlighted lines, render each line as a `CodeBlock.Line` with
  its own `code` and `variant="added"`, `"removed"` or `"highlighted"`.
- `CodeBlock.CopyButton` takes the text to copy as `value`.
- Output inside a Trace row is `size="sm"` with `wrap` and `max-h-64`, so long
  output wraps and scrolls inside the row. Docs, Markdown fences and chat
  answers use the default size.
- Header buttons go in `CodeBlock.Actions`. With no header, put
  `CodeBlock.Actions` directly in `CodeBlock.Root`; it floats and shows on hover.
- `code-block` installs `useHighlightedCode` (from the project's hooks alias,
  `use-highlighted-code.svelte.js`). For source code, pass getters:
  `useHighlightedCode(() => code, () => "ts")`, then map `lines.current` to
  `<CodeBlock.Line code={line} />`. Don't highlight tool output; pass the string.
- `startLine` numbers a snippet from the middle of a file.

**Incorrect:**

```svelte
<pre class="rounded-md bg-muted p-3 font-mono text-xs whitespace-pre-wrap">{output}</pre>
```

**Correct:**

```svelte
<CodeBlock.Root>
  <CodeBlock.Header>
    <CodeBlock.Title>Output</CodeBlock.Title>
    <CodeBlock.Actions>
      <CodeBlock.CopyButton value={output} />
    </CodeBlock.Actions>
  </CodeBlock.Header>
  <CodeBlock.Content wrap class="max-h-72" code={output} />
</CodeBlock.Root>
```

---

## Streaming, anchoring, and jump-to-latest are built in

`MessageScroller` handles the behavior that chat UIs usually reinvent. Don't
write a stick-to-bottom `$effect`, a `ResizeObserver`, or manual `scrollTop`
math.

- **Follow the live edge while streaming.** `MessageScroller.Provider` with
  `autoScroll` keeps the view pinned to new content and yields the moment the
  user scrolls up. Streaming token updates that grow the last message are
  followed automatically.
- **Anchor a turn.** `scrollAnchor` on a `MessageScroller.Item` marks the row to
  hold in view (typically the user's message that started the turn).
- **Jump to latest.** `MessageScroller.Button` appears when the user scrolls
  away and scrolls back on click. `direction="end"` (default) or
  `direction="start"`. It is a self-managing control, so don't gate it behind
  your own scroll-position state.
- **Open a saved transcript without a flash.** `defaultScrollPosition` on
  `MessageScroller.Provider` applies after mount. When it is `"end"` or
  `"last-anchor"`, the viewport has `data-pending-scroll` until that position is
  applied, and the styled viewport stays hidden. For `"end"` on first paint
  when SvelteKit server-renders the messages, add this inline script in the
  page, not in the primitive. Skip it for `"last-anchor"` and for
  client-fetched messages. Pass a `nonce` if you use a Content Security Policy.

```svelte
<script lang="ts">
  const scrollToEndScript = `(function () {
    var viewport = document.getElementById("messages")
    if (!viewport) {
      return
    }
    viewport.scrollTop = viewport.scrollHeight
    viewport.removeAttribute("data-pending-scroll")
  })()`;
</script>

<MessageScroller.Root>
  <MessageScroller.Viewport id="messages">
    <MessageScroller.Content><!-- transcript --></MessageScroller.Content>
  </MessageScroller.Viewport>
  {@html `<script>${scrollToEndScript}</script>`}
  <MessageScroller.Button />
</MessageScroller.Root>
```

For a "thinking…" indicator while the model generates, apply the `shimmer`
utility to text. It ships with the `shadcn-svelte` package CSS. Don't author a
custom keyframe animation.

---

## Escape hatch: the scroller hooks

For behavior the parts don't expose, read state from the hooks rather than
re-implementing the scroller. They are re-exported from the
`message-scroller` barrel and work in any component inside
`MessageScroller.Provider`:

- `useMessageScroller()` → `scrollToMessage`, `scrollToEnd`, `scrollToStart`.
  `scrollToMessage` targets the `messageId` on `MessageScroller.Item`.
- `useMessageScrollerVisibility()` → `currentAnchorId`, `visibleMessageIds`.
- `useMessageScrollerScrollable()` → which edges can still scroll (`start`,
  `end`). For styling, prefer the `data-scrollable` attribute.

They come from the auto-installed `@shadcn-svelte/primitives` dependency, so
there's nothing extra to install. Reach for them only when composition can't
express what you need.
