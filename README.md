# brickerp.github.io

Personal site of Yupeng Lu, AI agent & backend engineer. The root `/` is a static
landing page (positioning, proof, `/hire/`); `/about/` is the printed programme;
`/work/quant/` holds technical sheet № 01; `/work/quant/architecture/` holds era diagrams Fig.01–06; `/hire/` is the standalone recruiter page (full-time and part-time / contract).
The film below lives at `/beijing-loop/`.

## BEIJING / 北京 — ENDLESS SECOND RING

A seamless **first-person night drive** through an imagined Beijing. The camera
travels at driver-eye height through twelve authored passages in Second-Ring
relative order — Tiananmen on the central axis, the palace moat, Shichahai with
the white dagoba, Deshengmen, the Second-Ring city threshold, Bell & Drum Towers,
Nanluo/Wudaoying, Yonghegong, a CBD/finance skyline, the Temple of Heaven,
Qianmen's Dashilar with hutong density, and an overpass return — then arrives
back at the same frame every forty-eight seconds.

> **Artistic composition, not for navigation.** This is not a driving aid, road
> simulation or reconstruction of real streets. The road and city are
> procedurally authored for the artwork; no commercial tiles, scraped coordinates,
> live APIs or third-party location services are used.

- **Stack:** Vite · TypeScript · Three.js · plain CSS
- **View:** one first-person drive, with no cockpit or alternate camera mode
- **Loop:** deterministic 48-second closed journey across twelve Beijing passages
- **Recording:** one complete loop exported as WebM when the browser supports it

## Quick start

```bash
npm install
npm run dev
# http://localhost:5173/              landing page
# http://localhost:5173/beijing-loop/ the film
```

Production build:

```bash
npm run build
npm run preview
```

## Controls

| Action | UI | Keyboard |
| --- | --- | --- |
| Play / pause | Top-right play control | `Space` |
| Record one 48-second loop / cancel without download | Top-right record control | `R` |
| Enter / exit fullscreen | Top-right fullscreen control | `F` |
| Private developer telemetry | No public control | `D` |

Play/pause, record, fullscreen and the personal intro are the four public
controls. They are semantic buttons with visible keyboard focus, pressed state
and at least a 44×44px target. Pressing record again while a capture is running
cancels it without downloading. `D` toggles a private telemetry panel for
maintainers; it is not a toolbar action. Global shortcuts ignore buttons, links
and editable content so native keyboard activation never fires twice. On narrow
screens the toolbar stays at the top-right inside the safe area.

## Experience contract

The composition is built around a single uninterrupted viewpoint:

- a driver-eye camera approximately **1.55m** above the road;
- forward motion on a closed procedural spline;
- no vehicle model or cockpit blocking the view;
- no speedometer, compass, navigation overlay or game HUD;
- calm editorial type and a compact toolbar kept outside the visual focus;
- Beijing suggested through material, rhythm and silhouette rather than literal
  geographic reconstruction.

Each 4-second passage carries one strong identity anchor rather than scattered
props: Tiananmen and Zhengyangmen on the axis, the moat corner tower,
Shichahai's bridge and white dagoba, Deshengmen with the 二环 gantry, the
Second-Ring city wall and supported flyover, Drum and Bell Towers, Nanluo/Wudaoying signs, Yonghegong's
yellow eaves, a CBD skyline with secondary finance-street plates, the Temple of
Heaven's triple-eave hall, the Dashilar pailou with hutong courtyard gates, and
the overpass that folds the journey back into its first frame. Mid-tier surface
atlases add brick, tile, bark and glass rhythm under smooth-shaded masses. The road takes a wet highlight, landmark masses cast shadows, and lamp bloom stays short.

The city palette combines a deep blue-black sky and asphalt with grey brick,
dark red walls, restrained vermilion, warm amber lamps, stone lane markings and
occasional dark water. Lighting is cinematic but graphic: legibility and a clear
vanishing point take priority over decorative line density.

## Why the 48-second loop closes

The runtime derives the full scene from one normalized phase:

```text
phase = (elapsed mod 48) / 48
```

The camera position is sampled from a closed spline at `phase`; its direction is
derived from the same path. Roadside architecture, lamp and water luminance,
and the small camera bob are deterministic functions of that clock. At
forty-eight seconds, phase returns to zero, so camera and animated scene state
return to their starting values together rather than relying on accumulated
frame-to-frame motion.

