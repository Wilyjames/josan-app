param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [string]$Model = "opus",
    [int]$MaxTurns = 220,
    [string]$BrowserMcpName = "josan-playwright",
    [string]$BrowserMcpPermission = "mcp__josan-playwright__*",
    [string]$BrowserEndpoint = "http://127.0.0.1:8931/mcp",
    [int]$BrowserPort = 8931,
    [string]$BrowserProfile = "$env:LOCALAPPDATA\JosanAutopilot\browser-profile"
)

$ErrorActionPreference = "Continue"

$PromptFile = Join-Path $Repo "docs\AUTOPILOT\PROMPT.md"
$LocalDir = Join-Path $Repo "docs\AUTOPILOT\local"
$PauseFile = Join-Path $LocalDir "PAUSE"
$StopFile = Join-Path $LocalDir "STOP"
$DoneFile = Join-Path $LocalDir "DONE"
$HeartbeatFile = Join-Path $LocalDir "HEARTBEAT.json"

$SupervisorConfigFile = Join-Path $LocalDir "SUPERVISOR-CONFIG.json"
if (Test-Path $SupervisorConfigFile) {
    try {
        $cfg = Get-Content $SupervisorConfigFile -Raw | ConvertFrom-Json
        if (-not $PSBoundParameters.ContainsKey("Model") -and $cfg.model) {
            $Model = [string]$cfg.model
        }
        if (-not $PSBoundParameters.ContainsKey("MaxTurns") -and $cfg.max_turns) {
            $MaxTurns = [int]$cfg.max_turns
        }
        if (-not $PSBoundParameters.ContainsKey("BrowserMcpName") -and $cfg.browser_mcp_name) {
            $BrowserMcpName = [string]$cfg.browser_mcp_name
        }
        if (-not $PSBoundParameters.ContainsKey("BrowserMcpPermission") -and $cfg.browser_mcp_permission) {
            $BrowserMcpPermission = [string]$cfg.browser_mcp_permission
        }
        if (-not $PSBoundParameters.ContainsKey("BrowserEndpoint") -and $cfg.browser_endpoint) {
            $BrowserEndpoint = [string]$cfg.browser_endpoint
        }
        if (-not $PSBoundParameters.ContainsKey("BrowserPort") -and $cfg.browser_port) {
            $BrowserPort = [int]$cfg.browser_port
        }
        if (-not $PSBoundParameters.ContainsKey("BrowserProfile") -and $cfg.browser_profile) {
            $BrowserProfile = [string]$cfg.browser_profile
        }
    }
    catch {
        Write-Host "Configuration superviseur illisible: $($_.Exception.Message)"
        exit 3
    }
}

if ([string]::IsNullOrWhiteSpace($BrowserMcpPermission)) {
    Write-Host "Permission MCP navigateur non configuree."
    exit 4
}

$RuntimeDir = Join-Path $env:LOCALAPPDATA "JosanAutopilot\runtime"
$SupervisorLog = Join-Path $RuntimeDir "SUPERVISOR.log"
$StdoutFile = Join-Path $RuntimeDir "last-worker.json"
$StderrFile = Join-Path $RuntimeDir "last-worker.err"

New-Item -ItemType Directory -Path $LocalDir -Force | Out-Null
New-Item -ItemType Directory -Path $RuntimeDir -Force | Out-Null

