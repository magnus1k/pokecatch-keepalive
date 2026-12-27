// ==UserScript==
// @name         [Discontinued] Poke'Catch Keep Alive
// @name:zh-CN   [已失效] Poke'Catch 后台挂机保持
// @name:zh-TW   [已失效] Poke'Catch 背景掛機維持
// @name:ja      [動作終了] Poke'Catch バックグラウンド維持
// @namespace    pokecatch-keepalive
// @version      1.2.0
// @description         Discontinued no-op release. PokéCatch's CSP and native-timer checks broke this script; please uninstall it.
// @description:zh-CN   已失效的空脚本版本。因游戏新增 CSP 与原生定时器检测，本脚本已停止维护，请卸载。
// @description:zh-TW   已失效的空腳本版本。因遊戲新增 CSP 與原生計時器偵測，本腳本已停止維護，請解除安裝。
// @description:ja      動作終了（無効化済み）。ゲームのCSPおよびネイティブタイマー検知の導入により保守を終了しました。アンインストールしてください。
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

  // Discontinued (v1.2.0): intentionally a no-op.
  // PokéCatch now enforces a strict Content-Security-Policy (blocking blob: script
  // patching) and audits global timing APIs (including requestAnimationFrame) into
  // save data (S.patched). Please uninstall this userscript.
  try {
    if (localStorage.getItem('pokecatch-bg-debug') === '1') {
      console.debug('[PokéCatch Background Loop]', 'Discontinued no-op release (v1.2.0). Please uninstall this userscript.');
    }
  } catch (_) {
    // Storage can be unavailable; stay silent.
  }
})();
