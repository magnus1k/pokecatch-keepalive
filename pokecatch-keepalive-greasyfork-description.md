# PokéCatch Keep Alive — Greasy Fork description

## English

### What it does

Keeps PokéCatch's normal game loop eligible to run while its tab is in the background. This is intended for tab switching and loss of window focus.

### How it works

At `document-start`, the script intercepts the game's app-bundle insertion. It avoids the bundle preload, fetches the app bundle from the same PokéCatch origin, and applies four guarded background lifecycle patches: the hidden-page wait, hidden idle-save marker, stale-tick guard, and visibility-triggered offline catch-up. The patterns tolerate minifier renaming of local identifiers while retaining the expected code structure. Each patch is applied only when its anchor matches exactly once; a missing or ambiguous anchor skips only that patch, while other verified patches can still apply. It then executes the bundle from a Blob URL and restores the DOM insertion hook.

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
- The patches depend on the structure of the game's lifecycle code. If an anchor is missing or ambiguous, that patch is skipped independently; a game logic change can still require maintenance.
- Browser or site policy may prevent Blob script execution. In that case, the game loader may retry the original bundle and the hidden-tab pause may remain active.

## 简体中文

### 功能

尽可能让 PokéCatch 在标签页切到后台或浏览器窗口失去焦点后，继续运行游戏原有主循环。

### 实现原理

脚本在 `document-start` 阶段拦截游戏主包的插入流程，阻止该主包的预加载，从 PokéCatch 同源地址获取主包，并应用四处经过校验的后台生命周期补丁：隐藏页等待、后台 idle 保存标记、过期 tick 保护，以及切回页面时触发的离线追赶。匹配模式可容忍压缩器重命名局部变量，同时仍要求代码结构符合预期。每项补丁仅在锚点恰好匹配一次时应用；某项缺失或匹配不唯一时只跳过该项，其他已验证的补丁仍可应用。随后通过 Blob URL 执行主包，并立即恢复 DOM 插入钩子。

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
- 脚本依赖游戏生命周期代码的结构。若锚点缺失或匹配不唯一，对应补丁会单独跳过；游戏逻辑改写后仍可能需要维护。
- 浏览器或网站策略可能阻止 Blob 脚本执行；此时游戏加载器可能改为重试原始主包，后台暂停逻辑可能仍然生效。
