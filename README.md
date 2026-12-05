# PokéCatch Keep Alive

A lightweight userscript that keeps PokéCatch running in background tabs.

PokéCatch: <https://pokecatch-online.app/>

## What it does

The game pauses its main battle loop when the page is hidden, marks hidden saves as idle, and can process elapsed time through its offline catch-up logic when the page becomes visible again. This userscript combines a runtime Page Visibility API guard with a single bundle patch for the stale-tick loop guard so the normal game loop can continue while the tab is in the background.

At `document-start`, it first keeps `document.hidden` (`false`) and `document.visibilityState` (`'visible'`) in a foreground state and suppresses `visibilitychange` listeners on `document`/`window` while leaving `beforeunload` intact. This avoids patching the game's visibility-related branches directly, making those paths resilient to bundle rebuilds and code reorganizations. It then intercepts insertion of the app bundle, suppresses that bundle's preload, fetches it from the same PokéCatch origin, and applies one guarded patch for the stale-tick loop guard before executing the result through a Blob URL. The pattern tolerates minifier renaming of local identifiers and sleep duration changes, and applies only when it matches exactly once; if it does not match, the script falls back to loading the original bundle while the runtime visibility guard remains active. It restores the DOM insertion hook as soon as the app bundle is intercepted.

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

The runtime visibility guard and the single stale-tick patch pattern were checked statically against known bundle fragments and syntax-verified, while in-game browser validation of the revised hybrid architecture still needs to be performed; no browser version or timed/quantitative results are claimed here. Chromium timer throttling may slow progress; browser freezing, tab discarding, and operating-system sleep cannot be prevented. The remaining stale-tick patch still depends on that guard's code structure; if it stops matching, the script falls back to the original bundle while keeping the runtime visibility guard active.

See [pokecatch-keepalive-greasyfork-description.md](pokecatch-keepalive-greasyfork-description.md) for the bilingual listing text.

## License

MIT. See [LICENSE](LICENSE).


