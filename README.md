# PokéCatch Keep Alive

A lightweight userscript that keeps PokéCatch running in background tabs.

PokéCatch: <https://pokecatch-online.app/>

## What it does

The game pauses its main battle loop when the page is hidden and can process the elapsed time through its offline catch-up logic when the page becomes visible again. This userscript targets the hidden-tab wait, hidden idle-save marker, stale-tick guard, and visibility-triggered catch-up path so the normal game loop can continue while the tab is in the background.

At `document-start`, it intercepts insertion of the app bundle, suppresses that bundle's preload, fetches it from the same PokéCatch origin, and applies four guarded background-lifecycle patches before executing the result through a Blob URL. The patterns tolerate minifier renaming of local identifiers while retaining the expected code structure. Each patch is applied only when its anchor matches exactly once; a missing or ambiguous anchor skips only that patch, while other verified patches can still apply. The replacements keep hidden-page saves non-idle, avoid visibility-triggered offline settlement, and let delayed loop callbacks resume without increasing their timer cadence. It restores the DOM insertion hook as soon as the app bundle is intercepted.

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

The previous version was observed loading through the userscript's Blob URL, and the current bundle's target patterns were checked for unique matches. The revised lifecycle behavior still needs timed in-game validation; no browser version or timed/quantitative results are claimed here. Chromium timer throttling may slow progress; browser freezing, tab discarding, and operating-system sleep cannot be prevented. The source patches depend on the game's lifecycle code structure; a changed or ambiguous anchor is skipped independently and can still require maintenance.

See [pokecatch-keepalive-greasyfork-description.md](pokecatch-keepalive-greasyfork-description.md) for the bilingual listing text.

## License

MIT. See [LICENSE](LICENSE).