# ----------------------------------------------------------------------
#  Le CLI « claude » doit etre resolu par le superviseur LUI-MEME.
#
#  Il est livre avec l'application de bureau, dans un dossier VERSIONNE qui
#  n'est pas dans le PATH par defaut. Selon QUI lance ce script (tache
#  planifiee, fenetre PowerShell, processus enfant d'un autre outil), le PATH
#  herite n'est pas le meme — et quand « claude » manque, la panne est
#  silencieuse et TROMPEUSE : CommandNotFoundException est une erreur
#  TERMINANTE, donc le script meurt a la ligne « claude mcp get », le bloc
#  finally s'execute, et le journal ne montre qu'un START suivi d'un END une
#  seconde plus tard. Mesure du 15.08 : lu deux fois, diagnostique a tort
#  comme un nettoyage d'arbre de processus.
#  On ne depend donc plus du PATH : on le complete pour ce processus.
# ----------------------------------------------------------------------
# ----------------------------------------------------------------------
#  TRACE DE DEMARRAGE. Lancé par la tache planifiee, ce script n'a AUCUNE
#  console ou ecrire : quand il meurt avant sa premiere ligne de journal, il
#  meurt sans temoin, et le Gestionnaire des taches ne montre qu'un code.
#  Cette trace est ecrite AVANT tout le reste, avec les seules primitives qui
#  survivent a un mode de langage restreint. Elle a coute plusieurs heures le
#  15.08 par son absence.
# ----------------------------------------------------------------------
$BootLog = Join-Path $RuntimeDir "BOOT.log"
function Trace-Boot {
    param([string]$Message)
    try {
        "$((Get-Date).ToString('o'))|$Message" | Out-File -FilePath $BootLog -Append -Encoding utf8
    } catch { }
}

# ----------------------------------------------------------------------
#  IMMUNITE AU CTRL+C DE LA CONSOLE.
#  Lance par la tache planifiee, ce script a une VRAIE console, et tous ses
#  descendants la partagent — dont le worker et les processus que le worker
#  ouvre lui-meme. Un evenement console emis par n'importe lequel d'entre eux
#  frappe TOUT le groupe, superviseur compris.
#  Mesure du 16.08 : tache sortie avec 0xC000013A (STATUS_CONTROL_C_EXIT) en
#  plein tick, serveur navigateur laisse debout — donc pas meme le bloc
#  finally : mort brutale, pas un arret. Le superviseur lance SANS console
#  (via l'outil d'arriere-plan) avait survecu a un tick complet de 31 tours.
#  On demande donc que Ctrl+C arrive comme une ENTREE, et ne tue plus.
#  Sans console, la propriete leve : c'est sans consequence, il n'y a alors
#  personne pour envoyer l'evenement.
# ----------------------------------------------------------------------
try { [Console]::TreatControlCAsInput = $true } catch { }

Trace-Boot "BOOT pid=$PID user=$env:USERNAME wd=$((Get-Location).Path)"
Trace-Boot "  langage=$($ExecutionContext.SessionState.LanguageMode) hote=$($Host.Name) ps=$($PSVersionTable.PSVersion)"
Trace-Boot "  APPDATA=[$env:APPDATA] LOCALAPPDATA=[$env:LOCALAPPDATA]"
Trace-Boot "  claude dans PATH=$([bool](Get-Command claude -ErrorAction SilentlyContinue))"

# ----------------------------------------------------------------------
#  COFFRE D'IDENTIFIANTS : le remettre dans le monde ou le worker le lit.
#
#  Meme piege MSIX que pour le CLI et le journal. Le coffre a ete cree le
#  15.08 par une fenetre lancee DEPUIS l'application Claude : DPAPI l'a
#  chiffre correctement, mais le fichier a atterri dans la zone virtualisee
#  du paquet. Le worker, lui, tourne HORS du paquet : il lit le vrai
#  %LOCALAPPDATA% et n'y trouve rien — d'ou « Credential file missing »,
#  que le tick 2 a diagnostique a tort comme « jamais cree ».
#
#  Ce script tourne DEHORS : c'est donc lui, et lui seul, qui peut remettre
#  le fichier au bon endroit. On COPIE l'enveloppe chiffree telle quelle —
#  jamais de dechiffrement, jamais de lecture du secret — et seulement si la
#  vraie place est VIDE : un coffre deja present n'est jamais ecrase.
# ----------------------------------------------------------------------
$CoffreReel = Join-Path $env:LOCALAPPDATA "JosanAutopilot\josan-login.credential.xml"
if (-not (Test-Path $CoffreReel)) {
    $paquetsCred = Get-ChildItem (Join-Path $env:LOCALAPPDATA "Packages") -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -like "*Claude*" }
    foreach ($pq in $paquetsCred) {
        $source = Join-Path $pq.FullName "LocalCache\Local\JosanAutopilot\josan-login.credential.xml"
        if (Test-Path $source) {
            try {
                New-Item -ItemType Directory -Path (Split-Path -Parent $CoffreReel) -Force | Out-Null
                Copy-Item $source $CoffreReel -Force
                Trace-Boot "  coffre rapatrie depuis la zone virtualisee du paquet : $source"
            }
            catch {
                Trace-Boot "  ECHEC du rapatriement du coffre : $($_.Exception.Message)"
            }
            break
        }
    }
}
Trace-Boot "  coffre present a la vraie place = $(Test-Path $CoffreReel)"

