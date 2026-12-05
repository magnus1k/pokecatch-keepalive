# PokéCatch Keep Alive — Greasy Fork description

## English

### What it does

Keeps PokéCatch's normal game loop eligible to run while its tab is in the background. This is intended for tab switching and loss of window focus.

### How it works

At `document-start`, the script installs a runtime Page Visibility API guard that keeps `document.hidden` as `false` and `document.visibilityState` as `'visible'`, suppresses `visibilitychange` listeners on `document`/`window` while preserving `beforeunload`, and provides a `setTimeout` fallback for `requestAnimationFrame` callbacks only when the tab is actually hidden. This handles the hidden-page wait, hidden idle-save marker, visibility-triggered catch-up, and the heartbeat's paused-frame probe without patching those branches in the game bundle. It then intercepts the game's app-bundle insertion, suppresses the bundle preload, fetches the app bundle from the same PokéCatch origin, and applies two guarded patches for the stale-tick loop guard and the heartbeat catch-up trigger. Both patterns tolerate minifier renaming of local identifiers and only apply when matching exactly once; if none match, the script falls back to loading the original bundle while the runtime guards stay active. It executes patched bundles from a Blob URL and restores the DOM insertion hook immediately.

The script does not rewrite battle stats, experience multipliers, or drop probabilities. It does not accelerate timers, add gameplay/API requests, or send telemetry. While the page remains open, it suppresses offline catch-up caused solely by changing tab visibility; the original `beforeunload` save path remains in place for page exits.

### Install and use

1. Install Tampermonkey or a compatible userscript manager that supports the `@sandbox raw` metadata key.
2. Open `pokecatch-keepalive.user.js`, copy its complete contents, and create a new userscript in the manager.
3. Save the script and reload `https://pokecatch-online.app/`.
4. To enable optional debug messages, run `localStorage.setItem('pokecatch-bg-debug', '1')` in the game's developer console. To disable them, run `localStorage.removeItem('pokecatch-bg-debug')`. Logging is off by default.

### Verified functionality

The user reports that the current version passed functional testing for background-tab operation. No specific browser version, test duration, battle count, experience measurement, or minimization result is claimed here.

### Known limitations

- Chromium may throttle background timers, so the game can progress more slowly while hidden. This script does not defeat timer throttling.
- If the browser freezes the page, the loop cannot run during the freeze. The visibility-only offline catch-up is skipped when the page resumes; gameplay progress during a frozen interval may therefore be limited.
- The original page-exit save path is preserved so a normal refresh or close can still be treated as offline time by the game. Abrupt browser termination may not dispatch page-exit events.
- Browser page freezing/discarding and operating-system sleep cannot be prevented by a userscript.
- The remaining stale-tick patch depends on the structure of that loop guard. If its anchor is missing or ambiguous, the script falls back to loading the original bundle while keeping the runtime visibility guard active; a rewrite of that guard can still require maintenance.
- Browser or site policy may prevent Blob script execution. In that case, the game loader may retry the original bundle and the hidden-tab pause may remain active.

## 简体中文

### 功能

尽可能让 PokéCatch 在标签页切到后台或浏览器窗口失去焦点后，继续运行游戏原有主循环。

### 实现原理

脚本在 `document-start` 阶段先安装运行时 Page Visibility API 保护，将 `document.hidden` 保持为 `false`、`document.visibilityState` 保持为 `'visible'`，拦截 `document`/`window` 上的 `visibilitychange` 监听（同时完整保留 `beforeunload`），并在标签页实际处于后台时为 `requestAnimationFrame` 提供 `setTimeout` 兜底。这样无需修改对应游戏源码即可处理隐藏页等待、后台 idle 保存标记、切回页面触发的离线追赶以及心跳中的动画帧探针。随后脚本拦截游戏主包插入流程，阻止预加载，从 PokéCatch 同源获取主包，并仅对过期 tick 保护与心跳离线追赶触发应用两处经过校验的补丁。两项模式均可容忍压缩器重命名局部变量；仅当锚点恰好匹配一次时生效，若全部未命中则直接回退加载原始主包（运行时保护依然生效），并在拦截后立即恢复 DOM 插入钩子。

脚本不会改写战斗数值、经验倍率或掉落概率，不会加速计时器，不会额外发送游戏/API 请求，也不收集或发送遥测数据。页面保持打开时，脚本会跳过单纯由切换标签页触发的离线收益追赶；页面退出时仍保留游戏原有的 `beforeunload` 保存路径。

### 安装与使用

1. 安装 Tampermonkey，或安装支持 `@sandbox raw` 元数据的兼容用户脚本管理器。
2. 打开 `pokecatch-keepalive.user.js`，复制全部内容，在管理器中新建用户脚本并粘贴。
3. 保存脚本，然后重新加载 `https://pokecatch-online.app/`。
4. 调试日志默认关闭。若需开启，在游戏开发者控制台执行 `localStorage.setItem('pokecatch-bg-debug', '1')`；关闭时执行 `localStorage.removeItem('pokecatch-bg-debug')`。

### 已验证功能

用户确认当前版本已通过后台标签挂机功能测试。这里不声称未提供的浏览器版本、测试时长、战斗次数、经验数据或最小化测试结果。

### 已知限制

- Chromium 可能限制后台定时器，页面隐藏后游戏速度仍可能下降；脚本不能解除浏览器限流。
- 如果浏览器冻结页面，循环无法在冻结期间运行。页面恢复时会跳过仅由可见性变化触发的离线追赶，因此冻结期间实际推进可能有限。
- 页面退出时保留原有保存路径，正常刷新或关闭仍可由游戏按离线时间处理；浏览器异常终止时不保证会触发页面退出事件。
- 用户脚本无法阻止浏览器冻结/丢弃页面，也无法阻止操作系统休眠。
- 仅剩的过期 tick 保护补丁仍依赖对应代码结构。若锚点缺失或匹配不唯一，脚本会自动回退加载原始主包，同时保留运行时可见性保护；该保护逻辑改写后仍可能需要维护。
- 浏览器或网站策略可能阻止 Blob 脚本执行；此时游戏加载器可能改为重试原始主包，后台暂停逻辑可能仍然生效。
