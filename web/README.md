# NYAYA AI – Independent Full-Stack Web App (React + TS + Node.js + Cloud Run PWA)

Complete independent rebuild of **NYAYA AI – Your Pocket Advocate** using React, TypeScript, Vite, Node.js (Express), `@google/genai`, Firebase Auth, Cloud Firestore, Firebase Storage, and Progressive Web App (PWA) support — deployable directly to **Google Cloud Run** with zero dependency on Google AI Studio.

> The existing native Android app (`app/`) remains completely untouched in the repository root.

## Local Development

```bash
cd web
cp .env.example .env
# Fill GEMINI_API_KEY (server-only) and VITE_FIREBASE_* (public web app config)
npm run install:all
npm run dev:server   # Terminal 1 -> http://localhost:8080
npm run dev:client   # Terminal 2 -> http://localhost:5173 (proxies /api -> 8080)
```

## Production Build

```bash
cd web
npm run build
npm start            # Serves built React PWA + /api/* on PORT (default 8080)
```

## Deploy to Google Cloud Run (Public HTTPS, No AI Studio Login Required)

1. Store `GEMINI_API_KEY` in **Google Cloud Secret Manager** (`GEMINI_API_KEY`).
2. Add your Cloud Run domain to **Firebase Console → Authentication → Settings → Authorized domains**.
3. Deploy Firestore & Storage rules from the repository root:
   - `firestore.rules` (strict per-user owner isolation)
   - `storage.rules` (owner-only, 10 MB max, PDF/DOCX/TXT/Image allowlist)
4. Deploy with `gcloud`:

```bash
gcloud run deploy nyaya-ai-web \
  --source web \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest \
  --set-env-vars NODE_ENV=production,REQUIRE_AUTH_FOR_AI=true,ALLOWED_ORIGINS=https://<YOUR-CLOUD-RUN-URL>,FIREBASE_PROJECT_ID=gen-lang-client-0816465130,FIREBASE_DATABASE_ID=ai-studio-android-nyayaai-585cb5d1-b748-411d-aff8-8db617c452c2,FIREBASE_STORAGE_BUCKET=gen-lang-client-0816465130.firebasestorage.app \
  --set-build-env-vars VITE_FIREBASE_API_KEY=...,VITE_FIREBASE_AUTH_DOMAIN=...,VITE_FIREBASE_PROJECT_ID=...,VITE_FIREBASE_STORAGE_BUCKET=...,VITE_FIREBASE_MESSAGING_SENDER_ID=...,VITE_FIREBASE_APP_ID=...
```

(Or trigger `web/cloudbuild.yaml` via Cloud Build.)

## Security Protections

- `GEMINI_API_KEY` stays strictly on the Node.js server — never bundled into client JavaScript.
- Every `/api/ai/*` endpoint verifies the caller's Firebase ID token (`firebase-admin`) and applies rate limiting (`express-rate-limit`).
- File uploads enforce MIME allowlists, magic-byte checks, and a 10 MB maximum size.
- `helmet` Content Security Policy and strict CORS origin allowlist protect browser requests.
- `firestore.rules` and `storage.rules` enforce strict per-user owner-only isolation.

## Feature Preserved vs Platform Limits

- **Preserved:** Home Dashboard, Ask NYAYA Streaming Chat, 12 Indian languages (+ Tanglish, Urdu RTL), Dual Mode (Quick Answer / Legal Research), Voice Input & TTS, Image/PDF/DOCX/TXT uploads, Section Finder, IPC ↔ BNS Comparison, Judgment Research, Document Analyzer, Document Generator, Understand My Case, Know Your Rights (10 scenarios), Indian Laws & Tamil Nadu Portals (12 Acts + 12 Portals), Matters CRUD, Court Tracker, Docs & Drafts + Storage Vault, Reminders & Bookmarks, Profile Theme/Language/Export/Delete, PWA manifest + service worker.
- **Court Tracking Honesty:** Live eCourts scraping is NOT faked; manually tracked court records clearly show a *Manual Entry* badge alongside direct official portal verification links (`services.ecourts.gov.in`, `hcservices.ecourts.gov.in`, `sci.gov.in`).
