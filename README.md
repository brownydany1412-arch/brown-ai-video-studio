# BROWN AI VIDEO STUDIO — Phase 1

A mobile-friendly, installable Progressive Web App (PWA) for creating and managing AI-video briefs. It is designed to be operated from an Android phone.

## What works in Phase 1

- Mobile-responsive studio dashboard.
- Video prompt editor and prompt-structure helper.
- Image/video reference selection (file names are stored in project briefs; files are not uploaded or permanently stored).
- Video format, duration, style and audio settings.
- Character library with editable recurring character descriptions.
- Local project gallery.
- Export project briefs as JSON.
- Local browser storage and PWA offline caching when hosted over HTTPS.
- Model-server URL settings and a basic reachability test.

## What Phase 1 does not do yet

**It does not render AI videos.** The Prepare generation request button saves a real project brief locally and exports it. A compatible model server and a model-specific workflow adapter are required before the app can submit jobs and retrieve rendered videos. The settings screen is a connection placeholder, not a completed ComfyUI video adapter. This is intentional: it does not fake generation or pretend a saved brief is a video.

## Easiest Android-only setup: GitHub Pages

You can publish this as a private or public static website using GitHub. GitHub Pages generally requires a repository configured for Pages; private-repository Pages availability depends on your GitHub plan.

1. On your Android phone, open `https://github.com` in Chrome and sign in or create an account.
2. Create a new repository named `brown-ai-video-studio`.
3. Download and unzip this project on your phone. If your phone does not unzip ZIP files, use a trusted archive app.
4. In the repository, choose **Add file → Upload files** and upload `index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `sw.js`, and `README.md` from the project folder. Commit the upload.
5. Open repository **Settings → Pages**.
6. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
7. Wait for GitHub Pages to publish. Open the URL GitHub shows.
8. In Chrome, use the three-dot menu → **Add to Home screen** (or **Install app**, if shown).

The app stores your project data in the browser on that device. Browser data can be cleared by Android storage cleanup or by clearing Chrome site data. Export important project briefs regularly.

## Alternative: run locally with Android

If you prefer local hosting, install Termux from its official F-Droid or GitHub distribution, then run:

```bash
pkg update
pkg install python
termux-setup-storage
cd /sdcard/Download/brown_ai_video_studio
python -m http.server 8080
```

Open `http://127.0.0.1:8080` in Chrome. Service-worker installation may require HTTPS or localhost; localhost is treated as a secure context by modern browsers.

## Phase 2 architecture

Recommended next steps:
1. Select an open-weight video model whose licence and hardware requirements fit the project.
2. Provision a compatible GPU runtime (free tiers are limited and may disconnect; paid GPU time is usage-based).
3. Deploy a backend API that accepts a validated project brief and reference uploads.
4. Build a model-specific workflow adapter (for example, a ComfyUI workflow JSON with the exact nodes required by the selected model).
5. Add job status polling, output preview and secure download handling.
6. Keep secrets on the backend; never put provider keys in `app.js` or public browser code.

## Privacy and security

- Do not upload private images to a public repository.
- Do not store API keys in the app's browser settings.
- Use HTTPS for hosted use.
- The app has no analytics and makes no upload requests in Phase 1. Google Fonts are requested by the stylesheet when online; remove the `@import` line in `styles.css` if you want to avoid that external request.
