# Publishing the ShopPad website

## Current status (1 December 2026)

| Item | Status |
|---|---|
| Live website | **https://shoppad.store** (also https://www.shoppad.store) |
| Domain | `shoppad.store`, registered at Spaceship for one year (auto-renew off). DNS is on Cloudflare (free plan, nameservers `cory`/`mary.ns.cloudflare.com`) |
| Hosting | Cloudflare Pages, free plan, project `shoppad` (https://shoppad.pages.dev). Unlimited bandwidth, HTTPS certificate issued automatically |
| Backup copy | Firebase Hosting site `shoppad-website` in project `shoppad-f3d43`: https://shoppad-website.web.app |
| Domain email | `info@shoppad.store` forwards to the team Gmail through Cloudflare Email Routing (free) |
| ShopPad app | Not affected. It stays at https://shoppad-f3d43.web.app |
| Android APK | `releases/ShopPad.apk` in the GitHub repo, linked from the Demo section and the footer (https://github.com/bushra135/shoppad-website/raw/main/releases/ShopPad.apk) |

## Automatic deployment

Every push to `main` (for example **Commit** and **Sync/Push** in VS Code) runs `.github/workflows/deploy.yml` on GitHub Actions. It builds the site with the same two commands below and publishes `dist/` to the Cloudflare Pages project `shoppad`, so https://shoppad.store updates about a minute later. The URL, domain, DNS and email are never changed. Progress shows under the repository's **Actions** tab; a red ✗ means the live site kept the previous version.

The `shoppad` project was created by direct upload, and Cloudflare cannot attach a Git repository to such a project, which is why GitHub Actions does the deploy.

It needs one repository secret, `CLOUDFLARE_API_TOKEN` (**Settings → Secrets and variables → Actions**): a Cloudflare API token with only **Account → Cloudflare Pages → Edit**. If the token is revoked or expires, create a new one and replace the secret.

## Deploying by hand

From this folder:

```powershell
python tools/make_pages.py      # rebuild the five pages from index.html
python tools/build_site.py      # copy the public files into dist/
npx wrangler pages deploy dist --project-name shoppad --branch main
```

`build_site.py` uses the ignore list in `firebase.json`, so drafts, old videos, `video-output/` and the notes are never uploaded. Run the `wrangler` command from a folder without `wrangler.jsonc` (or move into `dist`) if wrangler complains about that file. Sign in once with `npx wrangler login`.

To refresh the Firebase backup as well: `firebase deploy --only hosting --project shoppad-f3d43`. That only touches the `shoppad-website` site, never the app.

## DNS records (Cloudflare → shoppad.store → DNS)

| Type | Name | Content | Purpose |
|---|---|---|---|
| CNAME (proxied) | `@` | `shoppad.pages.dev` | Website |
| CNAME (proxied) | `www` | `shoppad.pages.dev` | Website |
| MX ×3, TXT (SPF), TXT (DKIM) | `@` | added by Email Routing | `info@` forwarding |

**SSL/TLS → Edge Certificates → Always Use HTTPS** is on.

## Editing

- **Text:** every visible sentence is in `index.html`. After changing it, run `python tools/make_pages.py`. Do not edit the five generated pages by hand. English is in the tag text and `data-en`; Arabic is in `data-ar`. Change both.
- **Team, emails, LinkedIn, APK link, contact form address:** `siteConfig` at the top of `script.js`.
- **Look:** `styles.css`.
- **Cached files:** after changing `styles.css` or `script.js`, raise the `?v=` number in `index.html`, then run `make_pages.py`.

## Contact form

Messages go through FormSubmit (free) to `formEmail` (`info@shoppad.store`), which forwards to Gmail. The first message triggers a one-time activation email; click its link once. If AJAX fails, the form submits directly to FormSubmit. Activation errors are shown without clearing the fields. The receiving mailbox must be activated before delivery can work.

## Domain email

Cloudflare → shoppad.store → **Email → Email Routing → Routing rules**: `info@shoppad.store` → team Gmail. More addresses can be added there for free. Replies are sent from Gmail; to reply as `info@`, add it in Gmail under **Settings → Accounts → Send mail as** (needs an SMTP service, optional).

## Renewal

Auto-renew is off at Spaceship. Renew `shoppad.store` before 1 December 2027 if the site should stay online at this address.

## APK download

The APK is too large for Cloudflare Pages (25 MiB per file), so it lives in `releases/` in the GitHub repository and the site links to its raw GitHub URL. `releases/` is in the `firebase.json` ignore list, so it is never uploaded to the hosting. To publish a new build, replace `releases/ShopPad.apk` (same name, under 100 MB) and push.
