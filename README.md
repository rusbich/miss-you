# Miss You ❤️

Minimal Android home-screen widget for two people.

- Tap anywhere on the widget to add a heart without opening an app.
- A batch is sent to the existing Cloudflare Worker 5 seconds after the last tap (best effort, with Android alarm fallback).
- Show both **sent** and **received** counts.
- Telegram notifications are sent by the Worker, not by Android.
- No tokens or API keys are committed to GitHub. Enter the existing Cloudflare `API_KEY` into the app after installation.

**Backend:** `https://miss-you.rusbich3.workers.dev`  
**Android identity:** `1275595137`. Partner identity: `5742283407`.

## Build an APK

Go to **Actions → Build Android APK**, or push a commit to `main`. Download the `miss-you-debug-apk` artifact, unzip it and install `app-debug.apk` on your Android device.

The debug APK is intended for personal installation and is not published to Google Play.

## First use

1. Install and open Miss You.
2. Enter the **API_KEY** from Cloudflare Worker → Settings → Variables and Secrets (not the Telegram bot token).
3. Tap **Save & sync**.
4. Long-press the home screen → Widgets → Miss You → add the widget.

The API key is stored in the application's private Android preferences. Don't put it in this public repository.

## Limitations

The on-screen counter updates immediately after local taps. Network sending is debounced by 5 seconds while Android keeps the process alive. Battery restrictions may delay background/alarm delivery; a periodic network job provides a backup. Received-count refresh is best-effort (roughly every 15 minutes or upon Android/widget update), not instant.

**Important:** The current Cloudflare Worker v2 does not support request idempotency, so an ambiguous network failure/retry can theoretically count a batch twice. The server should eventually be upgraded with unique batch IDs for exactly-once processing.

For iPhone, a separate Scriptable widget can use the same `/stats` and `/miss` endpoints. Native iOS widget taps do not behave the same way as Android.
