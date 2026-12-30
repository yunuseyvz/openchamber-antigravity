<p align="center"><img src="assets/readme/banner.png" alt="Antigravity for OpenChamber" width="100%"></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3b82f6" alt="License: MIT"></a>
  <a href="https://github.com/openchamber/openchamber"><img src="https://img.shields.io/badge/OpenChamber-2.9%2B-555" alt="OpenChamber 2.9 or later"></a>
  <img src="https://img.shields.io/badge/OpenCode-2.x-555" alt="OpenCode 2.x">
  <a href="https://antigravity.google/download"><img src="https://img.shields.io/badge/agy-1.5.28-8ab4f8" alt="Tested with agy 1.5.28"></a>
</p>

Google Antigravity models in OpenChamber's model picker. Each turn runs in your own `agy` CLI, with agy's tools and
agy's sign-in. agy can also call OpenChamber's tools, such as memory, project todos, sessions and workflows.

## Setup

1. Install the [Antigravity CLI](https://antigravity.google/download) and sign in with `agy login`, on the machine
   OpenChamber runs on.
2. In OpenChamber, open Settings → Extensions, add this URL and allow what it asks for:

   ```
   https://github.com/yunuseyvz/openchamber-antigravity.git
   ```

The models appear under Google Antigravity a few seconds later. The model list refreshes every hour. OpenChamber offers
new versions of the extension in Settings → Extensions.

If no models appear, agy is missing or signed out. `agy login --status` tells you which account it uses, and the
Antigravity entry under Settings → Usage shows the reason. The models follow within half a minute of signing in.

![The model picker filtered to Google Antigravity](assets/readme/model-picker.png)

Your Antigravity quota shows under Settings → Usage, in the header and in Work Status.

![Antigravity usage in OpenChamber's settings](assets/readme/usage.png)

## Images

Chats with other models get an `antigravity_image` tool. Ask for an image with Antigravity or Nano Banana, and agy
generates it on your plan. The tool can edit up to three images, set an aspect ratio and save to a path in your project.
Antigravity chats use agy's own image tool.

## How it works

```
OpenChamber → OpenCode → plugin model ──ACP──▶ agy acp (your CLI, your sign-in) → Antigravity
                              │                       │
                              └── local MCP server ◀──┘ agy calls OpenChamber's tools
```

A request to an Antigravity model is one whole agy turn. agy runs its own loop and its own tools, and the turn comes
back as a single answer, so OpenCode never runs a step for agy. Each chat keeps one `agy acp` session and sends it only
the messages it hasn't seen.

The plugin also starts an MCP server on `127.0.0.1` for each agy process. A call to it runs the tool OpenChamber
registered in OpenCode, for that chat and under its permission rules, and appears in the chat as OpenChamber's own
record. When agy asks before a step, OpenChamber asks you under the same rules.

An image request is a separate agy turn in an empty folder. agy calls its own image generator, and the plugin copies the
finished file to where the chat wants it.

## Limits

- agy makes images of about 1K pixels and has no setting for 2K or 4K. Users report a separate image quota that
  `agy usage` doesn't show.
- agy has no page tool. OpenChamber draws a page from details OpenCode keeps only for calls it ran itself, so agy
  shows data and asks questions with UI blocks in its reply.
- agy ends every MCP call after three minutes, so a secret card has to be filled in within that time.
- Steps agy takes without asking follow agy's own permission preset (`agy`, then `/permissions`). Nothing sandboxes the
  agy process.
- A message sent while agy works waits until the turn ends.
- Changes to instruction files or skills reach agy the next time it starts a chat fresh.
- Probably more stuff which I didn't notice yet.

## Development

```bash
bun install
bun run build       # writes plugin/index.js and service/main.js
bun run typecheck
```

Add your clone as a folder under Settings → Extensions to run it from there. The built files are committed because
OpenChamber installs extensions without building them, and a GitHub Action checks that they match the source. Bump
`version` in `package.json` to ship an update.

## Terms

Section 6 of the [Antigravity terms](https://antigravity.google/terms) allows running the unmodified agy through its
supported interfaces and extending it with MCP servers and prompt additions. This extension starts your installed
`agy acp` and `agy usage`, never reads or sends your Antigravity credentials, and gives agy OpenChamber's tools only as
an MCP server.

By the terms, and by what several Google employees have said on Twitter, this should be fine to use. It is still at
your own risk.

