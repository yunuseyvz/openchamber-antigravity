# Agent notes

An OpenChamber extension: an OpenCode plugin (`src/plugin`, built to `plugin/index.js`) and a host service for the
quota (`service/main.ts`, built to `service/main.js`). `bun run build` builds both, `bun run typecheck` checks types.
Build outputs are committed, because OpenChamber installs from Git without building: run the build before every commit
that touches `src`, `service` or the dependencies. CI rebuilds with the Bun version in `packageManager` and fails on a
difference. Users are offered an update only when `version` in `package.json` goes up.

## The line the code keeps with Google's terms

Section 6 of the [Antigravity terms](https://antigravity.google/terms) allows running the unmodified agy through its
supported interfaces (ACP, headless, as a tool or subagent) and configuring it through supported extension mechanisms
(custom agents, MCP servers, skills, rules, hooks, plugins, prompt extensions). It forbids using Antigravity's
credentials outside agy, repurposing agy as a raw model proxy for another agent loop, and sharing one plan between
people. So:

- An OpenCode request is one whole agy turn. The model reports `tools: false`; never hand it OpenCode's tool
  definitions or return tool calls for OpenCode to run.
- OpenChamber's tools reach agy only as an MCP server that agy calls itself (`bridge.ts`). OpenCode's own tools (read,
  edit, shell, …) are not bridged, and agy is never steered away from its own.
- Images are a tool (`antigravity_image`, `image.ts`) that runs a whole agy turn, which the terms allow by name ("calling
  it as a tool or subagent from another harness"). Do not offer agy as an OpenCode image model: that needs a local
  endpoint that looks like an image API, close to the "inference backend" the terms rule out.
- agy's sign-in stays inside agy: never read, copy or send it.

## agy facts that took effort to find (agy 1.5.28)

- `session/new` takes HTTP MCP servers (`mcpCapabilities.http`). agy does not keep them with the conversation, so
  `session/resume` and `session/load` pass them again.
- Text for agy's system prompt goes in `_meta.antigravity.systemPrompt.append` on `session/new`. `_meta.systemPrompt`
  and an MCP server's `instructions` never reach the model.
- MCP tools load on demand: agy reads `~/.gemini/antigravity-cli/mcp/<server>/<tool>.json`, then calls `call_mcp_tool`
  (ACP kind `execute`, `rawInput` `{ ServerName, ToolName, Arguments }`). A tool listed with
  `_meta: { "antigravity/alwaysLoad": true }` is called as `mcp_<server>_<tool>` (kind `other`), and its `rawInput` is
  only `{ toolSummary }`, never the arguments.
- In its default mode agy asks permission before every MCP call.
- An MCP call ends after 180 seconds, whatever progress the server reports. agy then closes the request and sends
  `notifications/cancelled`.
- agy first probes with `server/discover`, then falls back to `initialize` (protocol `2025-11-25`).

## agy images (agy 1.6.6)

- agy hands an image request to its `image-generator` subagent, whose `generate_image` takes a prompt, up to 3 image
  paths, a name and an aspect ratio, and no size. It asks no permission. The model is `gemini-nano-banana-3`.
- The file always lands in `~/.gemini/antigravity-cli/brain/<ACP session ID>/`, whatever path the prompt asks for. ACP
  reports it only as text in the answer, and `generated()` accepts only files in that folder.
- The subagent may try up to three times; the prompt asks for one attempt, which nothing enforces.
- 503 "No capacity available" comes and goes; the same call can work a minute later.

## Why agy gets no pages (OpenCode 2.5.1, OpenChamber 2.9.1)

OpenChamber's chat draws a finished `openchamber_render` page only from `metadata.openchamber.ok` on the call's record.
OpenCode keeps metadata only for calls it ran itself: a provider's `tool-result` reaches the record as content and
`native`, never as metadata, and the plugin API cannot add it. So `bridge.ts` leaves render out (`UNDRAWN`). Secret
cards draw from the running call's input and workflow cards from the output, so both work. OpenCode's built-in Claude
agent avoids the gap by returning each call for OpenCode to run, which the terms rule out for agy. Offer render again
once OpenChamber reads the outcome of a call a provider ran from its output.

## Debugging

`OPENCHAMBER_ANTIGRAVITY_DEBUG=/path/to/file.log` in OpenCode's environment logs discovery, turns, permission requests
and bridge calls. OpenCode 2.6.6 picked up a new build by itself. When it doesn't, restart it (OpenChamber's
`POST /api/config/reload`), which cuts off running sessions.