function Get-DernierCli {
    param([string]$Racine)
    if (-not $Racine -or -not (Test-Path $Racine)) { return $null }
    return Get-ChildItem $Racine -Directory -ErrorAction SilentlyContinue |
        Where-Object { Test-Path (Join-Path $_.FullName "claude.exe") } |
        Sort-Object {
            $v = $null
            if ([version]::TryParse($_.Name, [ref]$v)) { $v } else { [version]"0.0.0" }
        } |
        Select-Object -Last 1
}

if (-not (Get-Command claude -ErrorAction SilentlyContinue)) {
    # ------------------------------------------------------------------
    #  L'application Claude est un paquet MSIX. Son %APPDATA%\Claude est
    #  VIRTUALISE : un processus enfant de l'application le voit, un
    #  processus lance HORS du paquet — la tache planifiee, precisement —
    #  ne le voit pas. Mesure du 16.08 depuis la tache : le PATH contenait
    #  bien ...\Roaming\Claude\claude-code\2.1.229 et Test-Path repondait
    #  False sur ce meme dossier.
    #  Le chemin PHYSIQUE, lui, est accessible de partout :
    #    %LOCALAPPDATA%\Packages\<famille>\LocalCache\Roaming\Claude\claude-code
    #  On cherche donc les deux, dans cet ordre.
    # ------------------------------------------------------------------
    $racines = @(Join-Path $env:APPDATA "Claude\claude-code")

    $paquets = Get-ChildItem (Join-Path $env:LOCALAPPDATA "Packages") -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -like "*Claude*" }
    foreach ($pq in $paquets) {
        $racines += (Join-Path $pq.FullName "LocalCache\Roaming\Claude\claude-code")
    }

    $cliDir = $null
    foreach ($r in $racines) {
        Trace-Boot "  racine [$r] present=$(Test-Path $r)"
        if (-not $cliDir) { $cliDir = Get-DernierCli $r }
    }

    if ($cliDir) {
        $env:Path = "$env:Path;$($cliDir.FullName)"
        Trace-Boot "  CLI retenu : $($cliDir.FullName)"
    } else {
        Trace-Boot "  AUCUN dossier de CLI retenu"
    }
}

if (-not (Get-Command claude -ErrorAction SilentlyContinue)) {
    # ASCII SEUL dans les chaines de code de ce fichier : sans BOM, PowerShell
    # 5.1 le lit en ANSI, et un tiret cadratin y devient « â€" » dont le dernier
    # caractere est un guillemet courbe fermant que le parseur accepte comme
    # delimiteur. La chaine se refermait au milieu. (Mesure du 16.08.)
    Write-Host "CLI 'claude' introuvable - ni dans le PATH, ni sous %APPDATA%\Claude\claude-code."
    Trace-Boot "SORTIE 5 : CLI claude introuvable. PATH=$env:Path"
    exit 5
}

Trace-Boot "  CLI resolu : $((Get-Command claude).Source)"

