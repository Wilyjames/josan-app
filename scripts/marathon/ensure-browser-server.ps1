param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [int]$Port = 8931,
    [string]$ProfilePath = "$env:LOCALAPPDATA\JosanMarathon\browser-profile",
    [string]$HostAddress = "127.0.0.1",
    [string]$Viewport = "1440x900",
    [int]$StartupTimeoutSeconds = 180,
    [switch]$Restart
)

$ErrorActionPreference = "Stop"

$runtime = Join-Path $env:LOCALAPPDATA "JosanMarathon\runtime"
$pidFile = Join-Path $runtime "playwright-mcp-host.pid"
$runner = Join-Path $Repo "scripts\marathon\run-browser-server.ps1"

# Rotation du journal Playwright : sur 6 jours il grossit sans fin, et un
# disque plein est une cause d'arret que personne ne diagnostique. On tourne
# a 20 Mo, une seule generation conservee.
$pwLog = Join-Path $runtime "playwright-mcp-server.log"
try {
    if ((Test-Path $pwLog) -and ((Get-Item $pwLog).Length -gt 20MB)) {
        Move-Item $pwLog "$pwLog.old" -Force
    }
} catch {}

New-Item -ItemType Directory -Path $runtime -Force | Out-Null
New-Item -ItemType Directory -Path $ProfilePath -Force | Out-Null

function Test-Port {
    param([int]$P)
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $iar = $client.BeginConnect($HostAddress, $P, $null, $null)
        $ok = $iar.AsyncWaitHandle.WaitOne(750)
        if (-not $ok) {
            $client.Close()
            return $false
        }
        $client.EndConnect($iar)
        $client.Close()
        return $true
    } catch {
        return $false
    }
}

function Get-HostPid {
    if (-not (Test-Path $pidFile)) { return $null }
    try {
        $raw = (Get-Content $pidFile -Raw).Trim()
        if ($raw -match '^\d+$') { return [int]$raw }
    } catch {}
    return $null
}

function Test-OurHost {
    param([int]$ProcessId)
    if (-not $ProcessId) { return $false }
    try {
        $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$ProcessId" -ErrorAction Stop
        $portToken = "-Port $Port"
        return ($proc.CommandLine -and
                $proc.CommandLine -match [regex]::Escape("run-browser-server.ps1") -and
                $proc.CommandLine.Contains($portToken))
    } catch {
        return $false
    }
}

function Stop-OurTree {
    $pidValue = Get-HostPid
    if ($pidValue -and (Test-OurHost $pidValue)) {
        & taskkill.exe /PID $pidValue /T /F | Out-Null
        Start-Sleep -Seconds 2
    }
    Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
}

function Stop-OrphanProfileBrowser {
    # Only touch browser processes explicitly using the dedicated autopilot profile.
    try {
        $matches = Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object {
            $_.CommandLine -and
            $_.CommandLine -match [regex]::Escape($ProfilePath) -and
            ($_.Name -match '(?i)chrome|msedge|chromium')
        }

        foreach ($proc in $matches) {
            try {
                & taskkill.exe /PID $proc.ProcessId /T /F | Out-Null
            } catch {}
        }

        if ($matches) {
            Start-Sleep -Seconds 2
        }
    } catch {}
}

# ----------------------------------------------------------------------
#  DRAPEAU DE BLOCAGE. Un backend navigateur FIGE garde le port ouvert :
#  la sonde TCP repond, ensure dit READY, et le superviseur relance
#  worker apres worker contre un serveur qui ne repond plus a aucun
#  appel. Mesure du 17.08 (worker 6) : cinq appels browser_* en timeout
#  de 30 s d'affilee, sur trois outils differents, port 8931 ouvert.
#  Le port ne prouve que l'ecoute. Seul le worker sait si le backend
#  repond : il depose ce drapeau, nous seuls le levons - en forcant la
#  relance, et en l'effacant seulement quand le serveur est pret.
#  Tant que la relance echoue, le drapeau reste et le superviseur
#  reessaie toutes les 120 s au lieu de bruler un tick d'API.
# ----------------------------------------------------------------------
$wedgeFlag = Join-Path $Repo "docs\AUTOPILOT\local\BROWSER-WEDGED"
$wedged = Test-Path $wedgeFlag
$forceRestart = $Restart.IsPresent -or $wedged

