<!-- esasim: cover -->
![Text to Sound Generation](assets/cover.jpg)
<!-- /esasim: cover -->

<div align="center">

# Text to Sound Generation

**Describe a sound. Generate as many takes as you want. Listen to every one, keep the best, download the WAV or MP3.**

The **Sound Studio** takes you through three steps on a sunset-sky background: what it should sound like, where and how it is heard, how long and how many. Press **Generate**: an open audio diffusion model from Hugging Face runs on your own EsaSim worker, and every take lands in **Your sounds**, with its waveform, player, downloads and a record of what made it. The list keeps every take while the page is open, across runs.

![type](https://img.shields.io/badge/type-Generative%20Audio-blue) ![language](https://img.shields.io/badge/language-Python-3776AB) ![runs on](https://img.shields.io/badge/runs%20on-NVIDIA%20%7C%20CPU-6f42c1) ![models](https://img.shields.io/badge/models-Hugging%20Face-ffcc4d) ![output](https://img.shields.io/badge/output-WAV%20%7C%20MP3%20%7C%20CSV%20%7C%20JSON-178c8c) [![made with](https://img.shields.io/badge/made%20with-EsaSim-0b7285)](https://esacode.com/)

</div>

## Overview

Imagine you need **thunder rolling across a valley**, **a heavy door closing**, **footsteps in deep snow** or **rain on a car roof**. Instead of hunting through a sound library, describe it in your own words.

An audio diffusion model starts from noise and shapes it into a waveform guided by your description. The **seed** sets the starting noise: each seed gives a different take of the same idea, and the same seed with the same settings gives the same take again.

**One description → N seeded takes → WAV and MP3 files, each with a player, a waveform and its details.**

The model downloads from Hugging Face into the worker's cache on first use and runs on that machine; no hosted sound API is used. A normal Blueprint **Run** does not generate audio: only **Generate** in the Sound Studio does.

## The flow

### 1 · Generate and review sounds

[**Open the blueprint →**](https://esacode.com/app/projects/17/flows/57)

| Block | What it does |
|---|---|
| **START HERE · Sound Studio** | Three steps (the sound, the space, the takes), a gear for the model and fine settings, and **Generate**, which starts a run with those settings. A run screen follows it, with wavy rings around the logo. |
| **2 · Your sounds** | Every take made while the page is open, newest first: play, seek on the waveform, **MP3 / WAV** downloads, ⓘ details, 🗑 delete with Undo, **Save all**. |
| **1 · Generate sound variations** | Runs the chosen model and writes one WAV (with an MP3 copy) per seed, plus `sounds.csv` and `generation.json`. |

## The Sound Studio

1. **What should it sound like?** Describe the sound (what makes it, how it moves, how it ends), or click an idea: thunderstorm, ocean waves, forest at dawn, crackling fire, city traffic, spaceship engine, footsteps on gravel, creaking door, laser blasts, crowd cheering. **Enter** goes on.
2. **Where and how?** Where it is heard (close-up, small room, large hall, outdoors, underwater, far away), its **character** (field recording, cinematic, foley, lo-fi, retro game, slow and heavy, fast and sharp) and what to **leave out** (music, voices, background noise). The line under them shows exactly what the model reads.
3. **How long, how many?** The length (2 to 10 s; up to 47 s with Stable Audio Open) and the number of takes (1 to 8, one seed each).

The **gear** opens the model, first seed, steps, guidance, candidates and the negative prompt. **Generate** (or **Ctrl+Enter**) starts the run; the run screen shows loading, each take being generated, and the progress. After a run: **Change the space**, **New takes** (the same settings with the next seeds) or **Something else** (a new description, same space and takes).

## Your sounds

- A take arrives in the list when its run delivers it, and stays there while the page is open: a new run adds to the list.
- **Play** (or **Space** on a row), click or drag the waveform to seek, **←/→** to skip 2 s. While a take plays, the Studio's rings move with it.
- **ⓘ** shows the prompt, model, seed, length, sample rate, steps, guidance, candidates, time and device.
- **MP3 / WAV** download the take (`Sound_7_seed3.wav`); **🗑** (or **Del**) removes it from the list, with **Undo** for a few seconds.
- **Save all** gives every take and a `sounds.csv` of what made each, into a dataset or as one zip.

## The models

| Model | Hugging Face repository | Length | Best for | Licence |
|---|---|---|---|---|
| **AudioLDM 2** | [cvssp/audioldm2](https://huggingface.co/cvssp/audioldm2) | up to 10 s | General sound effects, the Studio's default | CC-BY-NC-SA 4.0 |
| **AudioLDM 2 Large** | [cvssp/audioldm2-large](https://huggingface.co/cvssp/audioldm2-large) | up to 10 s | Fuller, more detailed sounds | CC-BY-NC-SA 4.0 |
| **AudioLDM** | [cvssp/audioldm-l-full](https://huggingface.co/cvssp/audioldm-l-full) | up to 10 s | Fastest, also on a CPU | CC-BY-NC-SA 4.0 |
| **Stable Audio Open 1.0** | [stabilityai/stable-audio-open-1.0](https://huggingface.co/stabilityai/stable-audio-open-1.0) | up to 47 s | Long, 44.1 kHz stereo sounds (gated) | Stability AI Community |

AudioLDM and AudioLDM 2 make several **candidates** per take and keep the one closest to your words (CLAP ranking): 3 on a GPU, 1 on a CPU. Any compatible Diffusers repository can be set on the block (Model: Other).

## Where it runs

- **NVIDIA GPU:** used when PyTorch sees one (half precision): a few seconds per take.
- **CPU:** supported, with lighter settings (50 steps, one candidate): about a minute per take for AudioLDM, several for AudioLDM 2 or Stable Audio.
- **Cache:** the model is downloaded once into the worker's cache and reused.

## What you need

1. An EsaSim worker available to this project under **Compute**, preferably with an NVIDIA GPU.
2. Internet access the first time, for the Python packages and the model weights.
3. For **Stable Audio Open** (gated): accept its terms on Hugging Face and save your token in **Profile › Keys** (or in the generator block's Hugging Face token).

## What you get

- **WAV files** (16-bit PCM) named `sound_01_seed1.wav`, …, each with an **MP3** copy.
- **`sounds.csv`**: one row per take with its file, seed, prompt, model, length, sample rate, steps, guidance, candidates, time and device.
- **`generation.json`**: the model, prompt, seeds, settings, timing and package versions, to make the same takes again.

## Models, licensing and responsible use

The model weights come from their publishers on Hugging Face. **AudioLDM and AudioLDM 2 are non-commercial (CC-BY-NC-SA 4.0)**; Stable Audio Open is under the Stability AI Community licence. Check the model card and licence before using the sounds commercially, and do not use generated audio to impersonate a real person.

---

<sub>Built with EsaSim · Open-model audio generation · Local compute · Reproducible experiments</sub>

<!-- esasim: files of the project -->

---

An [EsaSim](https://esacode.com/) project of the workspace Gianluca De Novi's workspace (generative-audio).

### Blueprints in this repository

- [1 · Generate and review sounds](blueprints/1-generate-and-review-sounds.json) · 3 blocks · version 21

### Workspace blocks it uses

- [Sound Studio](blocks/ws-text-to-sound-studio) · version 7
- [Your sounds · listen, keep, delete](blocks/ws-your-sounds-listen-keep-delete) · version 1
- [Text to sound effects](blocks/ws-text-to-sound-effects) · version 11

### Assets

The files the project's views draw with (3D models, textures, sounds), in [assets/](assets/):

- [covers/323352e3-5f61-44af-9f37-2ce5deff5fa8.png](assets/covers/323352e3-5f61-44af-9f37-2ce5deff5fa8.png) · 209 KB
- [covers/cover.jpg](assets/covers/cover.jpg) · 30 KB
- [textures/esacode-logo.png](assets/textures/esacode-logo.png) · 25 KB

Keys pasted in blocks (secret settings) are not saved here, nor are the team and the results of runs.