# Le jeton du CLI peut vivre, lui aussi, dans une zone virtualisee par le
# paquet MSIX. Un CLI TROUVE n'est donc pas un CLI CONNECTE : on le note ici,
# une fois, plutot que de le decouvrir worker apres worker.
$authEtat = (& claude auth status 2>&1 | Out-String).Trim() -replace "`r?`n", " "
Trace-Boot "  auth status : $authEtat"

# Prevent two supervisors from running under the same Windows user.
$mutex = New-Object System.Threading.Mutex($false, "JosanAutopilotSupervisor-v5.4")

# WaitOne LEVE AbandonedMutexException quand le detenteur precedent a ete tue
# sans relacher (taskkill /F, arret de Windows, plantage). C'est une erreur
# terminante : le superviseur suivant mourait AVANT sa premiere ligne de
# journal — vivant pour le Gestionnaire des taches, muet pour tout le monde.
# Un mutex abandonne signifie exactement « plus personne ne le tient » : on
# prend la main, et on l'ecrit.
$mutexAbandonne = $false
try {
    $mutexAcquis = $mutex.WaitOne(0)
}
catch [System.Threading.AbandonedMutexException] {
    $mutexAcquis = $true
    $mutexAbandonne = $true
}

if (-not $mutexAcquis) {
    Write-Host "Un superviseur Josan Autopilot tourne deja."
    exit 2
}

function Log {
    param([string]$Message)
    $ts = (Get-Date).ToString("o")
    "$ts|$Message" | Out-File -FilePath $SupervisorLog -Append -Encoding utf8

    # ------------------------------------------------------------------
    #  MIROIR HORS ZONE VIRTUALISEE. %LOCALAPPDATA% est redirige par le
    #  paquet MSIX de l'application Claude : un processus lance DEHORS (la
    #  tache planifiee) ecrit dans le vrai dossier, un processus lance
    #  DEDANS lit la copie du paquet. Mesure du 16.08 : deux SUPERVISOR.log
    #  coexistent, et j'ai lu pendant vingt minutes un journal fige pendant
    #  que la campagne avancait dans l'autre. Le depot, lui, n'est redirige
    #  pour personne — ce miroir est donc la seule version que tout le monde
    #  voit. Il est dans docs/AUTOPILOT/local/, donc hors de Git.
    # ------------------------------------------------------------------
    try {
        "$ts|$Message" | Out-File -FilePath (Join-Path $LocalDir "SUPERVISOR.log") -Append -Encoding utf8
    } catch { }

    Write-Host "$ts | $Message"
}

function Wait-Seconds {
    param([int]$Seconds, [string]$Why)
    Log "$Why - attente ${Seconds}s"
    Start-Sleep -Seconds $Seconds
}

function Ensure-BrowserServer {
    $ensure = Join-Path $Repo "scripts\ensure-persistent-browser-server.ps1"
    if (-not (Test-Path $ensure)) {
        Log "Persistent browser ensure script missing."
        return $false
    }

    $out = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $ensure `
        -Repo $Repo `
        -Port $BrowserPort `
        -ProfilePath $BrowserProfile `
        -Viewport "1440x900"

    $text = ($out | Out-String)
    if ($LASTEXITCODE -ne 0 -or $text -notmatch "BROWSER_SERVER_STATUS=READY") {
        Log "Persistent browser server not ready: $($text -replace "`r?`n", " | ")"
        return $false
    }

    $mcp = & claude mcp get $BrowserMcpName 2>&1
    $mcpText = ($mcp | Out-String)
    if ($LASTEXITCODE -ne 0 -or $mcpText -notmatch [regex]::Escape($BrowserEndpoint)) {
        Log "Claude MCP entry $BrowserMcpName missing or points elsewhere."
        return $false
    }

    return $true
}

function Stop-BrowserServer {
    $stop = Join-Path $Repo "scripts\stop-persistent-browser-server.ps1"
    if (Test-Path $stop) {
        & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $stop -Repo $Repo | ForEach-Object { Log $_ }
    }
}

