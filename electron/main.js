'use strict';

const { app, BrowserWindow, Menu, shell, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// The DSH web app URL served by the harness. Overridable via DSH_WEB_URL.
const TARGET_URL = process.env.DSH_WEB_URL || 'http://127.0.0.1:3080';
const IS_DEV = process.argv.includes('--dev');

let mainWindow = null;

function iconPath() {
  return path.join(__dirname, '..', 'assets', 'icon.png');
}

// A friendly offline/retry page shown when the harness server is not reachable.
function serverDownHtml() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{height:100%;margin:0;background:#0f1115;color:#e6e8ec;
      font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:flex;
      align-items:center;justify-content:center}
    .box{text-align:center;max-width:520px;padding:32px}
    .dot{width:52px;height:52px;border-radius:14px;margin:0 auto 18px;
      background:linear-gradient(135deg,#4d6bfe,#7a5bff);display:flex;align-items:center;
      justify-content:center;font-size:22px;font-weight:700;color:#fff}
    h1{font-size:20px;margin:0 0 10px}
    p{color:#9aa1ab;line-height:1.6;margin:0 0 22px}
    code{background:#1a1e26;padding:2px 6px;border-radius:6px;color:#7dd3fc}
    .btn{display:inline-block;background:#4d6bfe;color:#fff;border:0;padding:10px 18px;
      border-radius:10px;font-size:14px;cursor:pointer;margin:4px}
    .btn.ghost{background:transparent;color:#cfd3da;border:1px solid #333a45}
  </style></head><body><div class="box">
    <div class="dot">H</div>
    <h1>DeepSeek Harness 服务未启动</h1>
    <p>无法连接到 <code>${TARGET_URL}</code>。<br>请先启动 Harness 服务（<code>dsh web</code>），或者稍后重试。</p>
    <button class="btn" onclick="window.dshDesktop.retry()">重试</button>
    <button class="btn ghost" onclick="window.dshDesktop.openInBrowser()">在浏览器中打开</button>
  </div></body></html>`;
}

function loadingHtml() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{height:100%;margin:0;background:#0f1115;color:#e6e8ec;
      font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
      display:flex;align-items:center;justify-content:center}
    .box{text-align:center}
    .spinner{width:44px;height:44px;margin:0 auto 20px;border:4px solid #2a3140;
      border-top-color:#4d6bfe;border-radius:50%;animation:spin 1s linear infinite}
    @keyframes spin{to{transform:rotate(360deg)}}
    p{color:#9aa1ab;font-size:15px;margin:0}
  </style></head><body><div class="box">
    <div class="spinner"></div>
    <p>正在连接 DeepSeek Harness…</p>
  </div></body></html>`;
}

function loadTarget() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.loadURL(TARGET_URL).catch(() => {});
}

// Build the skin from user files: assets/background.{png,jpg,jpeg,webp} (image) and
// assets/skin.css (theme rules). Both are re-read on EVERY load, so editing them and
// pressing Ctrl+R (reload) applies changes WITHOUT rebuilding the app.
function backgroundCss() {
  const fileTypes = [['png', 'image/png'], ['jpg', 'image/jpeg'], ['jpeg', 'image/jpeg'], ['webp', 'image/webp']];
  const dirs = [
    'F:\\deepseek\\dsh-desktop\\assets',
    path.join(__dirname, '..', 'assets'),
    path.join(app.getPath('userData'))
  ];
  // 1) background image -> data URL
  let bgUrl = '';
  for (const dir of dirs) {
    for (const [ext, mime] of fileTypes) {
      const file = path.join(dir, 'background.' + ext);
      if (fs.existsSync(file)) {
        bgUrl = 'data:' + mime + ';base64,' + fs.readFileSync(file).toString('base64');
        break;
      }
    }
    if (bgUrl) break;
  }
  // 2) skin.css theme rules (same dirs); fallback = minimal ink theme
  let skin = '';
  for (const dir of dirs) {
    const file = path.join(dir, 'skin.css');
    if (fs.existsSync(file)) { skin = fs.readFileSync(file, 'utf8'); break; }
  }
  if (!skin) {
    skin = `
      html { background: #0c0a08 ${bgUrl ? `url('${bgUrl}')` : ''} center / cover fixed !important; }
      body { background: transparent !important; }
      [class$="_root"], [class*="scrollBody"] { background-color: transparent !important; }
      [class$="_frame"] { background-color: rgba(18, 15, 12, 0.78) !important; }
    `;
  }
  // 3) expose the image as a CSS variable the skin uses
  return `:root { --dsh-bg-url: ${bgUrl ? `url('${bgUrl}')` : 'none'} !important; }\n` + skin;
}

function showServerDown() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(serverDownHtml()))
    .catch(() => {});
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 980,
    minHeight: 640,
    title: 'DeepSeek Harness',
    backgroundColor: '#0f1115',
    autoHideMenuBar: true,
    icon: iconPath(),
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // Keep in-app navigation to the harness origin; open anything else in the OS browser.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost')) {
      return { action: 'allow' };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('did-fail-load', (_e, code, desc, validatedURL) => {
    console.log('[fail-load]', code, desc, validatedURL);
    if (validatedURL === TARGET_URL) showServerDown();
  });
  mainWindow.webContents.on('did-finish-load', () => {
    console.log('[loaded] did-finish-load', TARGET_URL);
    const css = backgroundCss();
    if (css) mainWindow.webContents.insertCSS(css).catch(() => {});
  });
  mainWindow.webContents.on('console-message', (_e, level, message, line, sourceId) => {
    console.log('[renderer]', String(message).slice(0, 300));
  });
  mainWindow.webContents.on('did-fail-provisional-load', (_e, code, desc, url) => {
    console.log('[provisional-fail]', code, desc, url);
  });
  mainWindow.webContents.on('render-process-gone', (_e, details) => {
    console.log('[render-gone]', JSON.stringify(details));
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    loadTarget();
  });
  mainWindow.on('closed', () => { mainWindow = null; });

  // Show a loading splash first, then navigate to the app on ready.
  mainWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(loadingHtml())).catch(() => {});
}

function buildMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    {
      label: '视图',
      submenu: [
        { role: 'reload', accelerator: 'CmdOrCtrl+R' },
        { role: 'forceReload', accelerator: 'CmdOrCtrl+Shift+R' },
        { role: 'toggleDevTools', accelerator: isMac ? 'Alt+Cmd+I' : 'CmdOrCtrl+Shift+I' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen', accelerator: 'F11' }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '在浏览器中打开',
          click: () => shell.openExternal(TARGET_URL)
        },
        {
          label: '关于 DeepSeek Harness',
          click: () => dialog.showMessageBox(mainWindow, {
            type: 'info',
            title: 'DeepSeek Harness',
            message: 'DeepSeek Harness',
            detail: `桌面版已将本地 Web 客户端包裹为原生窗口。\n\n目标地址: ${TARGET_URL}\nElectron: ${process.versions.electron}`
          })
        }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// IPC for the offline/retry page and secure preload bridge.
ipcMain.on('retry-target', () => loadTarget());
ipcMain.on('open-browser', () => shell.openExternal(TARGET_URL));
ipcMain.handle('get-target-url', () => TARGET_URL);

// Single instance: a second launch focuses the existing window instead of
// stacking another (the repeated-window/instability problem).
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    buildMenu();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
