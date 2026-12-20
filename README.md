# Procedural Cup Final

A procedural soccer match: random teams, live commentary and endless fixtures, as an installable, offline PWA.

Play it at <https://timelessp.github.io/soccer/>.

It used to live in [IdleGames](https://github.com/TimelessP/idlegames) as `soccer_match.html`, and moved here with its
commentator voices, so IdleGames no longer ships the 195 MB of Pocket TTS models.

## Commentators

The voice button cycles through: none, the browser's own voice, eSpeak, Piper (three voices), and Pocket TTS (C1, and
C2, a voice cloned from `assets/audio/commentator-sample-20s.wav`).

- `assets/vendor/tts/tts-wrapper.js` is the engine (a copy of the one IdleGames uses for `airmail.html`).
- Piper's browser build comes from `node_modules/piper-tts-web`; its voice model downloads from Hugging Face on first use.
- Pocket TTS models are in `assets/vendor/tts/pocket-tts/onnx/english_2026-04/`. They are not precached: the service
  worker keeps them once a Pocket commentator has spoken. Pocket loads onnxruntime-web from a CDN, so it needs the network.

## Build

Node 22 and npm 11 (for `allowScripts`), and Python 3.12 for the voice.

```sh
npm install
python -m venv .venv && .venv/bin/pip install -r requirements.txt
npm run build          # build:voice (the cloned voice embedding), then build:site
npm run serve          # build:site only, served on http://localhost:4174
```

`build:voice` turns the commentator sample into `voice-commentator.safetensors` with the Pocket TTS Mimi encoder.
Pushing to `main` builds and deploys to GitHub Pages (`.github/workflows/build-and-deploy.yml`).

## Shared origin

IdleGames is on the same origin (`timelessp.github.io`), so localStorage and Cache Storage are shared. The service
worker only touches caches named `Soccer-*`, and `pwa.js` keeps its keys under `soccer-*`. The game's saved state
(`soccer_match_state_v1`) carries over from IdleGames as it is.
