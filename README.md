# Time To Thrive

Clean, standalone rebuild of the **Time To Thrive** funnel with two routes:

- `/` — Mobile-first 9:16 interactive video quiz (`01-quiz-videos/`, `02-audio/01_bgm.mp3`, achievement & blessing pop-ups).
- `/offer` — Personalized offer page with vertical 9:16 VSL player, two "Seeds of Faith" plan sections (`$27`, `$47`, `$77`, `$100`), product overview, 7-day guarantee, recent winners, unlocked prosperity portals, warning box, and clean footer.

## Configuration

Edit `src/config.js` to customize:

- `plan27Url`, `plan47Url`, `plan77Url`, `plan100Url` (UTMs and query params are preserved and appended automatically)
- `metaPixelId` and `utmifyPixelId` (optional; disabled when empty)
- `vturbEmbedHtml` (optional; uses local `/time-to-thrive-assets/04-vsl/01_vsl_offer_720p.mp4` when empty)
- `brandName`, `companyDetails`, `supportEmail`, and `legalLinks`

## Local Development

```sh
npm install
npm run dev
```

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/52e5cb52-cd8d-4a31-9d35-ca9e33ee5f0f).
