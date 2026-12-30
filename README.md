# Meridian Dispatch (Europe & Australia Master's)

Automated Verge-style daily briefing hosted on **GitHub Pages**, powered by **Gemini Helium (`gemini-helium`)** with Google Search grounding, plus a **Scriptable** iPhone Home Screen widget.

Includes all **22 pre-loaded editions (Dec 9–30, 2026)** in `data/issues.json` and `index.html`.

## 1. Upload & Enable GitHub Pages
1. Create a GitHub repository named `meridian-dispatch`.
2. Upload the contents of this folder (keeping `.github/workflows/daily_briefing.yml`, `data/issues.json`, `scripts/update_briefing.py`, `widget/meridian_widget.js`, and `index.html`).
3. Go to **Settings → Pages → Build and deployment**, set Source to **Deploy from a branch**, pick `main` / `/ (root)`, and click **Save**.
4. Your live site publishes at:
   `https://<YOUR-USERNAME>.github.io/meridian-dispatch/`

## 2. Add Your Gemini Helium API Key
1. Create an API key in [Google AI Studio](https://aistudio.google.com/).
2. In your GitHub repo, go to **Settings → Secrets and variables → Actions → New repository secret**.
3. Name it `GEMINI_API_KEY` and paste your key.
4. Go to **Actions → Daily Meridian Dispatch Briefing → Run workflow** once manually to test generating the next issue.
   - Schedule: daily at `02:30 UTC` (`08:00 AM IST`).
   - Model: `gemini-helium` (`GEMINI_THINKING_LEVEL: medium`).

## 3. Add the iPhone Widget (Scriptable)
1. Install the free **Scriptable** app from the iOS App Store.
2. Tap **+**, paste the contents of `widget/meridian_widget.js`, and name it `Meridian Dispatch`.
3. Replace `SITE_URL` on line 8 with your GitHub Pages URL (no trailing slash).
4. Long-press your iPhone Home Screen → **Edit → Add Widget → Scriptable** (Medium or Large) → **Edit Widget → Script: Meridian Dispatch**.
