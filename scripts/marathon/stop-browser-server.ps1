param(
    [string]$Repo = "C:\Users\wilfr\josan-app"
)

$ErrorActionPreference = "SilentlyContinue"

$runtime = Join-Path $env:LOCALAPPDATA "JosanAutopilot\runtime"
$pidFile = Join-Path $runtime "playwright-mcp-host.pid"

if (-not (Test-Path $pidFile)) {
    Write-Output "BROWSER_SERVER_STOP=NO_PID"
    exit 0
}

$raw = (Get-Content $pidFile -Raw).Trim()
if ($raw -notmatch '^\d+$') {
    Remove-Item $pidFile -Force
    Write-Output "BROWSER_SERVER_STOP=STALE_PID"
    exit 0
}

$pidValue = [int]$raw
try {
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$pidValue"
    if ($proc -and $proc.CommandLine -and $proc.CommandLine -match [regex]::Escape("run-persistent-browser-server.ps1")) {
        & taskkill.exe /PID $pidValue /T /F | Out-Null
        Start-Sleep -Seconds 2
        Write-Output "BROWSER_SERVER_STOP=STOPPED"
    } else {
        Write-Output "BROWSER_SERVER_STOP=PID_NOT_OURS"
    }
}
catch {
    Write-Output "BROWSER_SERVER_STOP=ALREADY_GONE"
}

Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
exit 0
