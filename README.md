# PokéCatch Keep Alive

A lightweight userscript that keeps PokéCatch running in background tabs.

PokéCatch: <https://pokecatch-online.app/>

## What it does

The game pauses its main battle loop when the page is hidden and later processes the elapsed time through its offline catch-up logic. This userscript targets that specific hidden-tab wait branch so the normal game loop can continue while the tab is in the background.

At `document-start`, it intercepts insertion of the app bundle, suppresses that bundle's preload, fetches it from the same PokéCatch origin, and replaces one exact source fragment before executing the result through a Blob URL. It restores the DOM insertion hook as soon as the app bundle is intercepted. If the expected fragment is missing or changed, it executes the fetched bundle unchanged.

The script does not modify battle stats, experience multipliers, drop probabilities, timer intervals, or game network requests. Chromium can still throttle background timers, and browsers can freeze or discard pages.

## Install

1. Install Tampermonkey or another userscript manager that supports `@sandbox raw`.
2. Open [`pokecatch-keepalive.user.js`](pokecatch-keepalive.user.js) and install it in the userscript manager.
3. Reload PokéCatch at <https://pokecatch-online.app/>.

The script has optional debug logging, off by default. To enable it in the game's developer console, run:

```js
localStorage.setItem('pokecatch-bg-debug', '1');
```

To turn logging off:

```js
localStorage.removeItem('pokecatch-bg-debug');
```

## Verification and limitations

The current version has been reported as passing functional testing for background-tab operation. No browser version or timed/quantitative results are claimed here. Chromium timer throttling may slow progress; browser freezing, tab discarding, and operating-system sleep cannot be prevented. The source patch depends on a specific fragment in the current game bundle and will fail open if that fragment changes.

See [pokecatch-keepalive-greasyfork-description.md](pokecatch-keepalive-pokecatch-keepalive-greasyfork-description.md) for the bilingual listing text.

## License

MIT. See [LICENSE](LICENSE).

