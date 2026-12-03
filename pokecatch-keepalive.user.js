// ==UserScript==
// @name         Poke'Catch Keep Alive
// @name:zh-CN   Poke'Catch 后台挂机保持
// @name:zh-TW   Poke'Catch 背景掛機維持
// @name:ja      Poke'Catch バックグラウンド維持
// @namespace    pokecatch-keepalive
// @version      1.0.2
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
      label: 'hidden-tab wait',
      source: 'if(document.hidden){await new Promise(b=>document.addEventListener("visibilitychange",b,{once:!0})),await a.Cloud.ready(),await Y(0),await a.CatchUp?.ready(),t=Ge.time();continue}',
      replacement: 'if(!1){await new Promise(b=>document.addEventListener("visibilitychange",b,{once:!0})),await a.Cloud.ready(),await Y(0),await a.CatchUp?.ready(),t=Ge.time();continue}'
    },
    {
      label: 'hidden idle-save marker',
      source: 'Ge.save(document.hidden?{idle:!0}:void 0)',
      replacement: 'Ge.save(void 0)'
    },
    {
      label: 'stale-tick loop guard',
      source: 'if(Ge.time()-(Ge.S.lastTick??Ge.time())>Vo){await go(500),t=Ge.time();continue}',
      replacement: 'if(Ge.time()-(Ge.S.lastTick??Ge.time())>Vo){t=Ge.time()}'
    },
    {
      label: 'visibility-triggered catch-up',
      source: 'document.addEventListener("visibilitychange",()=>{if(document.hidden){W();return}ve=!0,D=!1,ra(F.S.lastTick)})',
      replacement: 'document.addEventListener("visibilitychange",()=>{if(document.hidden){!fe&&!a.Update?.keepTick&&!D&&(F.S.lastTick=F.time()),F.save();return}ve=!0,D=!1,T=Date.now(),F.S.lastTick=F.time()})'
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

    const patchHits = PATCHES.map(({ label, source: needle }) => ({
      label,
      hits: source.split(needle).length - 1
    }));
    const failedPatch = patchHits.find(({ hits }) => hits !== 1);
    if (failedPatch) {
      debug('Expected each known game branch exactly once; leaving the app bundle unchanged.', patchHits);
    } else {
      for (const patch of PATCHES) {
        source = source.replace(patch.source, patch.replacement);
      }
      debug('Applied the background-loop patches. Timer cadence and game rules are unchanged.');
    }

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

