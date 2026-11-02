# ======================================================================
#  JOSAN MARATHON v6 - ETAT EN UN COUP D'OEIL (lecture seule, sans admin)
#
#  Lit les DEUX mondes : le planificateur/processus/port d'un cote, le
#  miroir non virtualise du depot de l'autre (docs/AUTOPILOT/local).
#  Ne modifie rien, ne demarre rien.
# ======================================================================

param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [string]$TaskName = "Josan Marathon v6",
    [int]$BrowserPort = 8931
)

$ErrorActionPreference = "SilentlyContinue"

$localDir = Join-Path $Repo "docs\AUTOPILOT\local"

Write-Host "==================== JOSAN MARATHON v6 ===================="

# --- Tache planifiee --------------------------------------------------
$t = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
if ($t) {
    $info = Get-ScheduledTaskInfo -TaskName $TaskName -ErrorAction SilentlyContinue
    Write-Host ("Tache planifiee : {0} (etat {1})" -f $TaskName, $t.State)
    if ($info) {
        Write-Host ("  derniere execution : {0} (resultat 0x{1:X})" -f $info.LastRunTime, $info.LastTaskResult)
        Write-Host ("  prochaine          : {0}" -f $info.NextRunTime)
    }
} else {
    Write-Host "Tache planifiee : ABSENTE - lancer scripts\marathon\install-marathon-task.ps1"
}

# --- Superviseur vivant ? (mutex, pas de grep auto-piegeant) ----------
$vivant = $false
try {
    # Meme portee que run-marathon.ps1 : "Global\" (machine), jamais "Local\"
    # (session). Les deux noms doivent rester identiques, sinon ce tableau de
    # bord annonce "absent" alors que le superviseur tient bien son verrou.
    $m = [System.Threading.Mutex]::OpenExisting("Global\JosanMarathonSupervisor-v6")
    $vivant = $true
    $m.Dispose()
} catch { }
Write-Host ("Superviseur     : {0}" -f $(if ($vivant) { "VIVANT (mutex tenu)" } else { "absent (resurrection <= 5 min si la tache existe)" }))

# --- Serveur navigateur ----------------------------------------------
$portOuvert = $false
try {
    $client = New-Object System.Net.Sockets.TcpClient
    $iar = $client.BeginConnect("127.0.0.1", $BrowserPort, $null, $null)
    if ($iar.AsyncWaitHandle.WaitOne(750)) { $client.EndConnect($iar) ; $portOuvert = $true }
    $client.Close()
} catch { }
Write-Host ("Navigateur      : port {0} {1}" -f $BrowserPort, $(if ($portOuvert) { "OUVERT" } else { "ferme" }))

# --- Flags ------------------------------------------------------------
$flags = @()
foreach ($f in @("STOP", "PAUSE", "DONE")) {
    if (Test-Path (Join-Path $localDir $f)) { $flags += $f }
}
Write-Host ("Flags           : {0}" -f $(if ($flags.Count) { $flags -join ", " } else { "aucun" }))

$desktopFlag = Join-Path ([Environment]::GetFolderPath("Desktop")) "JOSAN-MARATHON-BESOIN-DE-TOI.txt"
if (Test-Path $desktopFlag) {
    Write-Host "DRAPEAU BUREAU  : PRESENT - le marathon a besoin de toi :"
    Get-Content $desktopFlag | Select-Object -Skip 2 -First 3 | ForEach-Object { Write-Host "    $_" }
}

# --- Coffre + CLI -----------------------------------------------------
$coffre = Join-Path $env:LOCALAPPDATA "JosanMarathon\josan-login.credential.xml"
Write-Host ("Coffre DPAPI    : {0}" -f $(if (Test-Path $coffre) { "present" } else { "ABSENT - lancer scripts\marathon\setup-josan-credentials.ps1" }))

# --- Battement de coeur ----------------------------------------------
$hbPath = Join-Path $localDir "HEARTBEAT.json"
if (Test-Path $hbPath) {
    $hb = Get-Content $hbPath -Raw | ConvertFrom-Json
    Write-Host "Battement       : $($hb.ts)"
    Write-Host ("  etat={0} dernier_statut={1} ticks={2} fermes={3}" -f $hb.state, $hb.last_status, $hb.ticks_total, $hb.ticks_closed)
    if ($hb.waiting_why) { Write-Host ("  attend : {0} (jusqu'a {1})" -f $hb.waiting_why, $hb.waiting_until) }
    # Un superviseur peut respirer sans rien faire : c'est le battement de
    # BOUCLE qui le dit, pas le mutex (mesure du 19.08, 2 h 45 de mutisme).
    if ($hb.boucle_ts) {
        try {
            $age = [int]((Get-Date) - [datetime]$hb.boucle_ts).TotalMinutes
            if ($age -gt 20) {
                Write-Host ("  /!\ BOUCLE FIGEE depuis {0} min - le superviseur respire mais n'avance pas." -f $age)
                Write-Host "      Remede : stop-marathon.ps1 -Hart puis -Reprendre."
            } else {
                Write-Host ("  boucle : passage il y a {0} min" -f $age)
            }
        } catch { }
    }
} else {
    Write-Host "Battement       : aucun HEARTBEAT.json (superviseur jamais lance ?)"
}

# --- Capsule ----------------------------------------------------------
$resume = Join-Path $Repo "docs\AUTOPILOT\RESUME.md"
if (Test-Path $resume) {
    Write-Host "Capsule         :"
    # -Encoding UTF8 : le fichier est UTF-8 sans BOM ; sans ce parametre,
    # PS 5.1 le lit en ANSI et les accents deviennent illisibles.
    Get-Content $resume -Encoding UTF8 | Where-Object { $_ -match "^(PROTOCOL|PHASE|CURSOR|STATUS|NEXT_ACTION)=" } |
        Select-Object -First 5 | ForEach-Object { Write-Host "  $_" }
}

# --- Journal + campagne ----------------------------------------------
$logMiroir = Join-Path $localDir "SUPERVISOR.log"
if (Test-Path $logMiroir) {
    Write-Host "Journal (miroir depot, 8 dernieres lignes) :"
    Get-Content $logMiroir -Tail 8 | ForEach-Object { Write-Host "  $_" }
}

Write-Host "Derniers commits :"
& git -C $Repo log --oneline -5 2>$null | ForEach-Object { Write-Host "  $_" }

Write-Host "==========================================================="
exit 0
