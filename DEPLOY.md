# Publishing the ShopPad website

## Current status (30 November 2026)

| Item | Status |
|---|---|
| Live website | **https://shoppad-website.web.app** (HTTPS, permanent address, no expiry) |
| Hosting | Firebase Hosting, free Spark plan. Site `shoppad-website` inside the Firebase project `shoppad-f3d43` |
| Account owner | The Google account bushraal7amri@gmail.com, the same one that owns the ShopPad app |
| ShopPad app | Not affected. It stays at https://shoppad-f3d43.web.app (a separate Hosting site) |
| Custom domain | Not bought yet. Buying one costs money and needs approval |
| Domain email | Not set up yet, because it needs the domain first |
| Android APK | Not published. `apkUrl` in `script.js` is empty, so the download buttons are hidden |

The free plan includes about 10 GB of storage and 360 MB of downloads a day. A full play of the demo video uses about 25 MB. If traffic ever grows past that, upgrade to the Blaze plan (pay as you go) or move to Cloudflare Pages.

## Redeploying after a change

The config is already in this folder (`firebase.json` and `.firebaserc`). From this folder, run:

```powershell
firebase deploy --only hosting
```

This publishes to the same address. It only touches the `shoppad-website` site and never the app. `firebase.json` lists the files that are not uploaded: drafts, the old video versions, `downloads/`, `video-output/`, and the Markdown notes.

If Firebase asks you to sign in again, run `firebase login` once.

## Editing

- **Text:** every visible sentence is in `index.html`. After changing it, run `python tools/make_pages.py` to rebuild `about.html`, `solutions.html`, `features.html`, `demo.html` and `contact.html` from it. Do not edit those five files by hand. English is the text between the tags and in `data-en`; Arabic is in `data-ar`. Change both.
- **Team, emails, LinkedIn, APK link, contact form address:** these are in `siteConfig` at the top of `script.js`.
- **Look:** `styles.css`. New rules are added at the end of the file.
- **Cached files:** after changing `styles.css` or `script.js`, raise the `?v=` number in `index.html` (then run `python tools/make_pages.py`) so visitors get the new file.

## Contact form

Messages are sent through FormSubmit (free) to `formEmail` in `script.js`. The first message triggers a one-time activation email to that inbox. Click the link in it once. If sending fails, the visitor's email app opens with the message ready.

## Custom domain (after approval)

1. Buy the domain, for example from Cloudflare Registrar or Namecheap (about USD 10–15 a year for `.com`).
2. In the Firebase console, go to **Hosting → shoppad-website → Add custom domain**. Add the TXT and A records it shows at the domain's DNS. Firebase issues the HTTPS certificate automatically.

## Domain email (after the domain exists)

1. Sign up for Zoho Mail's **Forever Free** plan (up to 5 mailboxes, send and receive) and add the domain.
2. Add Zoho's TXT, MX, SPF and DKIM records at the domain's DNS, then create `hello@<domain>`.
3. In `script.js`, set `contactEmail` and `formEmail` to that address and redeploy.

## APK download (optional)

Firebase's free download allowance is too small for an 82 MB file. Publish `ShopPad.apk` as a GitHub Release, put the download link in `apkUrl` in `script.js`, and redeploy.
