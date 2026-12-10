# Antigravity for OpenChamber

Google Antigravity in OpenChamber's model picker. Your own `agy` CLI runs every turn with its own tools, and it can
use OpenChamber's tools as well: remembering things, keeping project notes, starting sessions on other models.

No custom OpenCode build is involved. The extension adds an OpenCode plugin and a small local service, and both run
your locally installed, unmodified `agy`.

## What you get

- **Models.** The models your Antigravity account offers, with their effort levels (low to xhigh), under
  *Google Antigravity* in the picker.
- **Chat.** agy's answer, its reasoning and its steps (read, write, edit, shell, search, web) appear as OpenCode's own
  tool records, with diffs and command output.
- **OpenChamber's tools.** agy gets OpenChamber's tools for memory, project notes and todos, notifications, sessions
  and worktrees, workflows, secrets, schedules, and the terminal and browser panels. Pages are the exception (see
  Limits): agy shows data and asks questions with UI blocks in its reply.
- **Approvals.** When agy asks before a step, OpenChamber asks you under your OpenCode permission rules, and agy gets a
  one-time answer. OpenChamber's tools follow the same rules.
- **Usage.** Your Antigravity quota, with its weekly limit and reset, under Settings → Usage, in the header and in Work
  Status.

## Setup

1. Install the [Antigravity CLI](https://antigravity.google/download) and sign in once: run `agy` in a terminal.
2. Build the extension: `bun install && bun run build`.
3. In OpenChamber, add this folder under **Settings → Extensions** and allow it.

The models show up within a few seconds. The list is cached for a day, so a new account or plan appears after the next
refresh or an OpenCode restart.

## How it works

```
OpenChamber → OpenCode → plugin model ──ACP──▶ agy acp (your CLI, your sign-in) → Antigravity
                              │                       │
                              └── local MCP server ◀──┘ agy calls OpenChamber's tools
```

**Turns.** Every request OpenCode makes to an Antigravity model is one whole agy turn. agy runs its own loop and its
own tools, and the turn comes back as a single answer that always ends, so OpenCode never runs a tool on agy's behalf.
Each chat keeps one `agy acp` session, and a turn sends only what agy has not seen yet: your new message, plus what other
models said in between if you switched. When agy cannot continue a session (a new chat, an edited history, a
compaction), it starts fresh, with the project instructions and up to 32 KB of the earlier conversation as context.

**OpenChamber's tools.** When agy opens a chat's session, the plugin hands it a small MCP server on `127.0.0.1`, with a
token of its own for each agy process. agy calls the tools itself, through its own MCP support. Each call runs the tool
OpenChamber registered in OpenCode, for the chat it came from and under that chat's permission rules, and shows up as
OpenChamber's own record. That way secret cards and workflow approvals appear in the chat as usual. Tools used
directly in a chat (secrets, workflows) are loaded up front; agy loads the others when it first needs them.

**Housekeeping.** The agy session survives an OpenCode restart, and an idle agy process stops after ten minutes. Chat
titles are made from your first message, so naming a chat never starts agy. A failed turn is not retried, because it
may already have run commands.

If your OpenCode has Antigravity built in ([anomalyco/opencode#68406](https://github.com/anomalyco/opencode/pull/68406)
or a later release), the plugin steps back and lets the built-in provider serve the models.

## Limits

- **No pages yet.** OpenChamber draws a page from details that OpenCode keeps only for tool calls it ran itself, and
  agy runs its calls itself. Until OpenChamber can draw a page without them, agy doesn't get the page tool.
- **Three minutes per tool call.** agy ends any MCP call after three minutes. A secret card has to be filled in within
  that time, so agy is told to ask in its reply when you might be away.
- **agy decides what it asks about.** OpenCode checks every request agy makes and denies actions it has no matching
  permission for. Steps agy takes without asking follow agy's own permission preset (`agy`, then `/permissions`).
  Nothing sandboxes the agy process.
- **One turn at a time.** A message you send while agy is working waits until the turn ends or you stop it.
- **Fresh starts.** Changes to instruction files or skills reach agy when it next starts a chat fresh.
- **A young API.** OpenCode's plugin API is still young, and an OpenCode update may need a plugin update.

## Terms

Section 6 of the [Antigravity terms](https://antigravity.google/terms) and the
[FAQ](https://antigravity.google/docs/faq/) allow running the unmodified Antigravity harness through its supported
interfaces, "such as wrapping it with a third-party user interface (e.g., via agent client protocol), calling it as a
tool or subagent from another harness, … or configuring it through supported customization and extension mechanisms
(such as custom agents, MCP servers, skills, rules, hooks, plugins, or supported prompt extensions)". This extension:

- starts your locally installed, unmodified `agy acp` and `agy usage`;
- never reads, copies or sends Antigravity credentials, so the sign-in stays with the CLI;
- gives agy OpenChamber's tools only as an MCP server and a system prompt addition. agy keeps its own loop and tools,
  and OpenCode never asks agy for one step at a time or runs a step for it;
- serves one person. Don't share an OpenChamber instance that runs it, since that would share your plan.

You are responsible for how you use your own account.

## Troubleshooting

Set `OPENCHAMBER_ANTIGRAVITY_DEBUG=/path/to/file.log` in OpenCode's environment for a log of model discovery, turns,
permission requests and tool calls. `OPENCHAMBER_ANTIGRAVITY_AGY` points the plugin at another `agy` binary.

A new build takes effect when OpenCode restarts.

## Credits

Most of the ACP code (tool mapping, permission checks, conversation handoff, model variants) is ported from
[anomalyco/opencode#68406](https://github.com/anomalyco/opencode/pull/68406) (MIT).
