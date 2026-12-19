# NYAYA AI – Free Public Webpage & Download Site

This static webpage works **100% free** on **GitHub Pages** (no Vercel, no credit card, and no $25 Google Play fee). All links use relative paths so it also works on Netlify, Cloudflare Pages, or any subpath.

## 1. Publish Free on GitHub Pages (2 minutes)

1. Push this repository to GitHub (`.github/workflows/deploy-pages.yml` is already included).
2. In your GitHub repo, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Open **Actions → Deploy Public Webpage to GitHub Pages → Run workflow** (or push any change inside `website/`).
5. Your live HTTPS link will appear there:
   `https://<your-username>.github.io/<repo-name>/`

Anyone with that link can open NYAYA AI on Android or iPhone and tap **INSTALL NYAYA AI APP** right from the browser (PWA — no APK needed).

## 2. Optional: Free Signed Android APK Download Through the Same Webpage

If you also want a downloadable `.apk` file linked from the **Release Details** button (still **free** — no Play Store needed):

1. Create a release keystore locally once:
   ```bash
   keytool -genkey -v -keystore upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
   base64 -w 0 upload-keystore.jks > keystore.b64
   ```
2. In GitHub repo **Settings → Secrets and variables → Actions**, add:
   - `KEYSTORE_BASE64` (contents of `keystore.b64`)
   - `STORE_PASSWORD`
   - `KEY_PASSWORD`
   - *(optional)* `GOOGLE_SERVICES_JSON` (contents of `app/google-services.json`)
3. Run **Actions → Build & Publish Signed Android Release APK** (tag `v1.0.0`).
4. Copy the published APK URL from your GitHub **Releases** tab and the SHA-256 value from `app-release.apk.sha256` into `website/config.js`:
   - `apkDownloadUrl`: `"https://github.com/<user>/<repo>/releases/download/v1.0.0/app-release.apk"`
   - `isSignedRelease`: `true`
   - `apkSha256`: `"<sha256>"`
5. Push `website/config.js` — GitHub Pages updates automatically and the download button serves your signed APK directly!

> **Never commit** `upload-keystore.jks`, `keystore.b64`, or passwords to GitHub.
