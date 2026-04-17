# AI Voice Emotion Demo

YouTube Shorts demo app:
microphone recording -> prosody emotion analysis with **Hume** -> top 3 emotions + short narration + voiceover.

License: [MIT](LICENSE).

## Demo

![Voice Emotion Detector](documentation/demo.png)

## Run

1. `cp .env.example .env`
2. Set required `HUME_API_KEY`
3. Choose language mode with `LANGUAGE=en` or `LANGUAGE=ru`
4. Optional: add `OPENAI_API_KEY` for generated narration and OpenAI TTS
5. `npm install`
6. `npm start`
7. Open `http://localhost:3000`

Microphone access requires `localhost` or HTTPS.

## Language modes

- `LANGUAGE=ru` for Russian YouTube demo.
- `LANGUAGE=en` for portfolio/demo in English.
- The same backend supports both modes:
  - UI labels
  - emotion display labels
  - narration templates
  - OpenAI prompt language
  - fallback voice direction text

## Project structure

| Path | Purpose |
|------|---------|
| `server.js` | app bootstrap, static files, routes |
| `src/i18n/` | centralized localization (EN + RU) |
| `src/routes/` | API routes |
| `src/services/` | business logic |
| `src/middleware/` | upload/error middleware |
| `src/constants/` | limits and shared constants |
| `src/util/` | helpers |
| `public/` | frontend (`index.html`, CSS, JS) |
| `documentation/` | README assets (e.g. demo screenshot) |
