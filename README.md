# ShopPad website

A static, responsive English/Arabic marketing website for ShopPad. Its Demo section plays `assets/shoppad-demo-narrated.mp4` (1:29), a walkthrough using genuine screens captured from the existing Flutter app. The English voice-over is embedded in the MP4 itself (it was built from `shoppad-demo-site.mp4` + `shoppad-demo-voice.mp3`), so sound always stays in sync. The video shows a poster (`assets/shoppad-demo-poster.jpg`) and starts with sound when the visitor clicks "Watch the demo". Changing the website language does not replace the video.

## Local preview

From this folder, run:

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). The site has no package installation or build step. Stop the local server with Ctrl+C.

Open [logo-concepts.html](logo-concepts.html) to compare the app-blue version of the current mark with an optional simplified logo concept.

## Team section

The "Team" section and its menu link stay hidden until team members are added. Fill in `team`, `supervisorEn`/`supervisorAr` and `universityEn`/`universityAr` at the top of `script.js`; the section, avatars (initials) and the menu link then appear automatically in both languages.

## Before launch

- Replace `contactEmail` and `linkedinUrl` in `script.js` with verified ShopPad business links. While they are empty, the email and LinkedIn rows are hidden from the Contact section. The current form opens the visitor's email application; it is not a hosted message-delivery service. A real submission service requires an explicitly selected and configured provider or backend.
- Review the demo screenshots and English voice-over, and provide an Arabic voice-over if one is required. The current Arabic option is subtitles only.
- Confirm ShopPad's public website domain and any official company, team, location, privacy or legal details before publishing.

The current email and LinkedIn text are clearly marked placeholders. No domain is purchased, and this website has not been deployed.
