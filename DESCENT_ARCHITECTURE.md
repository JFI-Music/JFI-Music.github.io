# Descent From the 5D Realm — implementation guide

Read `JFI_5D_DESCENT_CONTRACT.md` before changing the experience. That contract owns the narrative and identity; this guide explains the current implementation.

## Runtime architecture

The site remains a no-build static GitHub Pages project:

- `index.html` contains all semantic content, direct navigation targets, the seven-scene cinematic prologue, preserved music/live/EPK content, audience activation, and visitor finale.
- `styles.css` owns layout, sticky scene staging, dimensional overlays, custom players, audience/visitor forms, responsive treatments, and reduced-motion composition.
- `script.js` owns both audio players, navigation, one-time content reveals, scene activation, and a single `requestAnimationFrame` canvas coordinator.
- `assets/5d/` contains original cinematic assets.
- `assets/web/` contains lightweight WebP derivatives of approved JFI masters. The source masters remain in `assets/`.

There is no package manager, framework, external animation dependency, or build step.

## Scene and content map

| Scene | DOM / visual system | Existing content connection |
|---|---|---|
| 1. 5D Realm | `.realm-scene`, procedural geometry and filament | JFI logo, Vapor Wave Positivity, Tune In |
| 2. Fi / Transmission | `.transmission-scene`, generated Fi portrait | Fi as higher-dimensional intelligence |
| 3. Dimensional Collapse | `.collapse-scene`, collapsing polygons/stars | Signal becomes physical reality |
| 4. Cosmic Descent | `.cosmos-scene`, procedural star depth/galaxy | Direction and destination |
| 5. Galaxy to Earth | `.earth-scene`, CSS Earth/orbit | Signal approaches Texas |
| 6. Violet Crown | `.austin-scene`, Austin SVG and energy river | City of the Violet Crown mythology |
| 7. Signal Enters J | `.receiver-scene`, approved J photography | Match cut into sound |
| 8. Embodiment | `#music`, `#single`, `#live`, `#epk` | Players, releases, biography, live video |
| 9. Audience | `#audience`, CSS silhouettes/lights | Signal moves outward |
| 10. Visitor | `#creator` | “The signal was coming for you” / “You are born to create” |
| Final echo | `footer .final-light` | Gratitude, manifesto, JFI identity |

## Adjusting timing

The seven prologue scenes use `.descent-scene { min-height:112svh; }`. Increase this value for slower scroll pacing or reduce it for a shorter journey. Phone pacing is set separately in the `max-width:800px` media query.

Scroll-to-visual timing is centralized in `updateDescentTarget()` and `applyDescentState()` in `script.js`. Native scrolling remains untouched; it updates a target progress value and the visual journey eases toward it:

- `SCROLL_EASE_MS` controls the exponential settling time. The current `520` ms time constant gives a wheel/touch gesture a roughly 1–2 second cinematic tail without making navigation feel disconnected.
- `SCROLL_ENERGY_DECAY_MS` controls the temporary signal/star acceleration after an input gesture. The current value is `1100` ms.
- `--journey-target` is the raw target and `--journey` is the eased visual position.
- `--scroll-energy` is the decaying gesture impulse used by the star streak and signal glow.

- `--fi-opacity`: Fi entrance and dissolve.
- `--earth-opacity`: Earth approach.
- `--austin-opacity`: city arrival and handoff.
- `--receiver-opacity`: J resolving from the Austin scene.

The `bell()` calls define fade-in peak and fade-out. `smoothstep()` defines one-way entrances. Keep these transitions overlapping slightly so the visual world transforms rather than cuts.

## Canvas controls

The canvas renderer is deliberately small and dependency-free:

- `drawGeometry()` — impossible-dimensional polygons and collapse.
- `drawStars()` — depth layers and restrained acceleration.
- `drawGalaxy()` — crystallized spiral structure.
- `drawSignal()` — the guiding filament/core.
- `drawBats()` — a deterministic 24-bat desktop / 15-bat mobile swarm released one at a time across the Austin scene; four narrow lanes share one shallow, four-turn zigzag just above the skyline, while reduced-motion receives six stationary silhouettes.
- `drawAtmosphere()` — darkness and violet dimensional air.

Desktop uses up to 150 stars and a device-pixel-ratio cap of 1.6. Phone uses 75 stars and a cap of 1.25. Rendering targets roughly 30 FPS, pauses outside `#descent`, and pauses when the document is hidden.

