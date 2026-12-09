# Changelog

## 1.4.1

Fixes the Panel on Kirby 5. **Everyone on 1.4.0 should update.**

### Fixed

- **Panel block previews broke every plugin on Kirby 5.** 1.4.0 was built with kirbyup 4 (Vue 3), which outputs an ES module starting with `import … from "vue"`. Kirby 5 runs the Panel on Vue 2.7 and merges all plugins' `index.js` into one classic script, so the browser threw `Cannot use import statement outside a module` and dropped the whole file, taking every plugin's previews with it. The build now uses kirbyup 3, the Kirby 4/5 line, and outputs a classic script that calls `window.panel.plugin` with the Panel's global Vue.
- hls.js instances are destroyed when a block preview closes. The players used the Vue 3 `beforeUnmount` hook, which Vue 2.7 never calls; cleanup now runs in `beforeDestroy` through one shared `destroy()` method.
- The video/audio preview now reloads when the block switches to another file, and clears when the new file has no Mux data, instead of showing the previous stream.
- Removed `inject: ["$api"]` from the blocks. Kirby 4/5 expose `$api` on the Vue prototype rather than providing it, so the injection was never found.

### Changed

- The video and audio players share one hls.js mixin (`src/mixins/hls-media.js`) with guard clauses for a missing stream URL, an unmounted media element, browsers that can't play HLS, and fatal hls.js errors.
- `npm run build` now runs `npm run check:bundle`, which fails if `index.js` has a top-level `import`/`export` or imports from `vue`.
- `package.json`: `kirbyup ^3.5.1` replaces `kirbyup ^4`; removed the `vue ^3` devDependency and the `vite` override.
- README: documents the supported Kirby version. v1.x supports Kirby 5 (Vue 2.7 Panel); Kirby 6 will be supported by a separate v2.x release.

## 1.4.0

- Optional Mux webhooks (`webhookSecret` / `MUX_WEBHOOK_SECRET`) so uploads no longer block while Mux processes the video.
- Support for the newer `static_renditions` response formats.
- Timeouts for the Mux API client and thumbnail downloads.
- Built `index.js` / `index.css` are committed to the repository.
- Known issue: the Panel build targets Vue 3 and breaks Kirby 5 Panels. Fixed in 1.4.1.
