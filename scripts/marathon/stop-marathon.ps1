# ======================================================================
#  JOSAN MARATHON v6 - ARRET / REPRISE (sans elevation)
#
#  Par defaut : pose STOP. Le worker en cours FINIT son tick (jamais de
#  travail a moitie grave), puis le superviseur sort ; chaque resurrection
#  voit STOP et ressort aussitot. La tache reste installee.
#
#  -Hart      : en plus, abat tout de suite worker + superviseur + serveur
#               navigateur. Le prochain worker adoptera le tick interrompu.
#  -Reprendre : retire STOP (et DONE si present) et relance la tache ; si
#               le droit manque, le filet des 5 minutes s'en charge seul.
# ======================================================================

param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [string]$TaskName = "Josan Marathon v6",
    [switch]$Hart,
    [switch]$Reprendre
)

$ErrorActionPreference = "Continue"

$localDir = Join-Path $Repo "docs\AUTOPILOT\local"
$stopFile = Join-Path $localDir "STOP"
$doneFile = Join-Path $localDir "DONE"

if ($Reprendre) {
    $retire = @()
    if (Test-Path $stopFile) { Remove-Item $stopFile -Force ; $retire += "STOP" }
    if (Test-Path $doneFile) { Remove-Item $doneFile -Force ; $retire += "DONE" }
    if ($retire.Count -gt 0) { Write-Host "Flags retires : $($retire -join ', ')" }
    else { Write-Host "Aucun flag a retirer." }
    try {
        Start-ScheduledTask -TaskName $TaskName -ErrorAction Stop
        Write-Host "Tache '$TaskName' relancee immediatement."
    } catch {
        Write-Host "Relance immediate refusee ($($_.Exception.Message))."
        Write-Host "Sans importance : le filet la relance dans <= 5 minutes."
    }
    exit 0
}

New-Item -ItemType Directory -Path $localDir -Force | Out-Null
New-Item -ItemType File -Path $stopFile -Force | Out-Null
Write-Host "STOP pose : le worker en cours finit son tick, puis tout s'arrete."
Write-Host "Reprise : powershell -File scripts\marathon\stop-marathon.ps1 -Reprendre"

if ($Hart) {
    Write-Host "Mode -Hart : arret immediat des processus."
    $motifs = @("run-marathon.ps1", "marathon-mcp.json")
    foreach ($m in $motifs) {
        Get-CimInstance Win32_Process -ErrorAction SilentlyContinue |
            Where-Object { $_.CommandLine -and $_.CommandLine -match [regex]::Escape($m) -and $_.ProcessId -ne $PID } |
            ForEach-Object {
                Write-Host "  arret PID $($_.ProcessId) ($($_.Name)) [$m]"
                & taskkill.exe /PID $_.ProcessId /T /F 2>$null | Out-Null
            }
    }
    $stopSrv = Join-Path $Repo "scripts\marathon\stop-browser-server.ps1"
    if (Test-Path $stopSrv) {
        & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $stopSrv -Repo $Repo | ForEach-Object { Write-Host "  $_" }
    }
    Write-Host "Note : la session navigateur devra peut-etre etre rejouee (AUTH_BOOTSTRAP)."
}
exit 0
