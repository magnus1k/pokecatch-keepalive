# PokéCatch Keep Alive — Greasy Fork description

## English

### What it does

Keeps PokéCatch's normal game loop eligible to run while its tab is in the background. This is intended for tab switching and loss of window focus.

### How it works

At `document-start`, the script intercepts the game's app-bundle insertion. It avoids the bundle preload, fetches the app bundle from the same PokéCatch origin, and replaces one exact `document.hidden` wait branch in the current game build before executing the bundle from a Blob URL. The DOM insertion hook is restored after the app bundle is intercepted. If the expected code is missing or has changed, the fetched bundle is executed unchanged.

The script does not rewrite battle stats, experience multipliers, or drop probabilities. It does not accelerate timers, add gameplay/API requests, or send telemetry. The original game loop and its normal rules continue to run.

### Install and use

1. Install Tampermonkey or a compatible userscript manager that supports the `@sandbox raw` metadata key.
2. Open `pokecatch-keepalive.user.js`, copy its complete contents, and create a new userscript in the manager.
3. Save the script and reload `https://pokecatch-online.app/`.
4. To enable optional debug messages, run `localStorage.setItem('pokecatch-bg-debug', '1')` in the game's developer console. To disable them, run `localStorage.removeItem('pokecatch-bg-debug')`. Logging is off by default.

### Verified functionality

The user reports that the current version passed functional testing for background-tab operation. No specific browser version, test duration, battle count, experience measurement, or minimization result is claimed here.

### Known limitations

- Chromium may throttle background timers, so the game can progress more slowly while hidden.
- Browser page freezing/discarding and operating-system sleep cannot be prevented by a userscript.
- The patch depends on an exact code fragment in the game's current app bundle. If the game updates that code, the script fails open and runs the bundle unchanged.
- Browser or site policy may prevent Blob script execution. In that case, the game loader may retry the original bundle and the hidden-tab pause may remain active.

## 简体中文

### 功能

尽可能让 PokéCatch 在标签页切到后台或浏览器窗口失去焦点后，继续运行游戏原有主循环。

### 实现原理

脚本在 `document-start` 阶段拦截游戏主包的插入流程，阻止该主包的预加载，从 PokéCatch 同源地址获取主包，在当前游戏版本的代码中替换唯一匹配的 `document.hidden` 等待分支，再通过 Blob URL 执行主包。拦截到主包后会立即恢复 DOM 插入钩子。如果目标代码不存在或已变化，脚本会原样执行获取到的主包。

脚本不会改写战斗数值、经验倍率或掉落概率，不会加速计时器，不会额外发送游戏/API 请求，也不收集或发送遥测数据。游戏仍按原有主循环和规则运行。

### 安装与使用

1. 安装 Tampermonkey，或安装支持 `@sandbox raw` 元数据的兼容用户脚本管理器。
2. 打开 `pokecatch-keepalive.user.js`，复制全部内容，在管理器中新建用户脚本并粘贴。
3. 保存脚本，然后重新加载 `https://pokecatch-online.app/`。
4. 调试日志默认关闭。若需开启，在游戏开发者控制台执行 `localStorage.setItem('pokecatch-bg-debug', '1')`；关闭时执行 `localStorage.removeItem('pokecatch-bg-debug')`。

### 已验证功能

用户确认当前版本已通过后台标签挂机功能测试。这里不声称未提供的浏览器版本、测试时长、战斗次数、经验数据或最小化测试结果。

### 已知限制

- Chromium 可能限制后台定时器，页面隐藏后游戏速度仍可能下降。
- 用户脚本无法阻止浏览器冻结/丢弃页面，也无法阻止操作系统休眠。
- 脚本依赖游戏主包中的精确代码片段。游戏更新后若片段变化，脚本会放弃替换并原样运行主包。
- 浏览器或网站策略可能阻止 Blob 脚本执行；此时游戏加载器可能改为重试原始主包，后台暂停逻辑可能仍然生效。
