# Doctor Bank on Firebase: Step 1 (foundation, $0 edition)

Everything below runs on free tiers with no billing account:
Firebase **Spark** plan (Auth + Firestore) · **Vercel Hobby** (Next.js + API routes) · **Gemini API free tier** (AI Studio key).

## Why not App Hosting / Cloud Storage / Cloud Run?
App Hosting, the default Cloud Storage bucket and Cloud Functions need the paid Blaze plan, so they are out for now.
The server logic (plan limits, token checks) stays in Next.js API routes, hosted free on Vercel, using the Firebase Admin SDK,
which works fine on Spark. PDFs stay in the user's browser (IndexedDB) instead of the server.
If the hackathon gives you Google Cloud credits, we can move to App Hosting / Cloud Run later with almost no code changes.

## 1. Create the Firebase project (Spark plan, no card)
1. console.firebase.google.com > Add project (e.g. doctor-bank). Skip Google Analytics if asked.
2. Build > **Authentication** > Get started > enable **Google**.
   Settings > Authorized domains: add your Vercel domain once you have it (localhost is already there).
3. Build > **Firestore Database** > Create (production mode, pick a region).
4. Project settings > Your apps > **Web** (</>) > register app > copy the config into `.env.local` (see `.env.example`).
5. Project settings > **Service accounts** > Generate new private key. Put the JSON on ONE line in `GCP_SERVICE_ACCOUNT_JSON`. Never commit it.
6. aistudio.google.com > Get API key > put it in `GEMINI_API_KEY`.

## 2. Packages
```bash
npm i firebase firebase-admin @google/genai server-only
npm rm next-auth @auth/prisma-adapter @next-auth/prisma-adapter @prisma/client @prisma/adapter-pg prisma pg @google/generative-ai
npm i -D firebase-tools
```
Keep: next, react, pdf-lib, unpdf, @sentry/nextjs, framer-motion, lenis, tailwind, next-themes, clsx, tailwind-merge.

## 3. Delete / replace
- Delete: `prisma/`, `prisma.config.ts`, `lib/prisma.ts`, `lib/db.ts`, `app/api/auth/[...nextauth]/`, `netlify.toml`, and the duplicate `lib/ai-models.ts`
- Copy the files from this folder into the project (same paths).
- `app/Providers.tsx`: replace NextAuth's `SessionProvider` with `<AuthProvider>`.
- `app/login/page.tsx`: the Google button just calls `signIn()` from `useAuth()`.

## 4. Run locally
```bash
npx firebase login
npx firebase use --add
npx firebase deploy --only firestore:rules,firestore:indexes
npm run dev
```

## 5. Make yourself admin
Sign in once, then in the Firestore console open `users/<your uid>` and set `role` to `ADMIN`.
(Browsers cannot do this because the rules block all client writes.)

## 6. Deploy free on Vercel
Import the GitHub repo into Vercel (Hobby), add every variable from `.env.example`, deploy,
then add the Vercel domain to Firebase Auth > Authorized domains.

## Free-tier limits to keep in mind
- Firestore Spark: about 1 GiB stored, 50k reads and 20k writes per day. Plenty for a hackathon demo.
- Gemini free tier has per-minute and per-day request caps (check AI Studio for current numbers).
  Keep the model name in `GEMINI_MODEL` so you can switch if a model is rate-limited.
- **Privacy:** on the Gemini API free tier, Google may use your prompts to improve its products.
  Demo with blank forms and fake personal data, never real NIC or account numbers.
  The app's "no marketing use" promise in the README should be reworded accordingly.

## Next steps
2. Chat core: `/api/chat` with Gemini function calling, Firestore history, browser-side PDF, Free-plan limits
3. Applications API, dashboard, settings, admin
4. PayHere (sandbox) on Firestore
5. ADK agents, then Live API voice (Firebase AI Logic works on the free plan with the Gemini Developer API), Gemma
