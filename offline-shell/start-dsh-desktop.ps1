# ============================================================
#  DeepSeek Harness Desktop Shell (zero-dependency, Edge App mode)
#  - Checks the Harness server is up
#  - Locates Microsoft Edge (Chromium) and opens the GUI in App mode
#  - Override the URL with -Url or the DSH_WEB_URL env var
# ============================================================
param(
  [string]$Url = ''
)
$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

if ([string]::IsNullOrWhiteSpace($Url)) {
  $Url = if ($env:DSH_WEB_URL) { $env:DSH_WEB_URL } else { 'http://127.0.0.1:3080' }
}

# 1) Ping the harness server.
$serverUp = $false
try {
  $r = Invoke-WebRequest -Uri $Url -TimeoutSec 5 -UseBasicParsing
  $serverUp = ($r.StatusCode -ge 200 -and $r.StatusCode -lt 400)
} catch {
  $serverUp = $false
}

if (-not $serverUp) {
  Write-Host "警告: $Url 没有响应。" -ForegroundColor Yellow
  Write-Host "请先启动 DeepSeek Harness（运行 dsh web），或者稍后重试。" -ForegroundColor Yellow
  Write-Host "仍会尝试打开窗口..." -ForegroundColor DarkGray
} else {
  Write-Host "检测到 Harness 服务正在运行: $Url" -ForegroundColor Green
}

# 2) Locate Microsoft Edge.
$pf86 = [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
$pf = $env:ProgramFiles
$localAppData = $env:LocalAppData
$candidates = @(
  "$pf86\Microsoft\Edge\Application\msedge.exe",
  "$pf\Microsoft\Edge\Application\msedge.exe",
  "$localAppData\Microsoft\Edge\Application\msedge.exe"
) | Select-Object -Unique

$edge = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) {
  Write-Host "未找到 Microsoft Edge，将使用系统默认浏览器打开。" -ForegroundColor DarkGray
  Start-Process $Url
  return
}

Write-Host "使用 Edge: $edge" -ForegroundColor DarkGray

# 3) Launch Edge in App mode (no address bar) and return control.
Start-Process -FilePath $edge -ArgumentList @("--app=$Url", "--window-size=1440,920")
Write-Host "已打开桌面窗口: $Url" -ForegroundColor Green
