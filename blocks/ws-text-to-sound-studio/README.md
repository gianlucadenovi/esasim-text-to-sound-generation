# Sound Studio

Three steps to sound effects: what it sounds like, where and how (space, character, what to leave out), how long and how many; a gear for the model; Generate starts a run and follows it with wavy ring

Wire the Live telemetry of the Text to sound effects block (node id generate) into Live progress. Step 1: the sound, with example ideas. Step 2: where it is heard, its character and what to leave out, added to your words (the line under them shows what the model reads). Step 3: the length (up to 10 s, or 47 s with Stable Audio Open) and how many takes (one seed each). The gear opens the model, first seed, steps, guidance, candidates and what to avoid. Generate starts a run with these settings for that run only. After a run: Change the space, New takes (the next seeds) or Something else. The view stays as it is when a run starts. The EsaSim logo comes from the project's assets (textures/esacode-logo.png).

An [EsaSim](https://esacode.com/) blueprint block: a view that draws in the browser, in JavaScript (`frontend.js`, `function render(ctx)`).

| | |
|---|---|
| Block | `ws-text-to-sound-studio` · version 6 |
| Workspace | Gianluca De Novi's workspace |
| Author | Gianluca De Novi |

## Inputs

| Port | Type | Description |
|---|---|---|
| `status` Live progress | Live telemetry | Several connections. Optional. |

## Settings

| Key | Type | Default | Description |
|---|---|---|---|
| `gen_node` Text to sound node id | text | `"generate"` |  |

## Use it in EsaSim

In a workspace, open **Projects > Blocks > New block**, choose this kind of block, copy the ports and settings above and paste the code; or ask an AI assistant connected to EsaSim (MCP) to create it from this folder.
