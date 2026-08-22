# DeepSeek Harness — 零依赖桌面壳（立即可用）

不下载任何东西，用 **Edge App 模式**把正在运行的 Harness Web 客户端（`http://127.0.0.1:3080`）开成一个独立、无地址栏的窗口，效果接近桌面 App。

## 使用

**最简单：双击 `start-dsh-desktop.cmd`** 即可。

或者，若想看到"服务是否在运行"的检测信息，用 PowerShell：

```powershell
powershell -ExecutionPolicy Bypass -File .\start-dsh-desktop.ps1
```

## 换成桌面快捷方式

在资源管理器打开本目录，右键 `start-dsh-desktop.cmd` → "发送到" → "桌面快捷方式"；
或运行一次：

```powershell
powershell -ExecutionPolicy Bypass -File .\create-desktop-shortcut.ps1
```

上述命令会在桌面创建 `DeepSeek Harness.lnk`，双击即可打开。

## 说明

- 依赖：**Microsoft Edge（Chromium）**。Windows 10/11 一般自带；机器上已检测到 Edge 151。
- 目标地址默认 `http://127.0.0.1:3080`，可用环境变量 `DSH_WEB_URL` 覆盖。
- 若 Harness 服务没启动，启动器会提示，但仍会打开窗口（此时页面会显示"连接不上"）。
- 这是"零依赖、现在就能用"的轻量方案；想要真正的原生应用（托盘、菜单、打包 exe），请用同一目录下 `electron\` 里的 Electron 版本。
