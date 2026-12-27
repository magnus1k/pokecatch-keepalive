# PokéCatch Keep Alive (Discontinued)

> **Status: Discontinued / Broken**
>
> This userscript is no longer maintained and has been replaced with a safe **no-op** in `v1.2.0`. Existing users who receive this update will no longer have any runtime overrides or bundle hooks applied. **Please uninstall this userscript.**

PokéCatch: <https://pokecatch-online.app/>

## Why it stopped working

Recent PokéCatch updates (verified against build `4683d5b759` / `v0.6.35` on 2026-12-27) introduced changes that make a pure userscript approach infeasible and risky:

1. **Strict Content-Security-Policy (CSP) blocks patched bundles:** The site now serves a `Content-Security-Policy` whose `script-src` does not allow `blob:`, `'unsafe-inline'`, or `'unsafe-eval'`. Any patched `app.*.js` loaded via a Blob URL is blocked by the browser, causing the game's loader to fall back to the original unpatched bundle.
2. **Bundle anchor drift:** The `heartbeat catch-up` pattern no longer matches the live `app.*.js` bundle (`hits: 0`).
3. **Native timing API audit (`S.patched`):** The game's `Clock` module periodically checks whether `Date`, `Date.now`, `performance.now`, `setTimeout`, `setInterval`, and `requestAnimationFrame` are native (`[native code]`). Overriding `window.requestAnimationFrame` causes the game to record the override in save data (`S.patched.requestAnimationFrame`).

## Recommended alternative

If you want PokéCatch to keep running while you work on other things, keep it in a **separate, non-minimized browser window** (for example, resized in a corner or placed on a second display, without being fully occluded). Because the browser treats the window as visible, native `requestAnimationFrame` and timers continue normally with no userscript or page modifications required.

## Cleanup

1. Remove **Poke'Catch Keep Alive** from Tampermonkey (or your userscript manager).
2. If you previously enabled debug logging, you can clear the flag in the game's developer console:

```js
localStorage.removeItem('pokecatch-bg-debug');
```

See [pokecatch-keepalive-greasyfork-description.md](pokecatch-keepalive-greasyfork-description.md) for the bilingual listing notice.

## License

MIT. See [LICENSE](LICENSE).