Recording pauses ordinary playback, seeks to the cycle origin, and lets the
capture clock address canonical scene frames directly. It exports one 48-second
period and then restores the previous play/pause state. Pressing the record
control again cancels the capture and discards it.

## Reduced motion

When `prefers-reduced-motion: reduce` is active, the experience opens paused at
a deliberate poster frame and secondary camera bob stays disabled. The
persistent play control remains available, so forward travel begins only after
an explicit user action.

## Architecture

```text
src/
  main.ts                     browser lifecycle, shortcuts, a11y and recording
  app/BeijingLoopApp.ts       deterministic 48s clock and render orchestration
  rendering/
    BeijingDriveScene.ts      procedural road, twelve passages, lamps, atmosphere
    surfaceTextures.ts        seeded hash shared by the drive
    FirstPersonCameraRig.ts   phase-derived driver-eye camera pose
    drivePath.ts              closed spline and road-ribbon geometry helpers
    theme.ts                  48s timing, palette and scene constants
  ui/
    controls.ts               semantic play, record and fullscreen controls
    recorder.ts               exact-cycle canvas MediaRecorder export
  styles/main.css             cinematic HUD tokens, safe areas and focus states
index.html                    static landing page (positioning, proof, hire)
beijing-loop/index.html       film entry: metadata and accessible artwork description
scripts/                      build and browser/seam verification
```

The scene is generated locally at runtime. It requests no spatial or live data
after the production assets have been served.

## Accessibility and resilience

- The WebGL canvas has a concise accessible name and a linked text description.
- Long-running motion always has a persistent pause control.
- Reduced-motion preference is respected before animation starts.
- Recording state is announced through an atomic polite live region.
- Fullscreen state is reflected through the control's accessible name and
  pressed state.
- Recording and fullscreen are progressive enhancements. If either browser API
  is unavailable, its button is disabled with an accessible explanation.
- Desktop and mobile layouts account for safe-area insets.
- Pointer targets remain at least 44×44px and keyboard focus is always visible.
- WebGL failures produce a readable status message instead of a blank page.
- Rendering pauses while the document is hidden and resumes without a large
  time-step jump.

## Verification

The profile shared by the in-app intro and `/about/` lives in
`src/content/public-profile.json`; both surfaces render it through
`src/ui/programme.ts` and `src/styles/programme.css`. After editing any of them, run
`npm run generate:about`; `npm run verify:static` rejects any committed
generated-region drift. The same run reprints the `PROGRAMME:STYLE` region of each
technical sheet under `public/work/` (`/work/quant/` and `/work/quant/architecture/`), so the sheets share the
programme stylesheet without a build step. `npm run generate:programme` reprints the halftone plates in
`public/programme/` and `public/profile-preview.png` from the deployed film (set
`URL` to print from another build).

Three public resumes are printed from HTML sources by one script. The approved
content is recorded in `applications/resume-agent-engineer-zh.md` and its English
translation, `applications/resume-agent-engineer-en.md`.

