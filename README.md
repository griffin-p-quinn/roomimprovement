# Apartment Study

An interactive room study with reconstructed furniture, dimensioned bedroom plans, clickable shopping picks, and a quarter-turn playback for the bed. The interface uses Radix Themes with bundled Instrument Serif and Manrope fonts.

Run `npm ci`, `npm test`, and `npm run build`. Serve `dist/` with a static HTTP server to preview. Commits to `main` run the same tests and build, then deploy the output to GitHub Pages.

The public viewer uses reconstructed room geometry and product previews. Keep original apartment captures and scan-derived textures in the local viewer project.

In Living room, choose **Warm reset**, **Soft evening light**, **Open the coffee zone**, or **Small rack under the hooks** to compare furniture, clearances and shopping lists. **Edit this layout in 3D** opens the selected arrangement in Freeform, where you can move, rotate, duplicate or export pieces as part of a layout. The Entry viewpoint shows the modeled door swing. Measure the real gap and test the vacuum dock and front door with shoes in place before buying a rack.

**Walkthrough** opens a playable reconstruction with first- and third-person cameras. Use the start-room picker, WASD or the touch joystick, and the on-screen action to sit, stand, open the fridge or doors, and switch lights or the TV. The avatar height is adjustable. Bedroom 2 and Kitchen each have two layouts, using the scan shell where it was captured and simplified furniture.

Both Pages hosts can serve the same static build. GitHub Actions publishes `dist` today. The GitLab Pages job publishes that same directory using [`pages.publish`](https://docs.gitlab.com/ci/yaml/#pagespublish), so a GitLab mirror needs no game server or path rewrite. Relative links and module imports support project subpaths.

The planner and game share the renderer code through [esbuild splitting](https://esbuild.github.io/api/#splitting). The game generates simple meshes at runtime, groups static pieces by material within each room, and downloads no planner previews or scan files. The build reports gzip size and caps game startup at 320 KiB. Touch uses pointer capture and the game [limits its drawing buffer](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices#consider_rendering_to_a_smaller_back_buffer) on high-resolution screens.
