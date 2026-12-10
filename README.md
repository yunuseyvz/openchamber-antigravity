# Antigravity for OpenChamber

Google Antigravity models in OpenChamber's normal model picker, with no custom OpenCode build. Pick
**Google Antigravity → Gemini 4 Hydrogen** (low, medium, high or xhigh) like any other model; your own
`agy` CLI runs the turn.

- **Model picker**: the models your Antigravity account offers, with Antigravity's logo.
- **Chat**: agy's answer, its reasoning, and its steps (read, write, edit, shell, search, web) as OpenCode's
  own tool records, with diffs and command output.
- **Approvals**: when agy asks before a step, OpenChamber's normal approval prompt asks you, under your
  OpenCode permission rules. agy gets a one-time answer.
- **Usage**: your Antigravity quota (weekly limit and reset) under Settings → Usage, in the header and in
  Work Status.

## Setup

1. Install the Antigravity CLI and sign in once: run `agy` in a terminal.
2. Build: `bun install && bun run build`.
3. Add this folder in **Settings → Extensions** and allow it: an OpenCode plugin and a local service that
   runs `agy`.

The models appear within a few seconds. The list is cached for a day; a new account or plan shows after the
next refresh or an OpenCode restart.

## How it works

The extension ships an OpenCode plugin. It registers the `antigravity` provider and a model whose every
request is one **whole agy turn**:

```
OpenChamber → OpenCode (stock) → plugin model → agy acp (your CLI, your sign-in) → Antigravity
```

- Each OpenCode chat keeps one `agy acp` session. A turn sends only what agy has not seen: your new message,
  plus what other models said in between when you switched. agy runs its own loop and its own tools, and
  the turn comes back as one answer that always ends, so OpenCode never runs a tool on agy's behalf.
- When agy cannot continue its session (a new chat, an edit to the history, a compaction), it starts fresh
  with OpenCode's project instructions and the earlier conversation (up to 32 KB) as context.
- The agy session survives an OpenCode restart (`session/resume`); an idle process stops after ten minutes.
- Chat titles are made from your first message, so naming a chat never starts agy. A compaction asks agy
  for the summary, then the next turn starts agy fresh from it.
- A failed agy turn is not retried, because it may already have run commands.
- With OpenCode builds that have Antigravity built in (pull request #68406, or a later release), the plugin
  steps back and the built-in provider serves the models.

Most of the ACP code (tool mapping, permission checks, conversation handoff, model variants) is ported
from [anomalyco/opencode#68406](https://github.com/anomalyco/opencode/pull/68406) (MIT).

## Limits

- **agy decides what it asks about.** OpenCode checks every request agy sends, and denies actions it has
  no matching permission for. What agy does without asking follows agy's own permission preset (`agy`,
  then `/permissions`). Nothing sandboxes the agy process.
- A message you send while agy is working waits until the turn ends or you stop it.
- Changes to instruction files or skills reach agy when it starts a chat fresh.
- OpenCode's plugin API is still young; an OpenCode update may need a plugin update.

## Terms

Section 6 of the [Antigravity terms](https://antigravity.google/terms) and the
[FAQ](https://antigravity.google/docs/faq/) allow running the unmodified Antigravity harness through its
supported interfaces, "such as wrapping it with a third-party user interface (e.g., via agent client
protocol), calling it as a tool or subagent from another harness". This extension:

- starts your locally installed, unmodified `agy acp` and `agy usage`;
- never reads, copies or sends Antigravity credentials; the sign-in stays with the CLI;
- never offers OpenCode's tools to agy, so agy is never a raw model inside another agent loop;
- serves one person: do not share an OpenChamber instance that runs it, since that would share your plan.

You are responsible for how you use your own account.

## Troubleshooting

Set `OPENCHAMBER_ANTIGRAVITY_DEBUG=/path/to/file.log` in OpenCode's environment for a log of discovery,
turns and permission requests. `OPENCHAMBER_ANTIGRAVITY_AGY` points the plugin at another `agy` binary.
