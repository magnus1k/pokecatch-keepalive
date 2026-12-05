// ==UserScript==
// @name         Poke'Catch Keep Alive
// @name:zh-CN   Poke'Catch 后台挂机保持
// @name:zh-TW   Poke'Catch 背景掛機維持
// @name:ja      Poke'Catch バックグラウンド維持
// @namespace    pokecatch-keepalive
// @version      1.1.1
// @description         Keep Poke'Catch running in background tabs.
// @description:zh-CN   防止 Poke'Catch 在后台标签页进入休眠。
// @description:zh-TW   防止 Poke'Catch 在背景分頁進入休眠。
// @description:ja      バックグラウンドタブでのスリープを防止します。
// @license      MIT
// @updateURL    https://raw.githubusercontent.com/magnus1k/pokecatch-keepalive/main/pokecatch-keepalive.user.js
// @downloadURL  https://raw.githubusercontent.com/magnus1k/pokecatch-keepalive/main/pokecatch-keepalive.user.js
// @match        https://pokecatch-online.app/*
// @run-at       document-start
// @sandbox      raw
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const PREFIX = '[PokéCatch Background Loop]';
  const APP_BUNDLE_RE = /^https:\/\/pokecatch-online\.app\/bundle\/app\.[\w-]+\.js(?:[?#].*)?$/i;
  const PATCHES = [
    {
      label: 'stale-tick loop guard',
      source: /if\(([\w$]+)\.time\(\)-\(\1\.S\.lastTick\?\?\1\.time\(\)\)>[\w$]+\)\{await [\w$]+\(\d+\),([\w$]+)=\1\.time\(\);continue\}/g,
      replacement: (match, clock, loopTime) => match.replace(
        /\{await [\w$]+\(\d+\),[\w$]+=[\w$]+\.time\(\);continue\}/,
        `{${loopTime}=${clock}.time()}`
      )
    },
    {
      label: 'heartbeat catch-up',
      source: /if\(([\w$]+)\|\|([\w$]+)\)\{\2=!1,([\w$]+)\(([\w$]+)\.S\.lastTick\);return\}/g,
      replacement: (match, gap, flag, catchUp, state) => match.replace(
        `${catchUp}(${state}.S.lastTick)`,
        `${state}.S.lastTick=${state}.time()`
      )
    }
  ];

  function debug(...args) {
    try {
      if (localStorage.getItem('pokecatch-bg-debug') === '1') {
        console.debug(PREFIX, ...args);
      }
    } catch (_) {
      // Storage can be unavailable; logging remains off.
    }
  }

  function defineGetter(target, prop, value) {
    try {
      Object.defineProperty(target, prop, {
        get: () => value,
        configurable: true
      });
    } catch (error) {
      debug(`Could not override ${prop}.`, error);
    }
  }

  function installVisibilitySpoof() {
    const docProto = Document.prototype;
    const nativeHiddenGetter = Object.getOwnPropertyDescriptor(docProto, 'hidden')?.get
      || Object.getOwnPropertyDescriptor(document, 'hidden')?.get;
    const isActuallyHidden = () => {
      try {
        return nativeHiddenGetter ? Boolean(nativeHiddenGetter.call(document)) : false;
      } catch (_) {
        return false;
      }
    };

    defineGetter(docProto, 'hidden', false);
    defineGetter(docProto, 'visibilityState', 'visible');
    if ('webkitHidden' in docProto) defineGetter(docProto, 'webkitHidden', false);
    if ('webkitVisibilityState' in docProto) defineGetter(docProto, 'webkitVisibilityState', 'visible');

    if (document.hidden !== false) defineGetter(document, 'hidden', false);
    if (document.visibilityState !== 'visible') defineGetter(document, 'visibilityState', 'visible');

    for (const prop of ['onvisibilitychange', 'onwebkitvisibilitychange']) {
      if (prop in docProto) {
        try {
          Object.defineProperty(docProto, prop, {
            get: () => null,
            set: () => {},
            configurable: true
          });
        } catch (error) {
          debug(`Could not override ${prop}.`, error);
        }
      }
    }

    const visibilityEvents = new Set(['visibilitychange', 'webkitvisibilitychange']);
    const nativeAddEventListener = EventTarget.prototype.addEventListener;
    const stopVisibility = event => {
      event.stopImmediatePropagation();
    };
    for (const type of visibilityEvents) {
      nativeAddEventListener.call(document, type, stopVisibility, true);
      nativeAddEventListener.call(window, type, stopVisibility, true);
    }

    EventTarget.prototype.addEventListener = function addEventListenerWithVisibilityGuard(type, listener, options) {
      if ((this === document || this === window) && visibilityEvents.has(type)) {
        debug(`Suppressed ${type} listener registration.`);
        return;
      }
      return nativeAddEventListener.call(this, type, listener, options);
    };

    if (typeof window.requestAnimationFrame === 'function' && typeof window.cancelAnimationFrame === 'function') {
      const nativeRAF = window.requestAnimationFrame.bind(window);
      const nativeCAF = window.cancelAnimationFrame.bind(window);
      const nativeSetTimeout = window.setTimeout.bind(window);
      const nativeClearTimeout = window.clearTimeout.bind(window);
      const pendingRafs = new Map();
      let rafSeq = 1;

      window.requestAnimationFrame = function requestAnimationFrameWithBgFallback(callback) {
        if (typeof callback !== 'function') {
          return nativeRAF(callback);
        }
        const id = rafSeq++;
        if (isActuallyHidden()) {
          const timerId = nativeSetTimeout(() => {
            pendingRafs.delete(id);
            callback(performance.now());
          }, 250);
          pendingRafs.set(id, { kind: 'timeout', handle: timerId });
        } else {
          const nativeId = nativeRAF(timestamp => {
            pendingRafs.delete(id);
            callback(timestamp);
          });
          pendingRafs.set(id, { kind: 'raf', handle: nativeId });
        }
        return id;
      };

      window.cancelAnimationFrame = function cancelAnimationFrameWithBgFallback(id) {
        const entry = pendingRafs.get(id);
        if (!entry) {
          nativeCAF(id);
          return;
        }
        pendingRafs.delete(id);
        if (entry.kind === 'timeout') {
          nativeClearTimeout(entry.handle);
        } else {
          nativeCAF(entry.handle);
        }
      };
    }

    debug('Page Visibility API spoof and background rAF fallback installed.');
  }

  installVisibilitySpoof();

  const nodeProto = Node.prototype;
  const nativeAppendChild = nodeProto.appendChild;
  let restored = false;
  let intercepted = false;

  function restoreAppendHook() {
    if (restored) return;
    restored = true;
    nodeProto.appendChild = nativeAppendChild;
  }

  function isAppBundle(url) {
    return typeof url === 'string' && APP_BUNDLE_RE.test(url);
  }

  function isAppPreload(node) {
    if (!(node instanceof HTMLLinkElement)) return false;
    return node.relList.contains('preload') && node.as === 'script' && isAppBundle(node.href);
  }

  function appendScript(parent, script) {
    return nativeAppendChild.call(parent, script);
  }

  async function fetchPatchAndAppend(parent, script, src) {
    let source;
    try {
      const response = await fetch(src, { credentials: 'same-origin', cache: 'force-cache' });
      if (!response.ok) throw new Error(`Bundle request returned HTTP ${response.status}`);
      source = await response.text();
    } catch (error) {
      debug('Could not read the app bundle; loading the original script.', error);
      appendScript(parent, script);
      return;
    }

    const patchHits = PATCHES.map(({ label, source: pattern }) => ({
      label,
      hits: typeof pattern === 'string'
        ? source.split(pattern).length - 1
        : [...source.matchAll(pattern)].length
    }));
    let applied = 0;
    for (const patch of PATCHES) {
      const { hits } = patchHits.find(({ label }) => label === patch.label);
      if (hits === 1) {
        source = source.replace(patch.source, patch.replacement);
        applied += 1;
      } else {
        debug('Skipping a background-loop patch because its anchor did not match exactly once.', {
          label: patch.label,
          hits
        });
      }
    }
    if (applied === 0) {
      debug('No bundle patches applied; loading the original script.', patchHits);
      appendScript(parent, script);
      return;
    }
    debug('Applied matching background-loop patches. Timer cadence and game rules are unchanged.', patchHits);

    let blobUrl;
    try {
      blobUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
      const originalOnLoad = script.onload;
      const originalOnError = script.onerror;
      const revoke = () => {
        if (blobUrl) {
          URL.revokeObjectURL(blobUrl);
          blobUrl = null;
        }
      };
      script.onload = function (event) {
        try { return originalOnLoad?.call(this, event); }
        finally { revoke(); }
      };
      script.onerror = function (event) {
        try { return originalOnError?.call(this, event); }
        finally { revoke(); }
      };
      script.src = blobUrl;
      appendScript(parent, script);
    } catch (error) {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      debug('Could not create the patched script; loading the original URL.', error);
      script.src = src;
      appendScript(parent, script);
    }
  }

  function appendChildWithAppPatch(node) {
    if (!intercepted && isAppPreload(node)) {
      // Avoid the boot loader's preload fetching a second, unpatched copy.
      node.removeAttribute('href');
      debug('Suppressed the app bundle preload so the source is fetched once for patching.');
      return nativeAppendChild.call(this, node);
    }

    if (!intercepted && node instanceof HTMLScriptElement && isAppBundle(node.src)) {
      intercepted = true;
      const parent = this;
      const src = node.src;
      restoreAppendHook();
      void fetchPatchAndAppend(parent, node, src);
      // The boot loader waits for this script's load event before adding the next bundle.
      return node;
    }

    return nativeAppendChild.call(this, node);
  }

  nodeProto.appendChild = appendChildWithAppPatch;
  debug('Early app-bundle hook installed.');
})();