To disable the canvas only, hide `#descent-canvas`; the CSS scene layers and all text remain. To remove continuous animation but retain a composed experience, use the operating system’s reduced-motion setting.

## Replacing artwork

- Replace Fi at `assets/5d/fi-signal-portrait.webp` with the same dark-edge, portrait-oriented composition.
- Edit `assets/5d/austin-violet-silhouette.svg` directly for skyline/bridge/river changes. The landmark groups are named `frost-bank-tower`, `the-austonian`, `texas-capitol`, and `pennybacker-bridge`; preserve their recognizable crown, curved profile, civic dome, and suspended-arch structure when restyling.
- Preserve original JFI source masters in `assets/`. Create a new derivative in `assets/web/` and update the relevant `src` in `index.html`.
- Keep first-scene files small; later images can use `loading="lazy"`.

## Mobile behavior

At 800 px and below, scene distances shorten, canvas particle density halves, canvas resolution is capped, dimensional geometry simplifies through scale, Fi becomes full-width, Austin widens for readable landmarks, and the J receiver is art-directed to the right. The site clips horizontal overflow and keeps player widths stable.

Phone landscape is supported as a reasonable compact cinematic view. Basic content remains directly reachable from navigation regardless of prologue length.

## Reduced motion and progressive enhancement

`prefers-reduced-motion: reduce` disables meaningful animation duration, preserves a static dimensional composition, resolves all scene copy, and leaves Fi/Earth/Austin/J layers readable. Audience particles, crowd cores, the visitor core, and the final footer light remain as bright static points. Canvas redraws only when scroll state changes instead of running continuously.

Without JavaScript, semantic content remains in document order, the scene copy is visible, the existing `<noscript>` treatment makes the sticky scene linear, and all contact/media information remains present. Custom audio controls require JavaScript; their underlying audio files remain declared in the HTML.

## Deployment

GitHub Pages serves `main` from the repository root. No build command is required.

1. Preview locally with `python3 -m http.server 4173`.
2. Check `index.html`, `styles.css`, and `script.js` cache keys when shipping material front-end changes.
3. Commit and push `main`.
4. Wait for the GitHub Pages build to report `built`.
5. Verify the live HTML references the new cache keys and inspect `https://www.jfimusic.com/`.

## Effect disable switches

- Procedural canvas: `#descent-canvas { display:none; }`
- Fi overlay: `.fi-presence { display:none; }`
- Austin overlay: `.austin-silhouette { display:none; }`
- One-time reveals: remove `reveal-ready` from the root or set `.reveal-item { opacity:1; transform:none; }`
- Ambient loops: add `scene-dormant` to a scene to pause its loop; the intersection observer applies that state automatically when a scene leaves the extended viewport.

## Public pages and measurement · December 2026

- Publish static files on main as before. Keep `sitemap.xml` limited to canonical public pages. The homepage exposes the press kit, releases and the optional silent `assets/web/descent.mp4`. Lower concert images and the tour widget use intersection observers.
- Release pages under `releases/` link to the album player. The signup link opens a release-update request in the visitor’s mail client. The published booking inbox receives requests only when sent. Process opt-ins and removals manually until an email platform is connected.
- When a date is confirmed, add a page under `shows/` using the Dallas event as a template. Include the time zone, venue, current status and real ticket link. Link from the show list and sitemap. Bandsintown updates the widget separately. Keep past dates in the archive and remove expired ticket actions.
- Each shop detail page and its corresponding entry in the shop ItemList must agree with Fourthwall. Add Offer only after checking availability, price, currency and checkout URL. Keep preview pricing clearly provisional.
- `analytics.js` sends JFI’s GA4 stream one explicit page view after consent, and identifies shop, release, intro, signup request and press kit clicks. GA4 enhanced measurement handles scroll. Keep the local dataLayer scroll entry separate from Google to avoid double counting. The Privacy choices button in the footer allows withdrawal. No JFI Ads or Meta tags are installed. The embedded tour service and video player operate independently.
- A signup click is not a subscription. Fourthwall checkout clicks are not purchases. Test with Analytics Realtime, then verify event counts after processing.
- The featured single on the homepage and the standalone So Speaks the Truth page use the existing playlist audio file. Its cover is the main album artwork folder’s SO SPEAKS THE TRUTH.PNG, exported for the web. Keep the landing page, homepage player labels, news, EPK, album links and sitemap in sync when changing a date.
