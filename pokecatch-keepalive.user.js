// ==UserScript==
// @name         PokéCatch Keep Alive
// @name:zh-CN   PokéCatch 后台挂机助手
// @namespace    pokecatch-keepalive
// @version      1.0.0
// @description  A lightweight userscript that keeps PokéCatch running in background tabs.
// @description:zh-CN 轻量级用户脚本，在后台标签页中尽可能保持 PokéCatch 运行。
// @license      MIT
// @match        https://pokecatch-online.app/*
// @run-at       document-start
// @sandbox      raw
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const PREFIX = '[PokéCatch Background Loop]';
  const APP_BUNDLE_RE = /^https:\/\/pokecatch-online\.app\/bundle\/app\.[\w-]+\.js(?:[?#].*)?$/i;
  const SLEEP_BRANCH = 'if(document.hidden){await new Promise(b=>document.addEventListener("visibilitychange",b,{once:!0})),await a.Cloud.ready(),await Q(0),await a.CatchUp?.ready(),t=Ge.time();continue}';
  const REPLACEMENT = 'if(!1){await new Promise(b=>document.addEventListener("visibilitychange",b,{once:!0})),await a.Cloud.ready(),await Q(0),await a.CatchUp?.ready(),t=Ge.time();continue}';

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

    const hits = source.split(SLEEP_BRANCH).length - 1;
    if (hits !== 1) {
      debug(`Expected one known sleep branch, found ${hits}; loading the fetched bundle unchanged.`);
    } else {
      source = source.replace(SLEEP_BRANCH, REPLACEMENT);
      debug('Disabled the app bundle hidden-tab wait. Game rules and timers are unchanged.');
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

