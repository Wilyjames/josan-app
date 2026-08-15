param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [string]$ServerName = "josan-playwright",
    [int]$PreferredPort = 8931,
    [string]$ProfilePath = "$env:LOCALAPPDATA\JosanAutopilot\browser-profile",
    [string]$Viewport = "1440x900",
    [int]$PortSearchCount = 20
)

$ErrorActionPreference = "Stop"

# ------------------------------------------------------------------
#  Poste Josan : Windows PowerShell 5.1, pas de pwsh 7.
#  En 5.1, quand la sortie d'erreur d'un EXE est REDIRIGEE (2>&1), chaque
#  ligne devient un ErrorRecord — et sous ErrorActionPreference=Stop elle
#  TERMINE le script. Or « claude mcp get » ecrit sur stderr quand le
#  serveur n'existe pas encore : c'est sa REPONSE, pas une panne, et c'est
#  precisement le cas du premier passage.
#  Le contrat de ce script est le CODE DE SORTIE, jamais le flux d'erreur :
#  on neutralise donc Stop autour des appels natifs, et autour d'eux seuls.
# ------------------------------------------------------------------
function Invoke-Natif {
    param([scriptblock]$Appel)
    $sauve = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try { & $Appel } finally { $ErrorActionPreference = $sauve }
}

Set-Location $Repo

function Test-Port {
    param([int]$P)
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $iar = $client.BeginConnect("127.0.0.1", $P, $null, $null)
        $ok = $iar.AsyncWaitHandle.WaitOne(400)
        if (-not $ok) { $client.Close(); return $false }
        $client.EndConnect($iar)
        $client.Close()
        return $true
    } catch { return $false }
}

$runtime = Join-Path $env:LOCALAPPDATA "JosanAutopilot\runtime"
$pidFile = Join-Path $runtime "playwright-mcp-host.pid"
$existingPort = $null

# If a dedicated server from an earlier v5.4 bootstrap is already alive, prefer its configured port.
$cfgPath = Join-Path $Repo "docs\AUTOPILOT\local\SUPERVISOR-CONFIG.json"
if (Test-Path $cfgPath) {
    try {
        $old = Get-Content $cfgPath -Raw | ConvertFrom-Json
        if ($old.browser_port) { $existingPort = [int]$old.browser_port }
    } catch {}
}

$port = if ($existingPort) { $existingPort } else { $PreferredPort }

# If the chosen port is occupied but not by our current dedicated host, pick another free port.
if (Test-Port $port) {
    $ours = $false
    if (Test-Path $pidFile) {
        try {
            $pidValue = [int]((Get-Content $pidFile -Raw).Trim())
            $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$pidValue"
            $ours = ($proc -and $proc.CommandLine -match [regex]::Escape("run-persistent-browser-server.ps1"))
        } catch {}
    }
    if (-not $ours) {
        $found = $false
        for ($p = $PreferredPort; $p -lt ($PreferredPort + $PortSearchCount); $p++) {
            if (-not (Test-Port $p)) {
                $port = $p
                $found = $true
                break
            }
        }
        if (-not $found) {
            Write-Output "PERSISTENT_BROWSER_STATUS=NO_FREE_PORT"
            exit 10
        }
    }
}

$ensure = Join-Path $Repo "scripts\ensure-persistent-browser-server.ps1"
$out = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $ensure `
    -Repo $Repo `
    -Port $port `
    -ProfilePath $ProfilePath `
    -Viewport $Viewport

if ($LASTEXITCODE -ne 0 -or (($out | Out-String) -notmatch "BROWSER_SERVER_STATUS=READY")) {
    $out
    Write-Output "PERSISTENT_BROWSER_STATUS=SERVER_FAILED"
    exit 11
}

$endpoint = "http://127.0.0.1:$port/mcp"

# Keep a private, local-scope MCP entry for this repo. It connects to the long-lived server.
$get = Invoke-Natif { & claude mcp get $ServerName 2>&1 }
$getText = ($get | Out-String)
$needsConfig = $true

if ($LASTEXITCODE -eq 0 -and $getText -match [regex]::Escape($endpoint)) {
    $needsConfig = $false
}

if ($needsConfig) {
    # Remove only the effective entry with this dedicated name; ignore not-found.
    # « ignorer » suppose que le refus ne tue pas le script : en 5.1, meme
    # « 2>$null » fabrique un ErrorRecord terminant. D'ou Invoke-Natif ici aussi.
    Invoke-Natif { & claude mcp remove $ServerName 2>$null | Out-Null }

    Invoke-Natif { & claude mcp add --transport http --scope local $ServerName $endpoint }
    if ($LASTEXITCODE -ne 0) {
        Write-Output "PERSISTENT_BROWSER_STATUS=MCP_ADD_FAILED"
        exit 12
    }
}

$list = Invoke-Natif { & claude mcp list 2>&1 }
$listText = ($list | Out-String)

if ($LASTEXITCODE -ne 0) {
    $listText
    Write-Output "PERSISTENT_BROWSER_STATUS=MCP_LIST_FAILED"
    exit 13
}

$serverLine = ($listText -split "`r?`n" | Where-Object { $_ -match [regex]::Escape($ServerName) } | Select-Object -First 1)

if (-not $serverLine) {
    $listText
    Write-Output "PERSISTENT_BROWSER_STATUS=MCP_NOT_LISTED"
    exit 14
}

if ($serverLine -match '(?i)failed|rejected|pending approval|needs authentication') {
    Write-Output $serverLine
    Write-Output "PERSISTENT_BROWSER_STATUS=MCP_NOT_HEALTHY"
    exit 15
}

Write-Output "PERSISTENT_BROWSER_STATUS=READY"
Write-Output "PERSISTENT_BROWSER_SERVER=$ServerName"
Write-Output "PERSISTENT_BROWSER_PERMISSION=mcp__${ServerName}__*"
Write-Output "PERSISTENT_BROWSER_ENDPOINT=$endpoint"
Write-Output "PERSISTENT_BROWSER_PORT=$port"
Write-Output "PERSISTENT_BROWSER_PROFILE=$ProfilePath"
exit 0
