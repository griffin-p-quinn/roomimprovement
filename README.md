# Apartment Study

[Pippi’s shower test](https://griffin-p-quinn.github.io/roomimprovement/shower.html)
opens from Bathroom and Walkthrough. Compare the reported Symmons 2.5 GPM
fixture with ten fixed heads and three handhelds. A112.18.1 identifies a
standard, so the exact model remains unknown. Each product links to its listing.
The ten-minute comparison uses rated flow. The stall uses the bathroom
model dimensions. Gravity acts on illustrative spray cones with simplified
head and torso collisions. The colors and particle counts are for visibility.
No measurements of pressure, outlet angle, spray force or comfort are available.

Use [Renders](https://griffin-p-quinn.github.io/roomimprovement/#room=bedroom&tab=renders)
in the planner to see the five rooms. Pick a look to load that layout's estimate,
shopping list and 3D comparison. Old gallery bookmarks open the corresponding
planner layout. Bedroom 2 also has a [six-option PDF](site/assets/interiors/bedroom-2.pdf).
AI images illustrate styling. The bathroom cutaway hides the door and shower
enclosure for visibility. Overhead restores them.

The bedroom drawer calculator uses IKEA US capacities by article number and
the room study's estimated interior volumes for the original oak dresser
(4.0–5.4 ft³) and bedside tower (1.3–2.6 ft³). Enter interior totals to refine
both estimates for this session. Net changes cancel retained furniture. Bins,
open shelving and hanging space are listed separately. The wide dresser
preview shows the full travel of both banks as an envelope for comparing
clearances. Follow the interlocks and anchoring requirements for actual use.

**Dec 11 update** · Bedroom 1 shows horizontal cubes and a hamper by the
dresser. Compare all 18 options, toggle the TV sightline preview in Room or
Floor plan, and use Furniture access for the four individual long-side bin pulls.
The tower blocks the fourth pull. The comparison also prices three bins.
The TV switch affects visibility only. Verify dimensions, support ratings and
anchor locations separately. Prices are US snapshots before tax and delivery.
The living room trial moves the table roughly 2½ inches toward the TV.
The bathroom and kitchen retain the earlier shells with newer clearance notes.
Private captures and the dated decision guide remain in the sibling checkout.

An interactive 3D apartment study covering Bedroom 1, Bedroom 2, Living room, Kitchen, and Bathroom with reconstructed furniture, dimensioned bedroom plans, clickable shopping picks, Feng Shui notes, a Freeform 3D editor, and a playable walkthrough. The interface uses Material Web (`@material/web`) with bundled Instrument Serif and Manrope fonts.

Run `npm ci`, `npm test`, and `npm run build`. Serve `dist/` with a static HTTP server to preview. Commits to `main` run the same tests and build, then deploy the output to GitHub Pages.

The public viewer uses reconstructed room geometry and product previews. Keep original apartment captures and scan-derived textures in the local private repo.

In Living room, compare **Shift the coffee table**, **Clear the entry cords**, **Warm reset**, **Add a lamp to the window bar**, **Small rack under the hooks**, and dining chair options for clearances and shopping lists. **Edit this layout in 3D** opens any room's selected arrangement in Freeform, where you can move, rotate, duplicate, or export pieces and test 6′0″ BVH clearance sweeps. The Entry viewpoint shows the modeled door swing; measure the real gap and test the vacuum dock and front door with shoes in place before buying a rack.

**Walkthrough** opens a playable reconstruction across all five rooms with first- and third-person cameras, smooth shimmying (`Shift` or `C`), interactive doors/fridge/lamps/TV/seating (`E`), and live room layout switching (`[ ]` or the toolbar layout picker) synced with the planner via URL hash. **Take photo** (`P`) raises the character's phone for an eye-level **Photo mode** with a fast WebGL GPU path tracer (`three-gpu-pathtracer` + BVH worker), high-detail mode, and instant enhanced-lighting still fallback.

Both Pages hosts can serve the same static build. GitHub Actions publishes `dist` today. The GitLab Pages job publishes that same directory using [`pages.publish`](https://docs.gitlab.com/ci/yaml/#pagespublish), so a GitLab mirror needs no game server or path rewrite. Relative links and module imports support project subpaths.

The planner and game share renderer code through [esbuild splitting](https://esbuild.github.io/api/#splitting). The game generates meshes at runtime, groups static pieces by material within each room, and loads planner layout catalogs and path-tracing modules on demand. The build reports gzip size and caps walkthrough startup at 320 KiB. Touch uses pointer capture and the game [limits its drawing buffer](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices#consider_rendering_to_a_smaller_back_buffer) on high-resolution screens.

## US price history

[Price history](https://griffin-p-quinn.github.io/roomimprovement/prices.html)
includes room products, window treatments, baskets and separate showerhead variants. Select an
observation to follow its source. Use arrow keys, Home and End on the chart.
A basket includes only dates shared by every line. Planning estimates use the
latest known unit prices and mark fallback prices. A discontinued product can
retain a planning budget without inserting that budget into the graph.

The Pages workflow checks listings daily at 12:17 UTC. To run another check
on main, use **Run workflow** with **Check retail prices before publishing**.
Run locally with Node 22 or newer using `npm ci` and `npm run prices`.
Each run updates only site/prices.json. Tests and the build run before
deployment. The price board checks for a new deployment on visibility changes
and every 15 minutes while open. All prices are USD cents per retail unit.

The initial backfill uses exact item numbers in Wayback captures, dated catalog
revisions, reported deals and manually reviewed cached retailer pages. Cached
dates represent review time, not guaranteed crawl or sale dates. Daily checks
only add matched public listing prices. A redirect, access challenge, ambiguous
price or unavailable offer leaves the history intact and marks the check as
unavailable. No guessed dates, synthetic observations, member prices in
ordinary totals or cart discounts. Changed listing URLs start new histories.
