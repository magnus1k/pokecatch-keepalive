# PokéCatch Keep Alive — Greasy Fork description

## English

### Status: Discontinued (No-op release `v1.2.0`)

**This userscript no longer works and is no longer maintained.** Starting in `v1.2.0`, the script has been emptied into a safe no-op so existing installations stop modifying the page. **Please uninstall it from your userscript manager.**

### Why it was discontinued

Recent updates to PokéCatch (checked on 2026-12-27) broke this script and made the userscript approach unsafe:

- **Strict CSP:** The site now enforces a `Content-Security-Policy` that blocks `blob:` script execution, so patched game bundles cannot run.
- **Bundle changes:** The heartbeat catch-up patch anchor no longer matches the current bundle.
- **Native timer checks:** The game now periodically checks whether global timing functions (including `requestAnimationFrame`) are `[native code]` and records overrides into save data (`S.patched`).

### Alternative

Keep PokéCatch open in a **separate, non-minimized browser window** (for example, resized in a corner or on a second monitor). That keeps native timers and animation frames running without modifying the game.

---

## 简体中文

### 状态：已失效 / 停止维护（`v1.2.0` 空脚本版本）

**本脚本现已失效并停止维护。** 自 `v1.2.0` 起，脚本主体已清空为不执行任何修改的空脚本，以避免已安装用户继续触发异常或被记录修改。**请直接从油猴管理器中卸载本脚本。**

### 失效原因

根据 2026-12-27 对线上版本的核对，PokéCatch 近期更新导致纯油猴方案无法继续安全工作：

- **新增严格 CSP：** 网站已启用 `Content-Security-Policy`，禁止通过 `blob:` URL 执行修改后的游戏主包，所有主包补丁均无法生效。
- **主包代码变更：** 心跳离线追赶补丁的匹配锚点已失效。
- **新增原生计时函数检测：** 游戏会定期检测 `requestAnimationFrame` 等全局计时函数是否为原生 `[native code]`，检测到覆盖后会将记录写入存档（`S.patched`）。

### 替代方案

如需保持游戏运行，请将 PokéCatch 拖到**独立的浏览器窗口**中并保持**非最小化、不被完全遮挡**（例如缩放在屏幕角落或放在副屏）。这种方式无需任何脚本，也不会修改游戏或触发检测。
