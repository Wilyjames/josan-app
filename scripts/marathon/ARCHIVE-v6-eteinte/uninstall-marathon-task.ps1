# ======================================================================
#  JOSAN MARATHON v6 - DESINSTALLATION
#
#  Ordre impose par l'architecture : d'abord poser STOP (une resurrection
#  concurrente le verrait et sortirait), puis retirer la tache, puis
#  seulement abattre les processus. -PurgeDaten efface aussi le dossier
#  %LOCALAPPDATA%\JosanMarathon (profil navigateur, coffre, journaux).
# ======================================================================

param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [string]$TaskName = "Josan Marathon v6",
    [switch]$PurgeDaten
)

$ErrorActionPreference = "Continue"

$estAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
    ).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $estAdmin) {
    Write-Host "Elevation requise - une invite UAC va s'ouvrir."
    $moi = $MyInvocation.MyCommand.Path
    $liste = @("-NoProfile", "-ExecutionPolicy", "Bypass", "-NoExit",
        "-File", "`"$moi`"", "-Repo", "`"$Repo`"", "-TaskName", "`"$TaskName`"")
    if ($PurgeDaten) { $liste += "-PurgeDaten" }
    Start-Process powershell.exe -Verb RunAs -ArgumentList $liste
    Write-Host "Le resultat s'affiche dans la fenetre elevee."
    exit 0
}

# 1. STOP d'abord : toute resurrection en cours sortira d'elle-meme.
$stopFile = Join-Path $Repo "docs\AUTOPILOT\local\STOP"
try {
    New-Item -ItemType Directory -Path (Split-Path -Parent $stopFile) -Force | Out-Null
    New-Item -ItemType File -Path $stopFile -Force | Out-Null
    Write-Host "STOP pose."
} catch { }

# 2. La tache.
$t = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
if ($t) {
    try { Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue } catch { }
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
    $encore = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    if ($encore) { Write-Host "ECHEC : la tache existe encore." ; exit 1 }
    Write-Host "Tache '$TaskName' supprimee (verifie)."
} else {
    Write-Host "Tache '$TaskName' deja absente."
}

# 3. Les processus. Motifs distinctifs, et jamais notre propre PID
#    (lecon : un filtre sur la ligne de commande se matche lui-meme).
$motifs = @("run-marathon.ps1", "run-browser-server.ps1", "marathon-mcp.json")
foreach ($m in $motifs) {
    Get-CimInstance Win32_Process -ErrorAction SilentlyContinue |
        Where-Object { $_.CommandLine -and $_.CommandLine -match [regex]::Escape($m) -and $_.ProcessId -ne $PID } |
        ForEach-Object {
            Write-Host "  arret PID $($_.ProcessId) ($($_.Name)) [$m]"
            & taskkill.exe /PID $_.ProcessId /T /F 2>$null | Out-Null
        }
}

# 4. Le serveur navigateur par la voie propre, au cas ou.
$stopSrv = Join-Path $Repo "scripts\marathon\stop-browser-server.ps1"
if (Test-Path $stopSrv) {
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $stopSrv -Repo $Repo | ForEach-Object { Write-Host "  $_" }
}

# 5. Donnees locales, seulement sur demande explicite.
if ($PurgeDaten) {
    $home_ = Join-Path $env:LOCALAPPDATA "JosanMarathon"
    if (Test-Path $home_) {
        Remove-Item $home_ -Recurse -Force -ErrorAction SilentlyContinue
        Start-Sleep -Seconds 2
        if (Test-Path $home_) { Remove-Item $home_ -Recurse -Force -ErrorAction SilentlyContinue }
        Write-Host "Donnees locales : $home_ supprime = $(-not (Test-Path $home_))"
    }
    $flag = Join-Path ([Environment]::GetFolderPath("Desktop")) "JOSAN-MARATHON-BESOIN-DE-TOI.txt"
    if (Test-Path $flag) { Remove-Item $flag -Force -ErrorAction SilentlyContinue }
}

Write-Host "Desinstallation terminee."
exit 0
