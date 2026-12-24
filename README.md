# The Sacred Test

Static **TIME TO FLOURISH** quiz funnel served through this Lovable TanStack Start project.

- `/` — quiz homepage (`index.html`)
- `/thrive/` — same quiz page
- `/thrive/seed/` — VSL / Seed of Faith offer page
- `/ttf-privacy` and `/ttf-terms` — legal pages as downloaded
- `/thrive/media/` — local images, quiz videos, audio, and the self-hosted VSL

The VSL plays from `/thrive/media/seed/vsl.mp4` with a local player. Third-party trackers and UTM/click-id forwarding are removed. Checkout destinations stay on Digistore24. TanStack Start still builds the app; `src/server.ts` returns the downloaded HTML for those routes so Lovable can publish the static site.

## Local Development

```sh
npm install
npm run dev
```

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/52e5cb52-cd8d-4a31-9d35-ca9e33ee5f0f).
