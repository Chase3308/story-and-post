# Story&Post

Done-for-you social content for contractors and tradespeople.

Static landing page for GitHub Pages. No build step.

The How It Works section includes an interactive Process Cycle / Hub & Spoke diagram. No extra libraries.

Live URL (after Pages is enabled on `main` / root):  
https://chase3308.github.io/story-and-post/

## Local preview

```bash
python3 -m http.server 8080
```

Open http://localhost:8080

## GitHub Pages

1. Merge this site to `main`.
2. Repo **Settings → Pages**.
3. Source: **Deploy from a branch**.
4. Branch: `main`, folder: `/ (root)`.
5. Save. The `.nojekyll` file keeps Pages from running Jekyll.

## Founder VSL

The 3:07 founder overview sits directly under the hero:

- Video: `assets/video/founder-vsl.mp4`
- Poster: `assets/video/founder-vsl-poster.jpg`

The player is a native HTML5 `<video>` with controls, `playsinline`, and `preload="metadata"`.

## Swap the checkout URL

Open `index.html` and edit the config block at the top of the file:

```js
const ONBOARDING_CHECKOUT_URL = "";
```

- `ONBOARDING_CHECKOUT_URL` — Stripe Payment Link or calendar/checkout URL for **Schedule Onboarding & Pay Setup Fee**.

If `ONBOARDING_CHECKOUT_URL` is empty, the button opens a callback form that sends a `mailto:` to `chase@arringtonmedia.com`.

## Contractor reels

The six vertical contractor reels live in `assets/reels/` under these exact names:

| File | Trade |
| --- | --- |
| `01-general-contractor-2k-month.mp4` | General Contractor |
| `02-roofer-just-get-me-work.mp4` | Roofer |
| `03-plumber-phone-to-ring.mp4` | Plumber |
| `04-electrician-camera-rolls.mp4` | Electrician |
| `05-hvac-crew-already-working.mp4` | HVAC Tech |
| `06-landscaper-no-studio.mp4` | Landscaper |

If a file is missing, that card falls back to its poster still.

## Contact

Story&Post by Arrington Media · Dallas–Fort Worth, TX · chase@arringtonmedia.com
