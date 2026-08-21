<p align="center"><b>简体中文</b> | <a href="README.en.md">English</a></p>

# dsh-plugin-restart-desktop

在左下角侧边栏**设置（Settings）行**内、设置按钮右侧添加一个 **「重启Desktop」** 圆形图标按钮（摆放与实现参考 `dsh-niao-quick-open` 的「硬性重启」按钮），点击后先弹二次确认框，确认后调用桌面主进程的 `desktopActions.requestRestart()`（Electron `app.relaunch()`）**有序重启 DSH Desktop**。

## 行为语义

- 按钮直接注入在侧边栏脚部设置行（`sidebar.settings` 设置行的布局盒内），absolute 定位在设置按钮右侧（`right: 44px`，避开 niao 的 `right: 8px` 位置），**永远位于侧边栏底部可视区内**，不会被脚部操作堆叠挤出可视范围；
- 图标按钮（28×28），悬停显示「重启Desktop」提示气泡；hover 变红提示为危险操作；
- **文案接入 DSH 语言系统**（设置 → 通用设置 → 语言）：注册 `zh` / `en` 双语词典，按钮气泡、确认框、等待层、错误提示随当前语言自动切换，**切换语言后立即生效**（`locale.subscribe` 实时刷新，无需重启）；
- 点击后弹出**二次确认框**（取消 / 确认重启），确认后显示「正在重启 DSH Desktop…」等待层；主机端把重启延后一个宏任务，确保 RPC 应答先送达再触发进程 relaunch；
- 侧边栏**收起**（窄栏 56px rail）时只放得下设置图标，**跳过注入**（展开后由 MutationObserver / 兜底轮询自动补回）——与 niao-quick-open 一致；
- 仅在 **desktop** profile 生效（`desktopActions` 服务由桌面主进程提供）；headless `web` profile 下该方法返回 `{ ok: false }`，客户端弹出「重启失败」提示优雅降级。

## 架构

一个 DSH 插件包同时声明：

- `dsh.bundle.patch` —— 指向 `cordis.patch.yml`，作为 bundle 被 profile 组装；
- `dsh.client` —— 声明浏览器侧模块（`./client`），由 `dsh-client-modules` 注入 `window.__DSH_BOOT__`；
- `main` —— 主机侧入口 `lib/index.js`。

### 主机侧（Host，`lib/index.js` + `lib/typert.host.js`）

`RestartDesktopService extends TypertRemoteService` 注册 Cordis 服务 `restartDesktop`，通过 `./typert` 的 `TYPERT` 清单由 `@deepseek-ai/dsh-typert-loader` 自动注册为可被客户端调用的 Remote：

- `restart()` —— 读取可选服务 `desktopActions`，延后一个宏任务调用 `requestRestart()`，返回 `{ ok: true }`；服务不可用时返回 `{ ok: false, error }`。

### 浏览器侧（Client，`lib/client.js`）

- 挂载 `restartDesktop` Remote；
- **不再注册 `sidebar.footer.action` 槽位**（该槽位在脚部与 `cordis-panel`、`community-market` 等 occupant 纵向堆叠，多个条目会把按钮挤出侧栏可视区、被裁剪不可见）；
- 改为参考 niao-quick-open 的 DOM 注入方案：`findSettingsArea()` 多级回退定位设置行（`[data-slot="sidebar.settings"]` → `[class*="settingsArea"]` → 设置触发器父容器），在设置行布局盒内 absolute 注入 28×28 图标按钮；
- `MutationObserver`（rAF 合并）+ 兜底轮询（20s）保证 React 重渲染/收起展开后按钮自动补回，幂等（`data-rdt-rst` 标记）；
- **语言接入**：`locale.register("restartDesktop", { zh, en })` 注册双语词典，`locale.bind("restartDesktop")` 绑定翻译函数（调用时读当前语言），`locale.subscribe()` 监听切换即时刷新按钮气泡文案；
- 二次确认框 + 重启等待层全部使用 `--dsw-alias-*` 主题变量，亮/暗主题自动适配。

## 安装（desktop profile）

本插件为桌面专用，只需注册进 desktop profile：

1. 把本目录加入 desktop profile 的 `dependencies` 与 `dsh.profile.bundles`；
2. 在 profile 目录执行 `pnpm install`；
3. 重启 DSH Desktop。

> 详见工作区根目录 `DSH-Desktop-插件开发与安装指南.md` 一.4 与二.7。

## License

MIT。见 [LICENSE](LICENSE)。English docs: [README.en.md](README.en.md)。
