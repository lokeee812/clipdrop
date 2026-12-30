# Clipdrop — TikTok Link Companion

A Next.js 15 + TypeScript application that validates TikTok links and requests the official TikTok oEmbed endpoint for a public preview.

## Important limitation

This project does **not** claim to download arbitrary TikTok MP4 files or Photo Mode images. TikTok's public Display/oEmbed APIs are for displaying metadata and embeds; they do not expose a universal original-media download endpoint. The app deliberately does not scrape private endpoints, strip watermarks, bypass creator settings, or fetch arbitrary URLs.

For media the creator allows to be saved, use TikTok's own Save video / Save photo controls. For a creator's own account, use TikTok's official export/download options where available.

## Run locally

Requirements: Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Included

- Responsive dark/light UI
- Paste button and drag/drop link input
- Server-side URL validation (HTTPS + TikTok host allowlist)
- Fixed-host TikTok oEmbed request with timeout and response size guard
- Safe embed URL extraction
- Recent link history stored locally in the browser
- Clear error states
- No arbitrary media proxy or user-controlled outbound fetch (SSRF-safe design)

## API

`POST /api/resolve`

Body:

```json
{ "url": "https://www.tiktok.com/@creator/video/1234567890" }
```

Returns `{ "preview": ... }` or `{ "error": "..." }`.

## Before production

- Add rate limiting (e.g. Redis/Upstash) and abuse monitoring.
- Add a privacy policy and terms of use.
- Configure a restrictive Content Security Policy and frame-src for TikTok's official player.
- Add deployment environment and domain.
- Test against TikTok's current oEmbed behavior; TikTok may change availability by region or post type.
- Do not add a media downloader unless you have an authorized source/API and rights to distribute the files.
