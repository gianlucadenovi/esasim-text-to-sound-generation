# Your sounds · listen, keep, delete

Every sound take made while the page is open, newest first and kept across runs: play, seek on the waveform, MP3/WAV downloads, what made it, trash with Undo, Save all

Wire the Text to sound effects block's Generated WAV files into Sounds, MP3 copies into MP3, Generation details into Table, Generation manifest into Manifest and its Live telemetry into Live. Each take is copied into the browser as soon as its run delivers it, so a new run adds its takes to the list instead of replacing it. Play (or Space on a row), click or drag the waveform to seek, download the MP3 or WAV, see the prompt and settings with the info button, delete with the trash (or Del), with Undo. Save all gives every take and a sounds.csv, into a dataset or as one zip. While a take plays its sound moves the Sound Studio's rings.

An [EsaSim](https://esacode.com/) blueprint block: a view that draws in the browser, in JavaScript (`frontend.js`, `function render(ctx)`).

| | |
|---|---|
| Block | `ws-your-sounds-listen-keep-delete` · version 1 |
| Workspace | Gianluca De Novi's workspace |
| Author | Gianluca De Novi |

## Inputs

| Port | Type | Description |
|---|---|---|
| `sounds` Sounds | Files (wav) | Several connections. Optional. |
| `mp3` MP3 | Files (mp3) | Several connections. Optional. |
| `table` Table | Table (csv) | Several connections. Optional. |
| `manifest` Manifest | Files (json) | Several connections. Optional. |
| `live` Live | Stream | The Live telemetry of Text to sound effects: the take being made Several connections. Optional. |

## Settings

| Key | Type | Default | Description |
|---|---|---|---|
| `volume` Volume | number | `80` |  |

## Use it in EsaSim

In a workspace, open **Projects > Blocks > New block**, choose this kind of block, copy the ports and settings above and paste the code; or ask an AI assistant connected to EsaSim (MCP) to create it from this folder.