function Clear-WedgeFlag {
    try {
        if (Test-Path $wedgeFlag) { Remove-Item $wedgeFlag -Force }
    } catch { }
}

if (-not (Test-Path $runner)) {
    Write-Output "BROWSER_SERVER_STATUS=MISSING_RUNNER"
    exit 2
}

if (-not (Get-Command npx -ErrorAction SilentlyContinue)) {
    Write-Output "BROWSER_SERVER_STATUS=NPX_NOT_FOUND"
    exit 3
}

$hostPid = Get-HostPid
$portOpen = Test-Port $Port
$ourHost = if ($hostPid) { Test-OurHost $hostPid } else { $false }

if ($forceRestart) {
    if ($wedged) {
        Write-Output "BROWSER_SERVER_NOTE=WEDGE_FLAG_SEEN"
    }
    Stop-OurTree
    $portOpen = Test-Port $Port
    if ($portOpen) {
        # Fichier PID perime : Stop-OurTree n'a rien tue et le port tient
        # toujours. On libere au moins le profil dedie avant d'abandonner,
        # sinon la relance suivante butera aussi sur le verrou Chromium.
        Stop-OrphanProfileBrowser
        $portOpen = Test-Port $Port
    }
    if ($portOpen) {
        # Le drapeau n'est PAS efface : la relance n'a pas abouti.
        Write-Output "BROWSER_SERVER_STATUS=PORT_OCCUPIED_AFTER_RESTART"
        exit 4
    }
}
elseif ($portOpen -and $ourHost) {
    Write-Output "BROWSER_SERVER_STATUS=READY"
    Write-Output "BROWSER_SERVER_PORT=$Port"
    Write-Output "BROWSER_SERVER_PID=$hostPid"
    exit 0
}
elseif ($portOpen -and -not $ourHost) {
    Write-Output "BROWSER_SERVER_STATUS=PORT_OCCUPIED_UNKNOWN"
    exit 5
}
elseif (-not $portOpen -and $ourHost) {
    # A host process exists but is not serving. Kill only the dedicated process tree.
    Stop-OurTree
}
elseif (-not $portOpen -and $hostPid) {
    Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
}

# If the MCP host is gone but a dedicated browser process survived, clear only
# that dedicated profile's orphan processes so Chromium can reacquire the lock.
Stop-OrphanProfileBrowser

$args = @(
    "-NoProfile",
    "-ExecutionPolicy", "Bypass",
    "-File", "`"$runner`"",
    "-Repo", "`"$Repo`"",
    "-Port", "$Port",
    "-ProfilePath", "`"$ProfilePath`"",
    "-HostAddress", $HostAddress,
    "-Viewport", $Viewport
)

$proc = Start-Process powershell.exe `
    -ArgumentList $args `
    -WorkingDirectory $Repo `
    -WindowStyle Hidden `
    -PassThru

Set-Content -Path $pidFile -Value $proc.Id -Encoding ascii

$deadline = (Get-Date).AddSeconds($StartupTimeoutSeconds)
while ((Get-Date) -lt $deadline) {
    if (Test-Port $Port) {
        # Serveur neuf en ecoute : le blocage constate par le worker est
        # leve, le drapeau peut tomber.
        Clear-WedgeFlag
        Write-Output "BROWSER_SERVER_STATUS=READY"
        Write-Output "BROWSER_SERVER_PORT=$Port"
        Write-Output "BROWSER_SERVER_PID=$($proc.Id)"
        exit 0
    }

    if ($proc.HasExited) {
        Write-Output "BROWSER_SERVER_STATUS=START_FAILED"
        Write-Output "BROWSER_SERVER_EXIT=$($proc.ExitCode)"
        exit 6
    }

    Start-Sleep -Seconds 2
}

Write-Output "BROWSER_SERVER_STATUS=START_TIMEOUT"
exit 7
