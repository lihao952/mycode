# DeepSeek Harness — Electron 桌面版

把本地运行的 DeepSeek Harness Web 客户端（`http://127.0.0.1:3080`）包成一个原生桌面应用。

## 特性

- 原生窗口：可缩放、最小化、全屏（`F11`），无浏览器地址栏。
- 自带菜单：`视图`（刷新 `Ctrl+R`、强制刷新 `Ctrl+Shift+R`、开发者工具 `Ctrl+Shift+I`、缩放、全屏）+ `帮助`。
- 外链自动交给系统浏览器打开。
- 服务未启动时显示友好重试页（可一键"重试"或"在浏览器中打开"）。
- 目标地址可通过环境变量 `DSH_WEB_URL` 覆盖（默认 `http://127.0.0.1:3080`）。

## 运行

需要 Node.js。**首次需联网**安装 Electron（本目录沙箱无法联网，所以请在你自己的电脑上执行）：

```bash
# 在 electron 目录下
npm install        # 安装 electron
npm start          # 启动桌面应用
```

> 因为本环境出网被封，我无法在这里 `npm install` 并验证 Electron 运行的二进制。请在你自己能联网的机器上执行上述命令即可。

## 打包成安装包（可选）

```bash
npm install -D electron-builder
npx electron-builder --win portable   # 生成单个便携 exe
npx electron-builder --win nsis       # 生成安装程序 exe
```

打包时若需要任务栏图标，请放一个 `icon` 字段或 `.ico` 到构建配置里（当前使用 `../assets/icon.png` 作为窗口图标）。

## 目录

- `main.js` — 主进程：创建窗口、菜单、处理加载失败与外链。
- `preload.js` — 安全桥接，暴露 `window.dshDesktop` 给离线重试页使用。
- `package.json` — electron 依赖与启动脚本。

## 安全

窗口启用了 `contextIsolation`、关闭了 `nodeIntegration`、开启 `sandbox`。仅用于加载本地可信地址。