try {
    if (-not (Test-Path $Repo)) {
        throw "Repo introuvable: $Repo"
    }

    if (-not (Test-Path $PromptFile)) {
        throw "Prompt introuvable: $PromptFile"
    }

    Set-Location $Repo

    # Reduce non-essential Claude Code traffic for this unattended worker.
    $env:CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC = "1"
    $env:DISABLE_BUG_COMMAND = "1"
    $env:MCP_TIMEOUT = "30000"

    # Explicit allow-list; permission bypass is not used.
    $AllowedTools = @(
        "Read",
        "Write",
        "Edit",
        "Glob",
        "Grep",
        "Bash(git status:*)",
        "Bash(git diff:*)",
        "Bash(git log:*)",
        "Bash(git branch:*)",
        "Bash(git add:*)",
        "Bash(git commit:*)",
        "Bash(git push:*)",
        "Bash(git show:*)",
        "Bash(git rev-parse:*)",
        "Bash(git hash-object:*)",
        "Bash(git ls-files:*)",
        "Bash(npx eslint:*)",
        "Bash(npx vitest:*)",
        "Bash(npm run build:*)",
        "Bash(npm run deploy:*)",
        # ------------------------------------------------------------------
        #  L'outil Bash du worker est Git Bash : un antislash y est un
        #  caractere d'echappement, donc le worker ecrit « scripts\\...ps1 »
        #  pour designer « scripts\...ps1 ». Le motif ci-dessous, lui, ne
        #  portait qu'UN antislash : la chaine reelle ne correspondait jamais.
        #  Mesure du tick 1 (15.08, status=WAIT_AUTH) — commande refusee :
        #    powershell.exe ... -File scripts\\josan-secret-clipboard.ps1 -Field Username
        #  Le worker s'est arrete proprement, sans forcer, et la campagne est
        #  restee bloquee a AUTH_BOOTSTRAP C alors que A et B etaient verifies.
        #  Les trois ecritures de la MEME cible sont donc autorisees. Aucune
        #  permission nouvelle n'est accordee : c'est le meme script, deja
        #  voulu par le paquet, et rien d'autre que lui. Surtout PAS de
        #  « Bash(powershell.exe:*) », qui ouvrirait tout PowerShell.
        # ------------------------------------------------------------------
        "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\josan-secret-clipboard.ps1:*)",
        "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\\josan-secret-clipboard.ps1:*)",
        "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/josan-secret-clipboard.ps1:*)",
        "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\clear-josan-clipboard.ps1:*)",
        "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\\clear-josan-clipboard.ps1:*)",
        "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/clear-josan-clipboard.ps1:*)",
        "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\audit-v5-state.ps1:*)",
        "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\\audit-v5-state.ps1:*)",
        "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/audit-v5-state.ps1:*)",
        $BrowserMcpPermission
    ) -join ","

    Log "JOSAN AUTOPILOT v5.4 SUPERVISOR START"

    if ($mutexAbandonne) {
        Log "Mutex abandonne : le superviseur precedent a ete tue sans relacher. Reprise normale."
    }

    Log "CLI claude resolu : $((Get-Command claude).Source)"

    while ($true) {
        if (Test-Path $DoneFile) {
            Log "DONE local detecte - arret."
            break
        }

        if (Test-Path $StopFile) {
            Log "STOP detecte - arret."
            break
        }

        if (Test-Path $PauseFile) {
            Log "PAUSE active."
            while (Test-Path $PauseFile) {
                if (Test-Path $StopFile) {
                    Log "STOP detecte pendant PAUSE."
                    return
                }
                if (Test-Path $DoneFile) {
                    Log "DONE detecte pendant PAUSE."
                    return
                }
                Start-Sleep -Seconds 30
            }
            Log "PAUSE retiree - reprise."
        }

        if (-not (Ensure-BrowserServer)) {
            Wait-Seconds 120 "Serveur navigateur persistant indisponible"
            continue
        }

        $Prompt = Get-Content $PromptFile -Raw
        Remove-Item $StdoutFile, $StderrFile -Force -ErrorAction SilentlyContinue

        Log "Lancement d'un worker Claude Code neuf; contexte navigateur conserve par le serveur Playwright partage."

        $ClaudeArgs = @(
            "-p",
            "--output-format", "json",
            "--max-turns", "$MaxTurns",
            "--model", $Model,
            "--permission-mode", "acceptEdits",
            "--allowedTools", $AllowedTools
        )

        # Feed the complete contract on stdin to avoid Windows command-line length limits.
        $Prompt | & claude @ClaudeArgs 2> $StderrFile | Out-File -FilePath $StdoutFile -Encoding utf8
        $CliExit = $LASTEXITCODE

        if ($CliExit -ne 0) {
            Log "Claude CLI erreur exit=$CliExit. Le curseur repo ne doit pas avancer."
            if (Test-Path $StderrFile) {
                $err = (Get-Content $StderrFile -Tail 20) -join " | "
                Log "stderr: $err"
            }
            Wait-Seconds 300 "Erreur CLI/transitoire"
            continue
        }

        try {
            $raw = Get-Content $StdoutFile -Raw
            $json = $raw | ConvertFrom-Json
        }
        catch {
            Log "Sortie Claude non JSON ou illisible."
            Wait-Seconds 300 "Sortie worker illisible"
            continue
        }

        if ($json.is_error -eq $true) {
            Log "Claude result is_error=true subtype=$($json.subtype)"
            if ($json.subtype -eq "error_max_turns") {
                Wait-Seconds 120 "Max turns atteint; reprise depuis le repo"
            } else {
                Wait-Seconds 300 "Erreur execution Claude"
            }
            continue
        }

        $resultText = [string]$json.result
        $status = "UNKNOWN"

        if ($resultText -match "AUTOPILOT_STATUS=([A-Z0-9_]+)") {
            $status = $Matches[1]
        }

        Log "Worker termine: status=$status session=$($json.session_id) turns=$($json.num_turns)"

        # Miroir hors zone virtualisee, meme raison que pour le journal : le
        # resultat du worker s'ecrit sous %LOCALAPPDATA%, que le paquet MSIX
        # redirige. Sans cette copie, personne lancé depuis l'application ne
        # peut lire le verdict du tick en cours.
        try { Copy-Item $StdoutFile (Join-Path $LocalDir "last-worker.json") -Force } catch { }

        switch ($status) {
            "TICK_CLOSED" {
                Wait-Seconds 60 "Tick ferme"
            }
            "RESERVE_CLOSED" {
                Wait-Seconds 60 "Reserve fermee/documentee"
            }
            "WAIT_AUTH" {
                Wait-Seconds 600 "Auth automatique impossible; nouvelle tentative"
            }
            "WAIT_AUTH_UNSAFE_ORIGIN" {
                Wait-Seconds 1800 "Origine login non sure/ambigue"
            }
            "PUSH_PENDING" {
                Wait-Seconds 180 "Push en attente"
            }
            "BLOCKED_WRONG_BRANCH" {
                Wait-Seconds 900 "Mauvaise branche"
            }
            "BLOCKED_DIRTY_WORKTREE" {
                Wait-Seconds 900 "Working tree non explique"
            }
            "TRANSIENT_FAILURE" {
                Wait-Seconds 180 "Echec transitoire"
            }
            "PAUSED" {
                while (Test-Path $PauseFile) {
                    Start-Sleep -Seconds 30
                }
            }
            "STOPPED" {
                Log "Worker confirme STOP."
                break
            }
            "DONE" {
                New-Item -ItemType File -Path $DoneFile -Force | Out-Null
                Log "Campagne DONE."
                break
            }
            default {
                Log "Status final absent/inconnu; ne pas avancer par supposition."
                Wait-Seconds 300 "Status inconnu"
            }
        }
    }
}
finally {
    Log "JOSAN AUTOPILOT SUPERVISOR END"
    Stop-BrowserServer
    try { $mutex.ReleaseMutex() | Out-Null } catch {}
    $mutex.Dispose()
}
