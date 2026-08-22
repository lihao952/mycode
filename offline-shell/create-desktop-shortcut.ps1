# ============================================================
#  Create a desktop shortcut that runs the zero-dependency shell.
#  Run once:  powershell -ExecutionPolicy Bypass -File .\create-desktop-shortcut.ps1
# ============================================================
$ErrorActionPreference = 'Stop'

$launcher = Join-Path $PSScriptRoot 'start-dsh-desktop.cmd'
if (-not (Test-Path $launcher)) {
  Write-Error "找不到启动器: $launcher"
  exit 1
}

$desktop = [Environment]::GetFolderPath('Desktop')
$shortcut = Join-Path $desktop 'DeepSeek Harness.lnk'

$ws = New-Object -ComObject WScript.Shell
$sc = $ws.CreateShortcut($shortcut)
$sc.TargetPath = $launcher
$sc.WorkingDirectory = $PSScriptRoot
$sc.Description = 'DeepSeek Harness Desktop Shell'
$sc.IconLocation = "$env:SystemRoot\System32\shell32.dll,15"
$sc.Save()

Write-Host "已创建桌面快捷方式: $shortcut" -ForegroundColor Green
