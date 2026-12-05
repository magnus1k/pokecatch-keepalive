# PokéCatch Keep Alive

A lightweight userscript that keeps PokéCatch running in background tabs.

PokéCatch: <https://pokecatch-online.app/>

## What it does

The game pauses its main battle loop when the page is hidden, marks hidden saves as idle, and can trigger offline catch-up either on visibility changes or when its periodic heartbeat detects paused animation frames / long timer gaps. This userscript combines a runtime Page Visibility API guard (with a background `requestAnimationFrame` fallback) and two bundle patches—for the stale-tick loop guard and the heartbeat catch-up trigger—so the normal game loop can continue while the tab is in the background.

At `document-start`, it first keeps `document.hidden` (`false`) and `document.visibilityState` (`'visible'`) in a foreground state, suppresses `visibilitychange` listeners on `document`/`window` (leaving `beforeunload` intact), and falls back to `setTimeout` for `requestAnimationFrame` callbacks only when the tab is actually hidden so the heartbeat's frame probe keeps advancing. It then intercepts insertion of the app bundle, suppresses that bundle's preload, fetches it from the same PokéCatch origin, and applies two guarded patches—for the stale-tick loop guard and the heartbeat catch-up branch—before executing the result through a Blob URL. Both patterns tolerate minifier renaming of local identifiers and apply independently only when matching exactly once; if none match, the script falls back to loading the original bundle while the runtime guards remain active. It restores the DOM insertion hook as soon as the app bundle is intercepted.

The script does not modify battle stats, experience multipliers, drop probabilities, timer intervals, or game network requests. While the page remains open, it suppresses offline catch-up caused solely by tab visibility changes; the original `beforeunload` save path is preserved for page exits. Chromium can still throttle background timers, and browsers can freeze or discard pages.

## Install

1. Install Tampermonkey or another userscript manager that supports `@sandbox raw`.
2. Open the [raw userscript URL](https://raw.githubusercontent.com/magnus1k/pokecatch-keepalive/main/pokecatch-keepalive.user.js) and install it through the manager prompt. The script declares GitHub raw update and download URLs.
3. Reload PokéCatch at <https://pokecatch-online.app/>. A script created by copying and pasting may need to be replaced with this URL based installation once to link its update source.

The script has optional debug logging, off by default. To enable it in the game's developer console, run:

```js
localStorage.setItem('pokecatch-bg-debug', '1');
```

To turn logging off:

```js
localStorage.removeItem('pokecatch-bg-debug');
```

## Verification and limitations

Both patch patterns were verified for unique (`hits: 1`) matches against the current live `app.*.js` bundle and syntax-checked, while timed in-game browser validation of the updated hybrid behavior still needs to be performed; no browser version or timed/quantitative results are claimed here. Chromium timer throttling may slow progress; browser freezing, tab discarding, and operating-system sleep cannot be prevented. The remaining two patches still depend on their respective code structures; if an anchor stops matching, that patch is skipped (or the original bundle is loaded when none apply) while the runtime guards remain active.

See [pokecatch-keepalive-greasyfork-description.md](pokecatch-keepalive-greasyfork-description.md) for the bilingual listing text.

## License

MIT. See [LICENSE](LICENSE).


