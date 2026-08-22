# DeepSeek Harness Desktop

把本地运行的 DeepSeek Harness Web 客户端（`http://127.0.0.1:3080`）打包成 Windows 桌面应用的两个方案。

```
dsh-desktop/
├─ electron/          # 方案一：真正的原生桌面应用（Electron）
│   ├─ package.json
│   ├─ main.js
│   ├─ preload.js
│   └─ README.md
├─ offline-shell/     # 方案二：零依赖桌面壳（Edge App 模式，立即可用）
│   ├─ start-dsh-desktop.cmd      ← 双击即可
│   ├─ start-dsh-desktop.ps1
│   ├─ create-desktop-shortcut.ps1
│   └─ README.md
├─ assets/
│   └─ icon.png        # 应用图标
└─ README.md
```

## 怎么选

| 方案 | 说明 | 何时用 |
|---|---|---|
| **`offline-shell`** | 用 Edge App 模式打开无地址栏独立窗口，**零依赖、现在就能用** | 想马上体验 |
| **`electron`** | 真·原生桌面 App：自带窗口、菜单、托盘、可打包 exe。需联网装依赖 | 想要正式桌面版 |

> 注意：当前生成环境（沙箱）出网被封，**无法在此 `npm install` 并运行 Electron**。请在你自己的、能联网的机器上执行 `electron\` 目录里的 `npm install && npm start`。`offline-shell` 不受影响，立刻可用。

## 快速开始（零依赖方案）

双击 `offline-shell\start-dsh-desktop.cmd`。

## 构建正式桌面版（Electron）

```bash
cd electron
npm install
npm start
```
详见 `electron\README.md`。

## 目标地址

默认 `http://127.0.0.1:3080`，可通过环境变量 `DSH_WEB_URL` 覆盖。
