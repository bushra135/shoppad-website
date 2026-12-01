# ShopPad website

A static, responsive English/Arabic website for ShopPad. `index.html` holds every section (Home, About, Team, Solutions, Features, Inside the app, Demo, Contact) and is the only page to edit. `python tools/make_pages.py` builds the separate pages `about.html`, `solutions.html`, `features.html`, `demo.html` and `contact.html` from it. `?lang=ar` opens it in Arabic. The Demo section plays `assets/shoppad-demo-narrated.mp4` (1:29), a walkthrough using genuine screens captured from the existing Flutter app. The English voice-over is embedded in the MP4 itself (it was built from `shoppad-demo-site.mp4` + `shoppad-demo-voice.mp3`), so sound always stays in sync. The video shows a poster (`assets/shoppad-demo-poster.jpg`) and starts with sound when the visitor clicks "Watch the demo". Changing the website language does not replace the video.

Optional subtitles (Off / English / العربية) sit under the video. The cues live in `subtitles.js` (English transcript of the narration plus an Arabic translation, timed to the narration's pauses) and are drawn by `script.js`, so they also work when `index.html` is opened straight from disk. Standard WebVTT copies are in `assets/shoppad-demo-narrated-en.vtt` and `-ar.vtt` for use on other platforms such as YouTube.

Note: Python's built-in `http.server` does not support byte-range requests, so seeking inside the video may jump back to the start in that local preview. Opening `index.html` directly, or any normal web host, seeks correctly.

## Local preview

From this folder, run:

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). The site has no package installation or build step. Stop the local server with Ctrl+C.

Open [logo-concepts.html](logo-concepts.html) to compare the app-blue version of the current mark with an optional simplified logo concept.

## Team section

The "Team" section and its menu link stay hidden until team members are added. Fill in `team`, `supervisorEn`/`supervisorAr` and `universityEn`/`universityAr` at the top of `script.js`; the section, avatars (initials) and the menu link then appear automatically in both languages.

The live web app (https://shoppad-f3d43.web.app/) is linked from the header, the hero, the Demo page and the footer. The Android download link comes from `apkUrl` in `script.js`. The contact form sends messages through FormSubmit to `formEmail`. The first message triggers a one-time activation email, and the form falls back to the visitor's email app if sending fails. See [DEPLOY.md](DEPLOY.md) for hosting, the domain, the domain email and redeploying. Each team member's `email` and `linkedin` in `script.js` appear as small buttons on their team card.

## Before launch

- `contactEmail` and `formEmail` currently use a personal Gmail address (set in `script.js`). Once the domain email exists, replace both with it (for example `hello@<domain>`). The Contact page lists every team member with an `email` or `linkedin`.
- Review the demo screenshots and English voice-over, and provide an Arabic voice-over if one is required. The current Arabic option is subtitles only.
- Confirm ShopPad's public website domain and any official company, team, location, privacy or legal details before publishing.

The website is live at https://shoppad-website.web.app (Firebase Hosting, free plan). A custom domain is pending: a free one is being requested through the GitHub Student Developer Pack.