| Version | HTML source | Public PDF |
| --- | --- | --- |
| English, two pages | `src/content/resume.html` | [resume.pdf](https://brickerp.github.io/resume.pdf) |
| English, one page | `src/content/resume-1p.html` | [resume-1p.pdf](https://brickerp.github.io/resume-1p.pdf) |
| Chinese, one A4 page | `src/content/resume-zh.html` | [resume-zh.pdf](https://brickerp.github.io/resume-zh.pdf) |

Each PDF is written directly to `public/`, linked from the site, and deployed by
GitHub Pages. Update the Markdown content and corresponding HTML sources together.
After editing a source, run `npm run generate:resume` (it prints with local Google Chrome; set
`CHROME_PATH` to use another binary; `npm run generate:resume -- one-page` or `-- zh`
prints only that one), then approve each printed SHA-256 in the `sha256` field of
`scripts/verify-resume.mjs`. The generator adds what Chrome's tagged PDF lacks: XMP
metadata, author and keywords, a list body for every list item, and an accessible
description for every link taken from its `aria-label`. PDF metadata and link
descriptions stay ASCII (the Chinese resume's title is English); the page text is
Chinese. Static, dist, and live verification check all three PDFs and reject
untagged, unlabeled, stale, wrong-length, or unapproved revisions. HTTP checks also
require a PDF content type; the post-deploy smoke check compares the deployed files
with the immutable build artifact.

The profile data (`public-profile.json`) and the three resumes are hand-maintained
records of the same experience: update them together when the chronology changes.
`verify:static` compares the shorter resumes against the full version. The one-page resume may not state
a name, contact line, role line, or number that the full resume does not contain, must
list every current role, and may not be dated before the full one. The Chinese resume
translates the one-page resume, so it must have exactly the one-page resume's role
periods (`2026年7月 – 至今`), links, and body numbers (a phone number may sit in its
header) and may not be dated before it. It also leaves out the work-authorization line the
English resumes carry (`verify:static` rejects 永久居民 / 绿卡). When a check fails, review the resume it names
and bump its `dcterms.modified`. Headline and summary may differ, since each resume
targets a different kind of role. Nothing compares the profile data.

The landing page's film plate (`public/film-loop.webm`, `film-loop.mp4`, `film-poster.jpg`)
is a print of the film's own recorder: temporarily raise `CAPTURE_WIDTH`/`CAPTURE_HEIGHT` in
`src/app/BeijingLoopApp.ts` to 1280×720 and `videoBitsPerSecond` in `src/ui/recorder.ts` to
12 Mbps, press Record on `/beijing-loop/` (the download is one exact cycle), then re-encode —
`libvpx-vp9 -crf 42` at 960×540 for the WebM, `libx264 -crf 28` for the mp4, and the poster
from the WebM's first frames. The committed constants stay 320×180 / 2 Mbps so the CI
software renderer can keep sustaining the capture.

```bash
npm run verify       # static/CI contracts, render telemetry, geometry + TypeScript
npm run build        # typecheck + production bundle
npm run verify:dist  # metadata, redirects and binary assets in the exact dist
```

When running the local development server, the repository's browser and seam
checks can also be used:

```bash
PW_CHANNEL=chrome URL=http://127.0.0.1:5173/beijing-loop/ npm run verify:browser
PW_CHANNEL=chrome URL=http://127.0.0.1:5173/beijing-loop/ npm run verify:seam
```

The seam check compares the beginning and end of the deterministic cycle. Browser
coverage should include desktop and narrow mobile viewports, control target sizes,
focus behaviour, pause stability, recording state, overflow and console errors.

Production bundles expose the deterministic browser hook only when the explicit
`?qa=1` query is present. That query is for automated verification, not a public
view or camera mode. For a local production check:

```bash
npm run preview -- --host 127.0.0.1 --port 4173
URL='http://127.0.0.1:4173/beijing-loop/?qa=1' EXPECT_PRODUCTION=1 npm run verify:browser
URL='http://127.0.0.1:4173/beijing-loop/?qa=1' npm run verify:seam
URL='http://127.0.0.1:4173/beijing-loop/?qa=1' npm run verify:performance
VERIFY_LAYOUT=1 URL='http://127.0.0.1:4173/' npm run verify:dist
```

The GitHub Pages workflow builds `dist` once, verifies its static routes and
binary assets, then sends that same immutable artifact through parallel browser
and seam lanes. Pull requests stop at the stable `Quality gate`; only verified
non-PR runs create and deploy a Pages artifact. The hardware-sensitive full-loop
performance budget remains a local release gate, and a normal production URL
without `?qa=1` does not install the test hook.

## Deploy to GitHub Pages

`.github/workflows/deploy-pages.yml` builds and publishes the production bundle
to the root user site at <https://brickerp.github.io/> (landing page at `/`, film at
`/beijing-loop/`). The workflow uses
`VITE_BASE=/` so static assets resolve from the GitHub Pages root.

1. In the repository's **Settings → Pages**, select **GitHub Actions** as the
   build source.
2. Push `main`.
3. Wait for the Pages workflow to finish, then open the site URL above.

## Licensing and limits

Project code and the authored composition are released under the MIT License.
The recorder depends on browser support for `MediaRecorder` and
`canvas.captureStream`; fullscreen depends on the Fullscreen API. Unsupported
enhancements are disabled without blocking playback. The experience is an
artistic scene only and must not be used for navigation, distance measurement or
geographic analysis.
