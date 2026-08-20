# ======================================================================
#  JOSAN MARATHON v6 - SUPERVISEUR
#
#  Ce script est l'ACTION de la tache planifiee "Josan Marathon v6".
#  La tache le declenche a l'ouverture de session ET toutes les 5 minutes
#  (MultipleInstances=IgnoreNew) : s'il vit, le nouveau declenchement est
#  ignore ; s'il est mort - proprement, brutalement, n'importe comment -
#  le prochain declenchement le ressuscite. C'est LA correction de fond
#  contre la v5.4, qui ne demarrait qu'a l'ouverture de session et que
#  trois morts consecutives condamnaient jusqu'au lendemain.
#
#  Les autres corrections v6, chacune payee par une panne mesuree :
#  - le worker tourne dans un PROCESSUS SEPARE avec minuterie murale et
#    taskkill /T : un CLI gele ne fige plus la campagne (v5.4 : tube
#    in-process sans timeout, attente eternelle possible) ;
#  - le serveur navigateur SURVIT a la mort du superviseur : le finally
#    de la v5.4 l'abattait a CHAQUE sortie, session perdue a chaque fois ;
#  - SetThreadExecutionState empeche la mise en veille pendant les
#    attentes : une nuit de veille ne gele plus six jours de campagne ;
#  - les limites d'usage du plan sont LUES (heure de reprise comprise)
#    au lieu d'etre traitees comme des erreurs anonymes ;
#  - un drapeau sur le Bureau previent Wilfrid quand lui seul peut agir ;
#  - un disjoncteur coupe les boucles d'echec rapide au lieu de bruler
#    la machine.
# ======================================================================

param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [string]$Model = "opus",
    [string]$Effort = "",
    [int]$WorkerTimeoutMin = 75,
    [string]$BrowserMcpName = "josan-playwright",
    [int]$BrowserPort = 8931,
    [string]$BrowserProfile = "$env:LOCALAPPDATA\JosanMarathon\browser-profile"
)

$ErrorActionPreference = "Continue"

# ----------------------------------------------------------------------
#  Chemins. Tout ce qui est LOCAL vit sous %LOCALAPPDATA%\JosanMarathon ;
#  tout ce qui doit etre lisible par TOUT LE MONDE (y compris un processus
#  lance depuis l'application Claude, dont le %LOCALAPPDATA% est virtualise
#  par le paquet MSIX) est miroite dans le depot, sous docs/AUTOPILOT/local
#  qui est gitignore. Lecon v5.4 : deux SUPERVISOR.log homonymes, vingt
#  minutes a lire le journal fige pendant que la campagne avancait ailleurs.
# ----------------------------------------------------------------------
$MarathonHome = Join-Path $env:LOCALAPPDATA "JosanMarathon"
$RuntimeDir = Join-Path $MarathonHome "runtime"
$LocalDir = Join-Path $Repo "docs\AUTOPILOT\local"
$PromptSource = Join-Path $Repo "docs\AUTOPILOT\PROMPT.md"
$McpConfig = Join-Path $Repo "scripts\marathon\marathon-mcp.json"

$PauseFile = Join-Path $LocalDir "PAUSE"
$StopFile = Join-Path $LocalDir "STOP"
$DoneFile = Join-Path $LocalDir "DONE"
$HeartbeatFile = Join-Path $LocalDir "HEARTBEAT.json"
$ConfigFile = Join-Path $LocalDir "SUPERVISOR-CONFIG.json"

$SupervisorLog = Join-Path $RuntimeDir "SUPERVISOR.log"
$BootLog = Join-Path $RuntimeDir "BOOT.log"
$PromptFile = Join-Path $RuntimeDir "worker-prompt.md"
$StdoutFile = Join-Path $RuntimeDir "last-worker.json"
$StderrFile = Join-Path $RuntimeDir "last-worker.err"

$DesktopFlag = Join-Path ([Environment]::GetFolderPath("Desktop")) "JOSAN-MARATHON-BESOIN-DE-TOI.txt"

New-Item -ItemType Directory -Path $RuntimeDir -Force | Out-Null
New-Item -ItemType Directory -Path $LocalDir -Force | Out-Null

# Configuration optionnelle (memes cles que la v5.4, plus worker_timeout_min,
# effort et ultracode). Lue au demarrage du superviseur uniquement : un
# changement demande un cycle stop/reprise (ou d'attendre une resurrection).
$Ultracode = $false
if (Test-Path $ConfigFile) {
    try {
        $cfg = Get-Content $ConfigFile -Raw | ConvertFrom-Json
        if (-not $PSBoundParameters.ContainsKey("Model") -and $cfg.model) { $Model = [string]$cfg.model }
        if (-not $PSBoundParameters.ContainsKey("Effort") -and $cfg.effort) { $Effort = [string]$cfg.effort }
        if ($cfg.PSObject.Properties.Name -contains "ultracode") { $Ultracode = [bool]$cfg.ultracode }
        if (-not $PSBoundParameters.ContainsKey("WorkerTimeoutMin") -and $cfg.worker_timeout_min) { $WorkerTimeoutMin = [int]$cfg.worker_timeout_min }
        if (-not $PSBoundParameters.ContainsKey("BrowserPort") -and $cfg.browser_port) { $BrowserPort = [int]$cfg.browser_port }
        if (-not $PSBoundParameters.ContainsKey("BrowserProfile") -and $cfg.browser_profile) { $BrowserProfile = [string]$cfg.browser_profile }
    } catch { }
}
$SettingsFile = Join-Path $Repo "scripts\marathon\marathon-settings.json"

# ----------------------------------------------------------------------
#  Trace de demarrage AVANT tout le reste - lecon v5.4 : un script qui
#  meurt avant sa premiere ligne de journal meurt sans temoin.
#  Rotation d'abord : sur 6 jours ces fichiers grossissent sans fin.
# ----------------------------------------------------------------------
function Rotate-File {
    param([string]$Path, [long]$MaxBytes)
    try {
        if ((Test-Path $Path) -and ((Get-Item $Path).Length -gt $MaxBytes)) {
            Move-Item $Path "$Path.old" -Force
        }
    } catch { }
}
Rotate-File $BootLog 1MB
Rotate-File $SupervisorLog 5MB
Rotate-File (Join-Path $LocalDir "SUPERVISOR.log") 5MB

function Trace-Boot {
    param([string]$Message)
    try { "$((Get-Date).ToString('o'))|$Message" | Out-File -FilePath $BootLog -Append -Encoding utf8 } catch { }
}

# Immunite au Ctrl+C - lecon v5.4 (0xC000013A en plein tick).
try { [Console]::TreatControlCAsInput = $true } catch { }

Trace-Boot "BOOT pid=$PID user=$env:USERNAME"

# ----------------------------------------------------------------------
#  ANTI-VEILLE. ES_CONTINUOUS|ES_SYSTEM_REQUIRED maintient le systeme
#  eveille tant que ce processus vit ; l'ecran, lui, peut s'eteindre.
#  L'etat se relache tout seul a la mort du processus. On le re-affirme
#  a chaque tranche d'attente : c'est gratuit et ca survit aux caprices.
# ----------------------------------------------------------------------
try {
    Add-Type -Namespace JosanMarathon -Name Power -MemberDefinition '[DllImport("kernel32.dll", SetLastError = true)] public static extern uint SetThreadExecutionState(uint esFlags);' -ErrorAction Stop
    [void][JosanMarathon.Power]::SetThreadExecutionState([uint32]2147483649)
    Trace-Boot "  anti-veille arme (ES_CONTINUOUS|ES_SYSTEM_REQUIRED)"
} catch {
    Trace-Boot "  anti-veille INDISPONIBLE : $($_.Exception.Message)"
}

function Ping-KeepAwake {
    try { [void][JosanMarathon.Power]::SetThreadExecutionState([uint32]2147483649) } catch { }
}

# ----------------------------------------------------------------------
#  Coffre d'identifiants : rapatriement depuis la zone virtualisee du
#  paquet MSIX si le vrai emplacement est vide. Copie de l'enveloppe
#  chiffree telle quelle, jamais de dechiffrement. Lecon v5.4.
# ----------------------------------------------------------------------
$CoffreReel = Join-Path $MarathonHome "josan-login.credential.xml"
if (-not (Test-Path $CoffreReel)) {
    $paquetsCred = Get-ChildItem (Join-Path $env:LOCALAPPDATA "Packages") -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -like "*Claude*" }
    foreach ($pq in $paquetsCred) {
        $source = Join-Path $pq.FullName "LocalCache\Local\JosanMarathon\josan-login.credential.xml"
        if (Test-Path $source) {
            try {
                Copy-Item $source $CoffreReel -Force
                Trace-Boot "  coffre rapatrie depuis la zone virtualisee"
            } catch { }
            break
        }
    }
}
Trace-Boot "  coffre present = $(Test-Path $CoffreReel)"

# ----------------------------------------------------------------------
#  Resolution du CLI claude - A CHAQUE TICK, pas seulement au demarrage :
#  l'application se met a jour toute seule et le dossier VERSIONNE change
#  de nom sous nos pieds. Une resolution unique au boot (v5.4) casse tous
#  les workers suivants apres une mise a jour du CLI.
#  Deux racines, dans l'ordre : le chemin physique du paquet MSIX (visible
#  de partout, lecon du 16.08), puis %APPDATA% (installation classique).
# ----------------------------------------------------------------------
function Resolve-ClaudeCli {
    $racines = @()
    $paquets = Get-ChildItem (Join-Path $env:LOCALAPPDATA "Packages") -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -like "*Claude*" }
    foreach ($pq in $paquets) {
        $racines += (Join-Path $pq.FullName "LocalCache\Roaming\Claude\claude-code")
    }
    $racines += (Join-Path $env:APPDATA "Claude\claude-code")

    foreach ($r in $racines) {
        if (-not (Test-Path $r)) { continue }
        $dir = Get-ChildItem $r -Directory -ErrorAction SilentlyContinue |
            Where-Object { Test-Path (Join-Path $_.FullName "claude.exe") } |
            Sort-Object {
                $v = $null
                if ([version]::TryParse($_.Name, [ref]$v)) { $v } else { [version]"0.0.0" }
            } |
            Select-Object -Last 1
        if ($dir) { return (Join-Path $dir.FullName "claude.exe") }
    }
    return $null
}

$cliBoot = Resolve-ClaudeCli
Trace-Boot "  CLI resolu : $cliBoot"

# ----------------------------------------------------------------------
#  Instance unique. AbandonedMutexException = le detenteur precedent est
#  mort sans relacher : on prend la main, et on l'ecrit. Lecon v5.4.
#
#  PREFIXE "Global\" OBLIGATOIRE - lecon du 18.08.2026, mesuree.
#  Un nom de mutex NON qualifie vit dans "Local\", dont la portee est LA
#  SESSION Terminal Services, pas la machine. Deux superviseurs lances
#  depuis deux sessions differentes (tache planifiee -LogonType Interactive
#  d'un cote, shell package MSIX de l'autre - dont la vue est virtualisee)
#  voyaient donc DEUX objets distincts : chacun croyait etre seul, et les
#  deux ont demarre. Constat du 18.08 21:33:39 (pid=25992) et 21:38:41
#  (pid=17552), soit les 5 minutes exactes du declencheur de repetition.
#  Consequence pour la campagne : deux workers sur UN navigateur partage et
#  UN meme arbre git - plus aucune preuve n'est attribuable, donc plus aucun
#  PASS-JOUE ne peut etre ecrit honnetement, et le marathon se bloque sans
#  qu'aucun defaut produit ne soit en cause.
#  "Global\" porte sur toute la machine, toutes sessions confondues : c'est
#  la primitive qui correspond a ce que la regle SINGLE INSTANCE demande.
# ----------------------------------------------------------------------
$mutex = New-Object System.Threading.Mutex($false, "Global\JosanMarathonSupervisor-v6")
$mutexAbandonne = $false
try {
    $mutexAcquis = $mutex.WaitOne(0)
}
catch [System.Threading.AbandonedMutexException] {
    $mutexAcquis = $true
    $mutexAbandonne = $true
}
if (-not $mutexAcquis) {
    Trace-Boot "  un superviseur vit deja - sortie silencieuse (IgnoreNew attendu)"
    exit 0
}

function Log {
    param([string]$Message)
    $ts = (Get-Date).ToString("o")
    try { "$ts|$Message" | Out-File -FilePath $SupervisorLog -Append -Encoding utf8 } catch { }
    try { "$ts|$Message" | Out-File -FilePath (Join-Path $LocalDir "SUPERVISOR.log") -Append -Encoding utf8 } catch { }
    Write-Host "$ts | $Message"
}

function Write-Heartbeat {
    param([hashtable]$Extra)
    $hb = @{
        ts = (Get-Date).ToString("o")
        supervisor_pid = $PID
        state = $script:HbState
        last_status = $script:HbLastStatus
        ticks_total = $script:TicksTotal
        ticks_closed = $script:TicksClosed
        breaker_count = $script:BreakerCount
        waiting_until = $script:HbWaitUntil
        waiting_why = $script:HbWaitWhy
        boucle_ts = $script:HbBoucle
        cli = $script:HbCli
        model = $Model
        worker_timeout_min = $WorkerTimeoutMin
    }
    if ($Extra) { foreach ($k in $Extra.Keys) { $hb[$k] = $Extra[$k] } }
    try { ($hb | ConvertTo-Json -Depth 4) | Out-File -FilePath $HeartbeatFile -Encoding utf8 -Force } catch { }
}

# ----------------------------------------------------------------------
#  Drapeau Bureau : le seul canal par lequel le marathon DEMANDE quelque
#  chose. Pose quand lui seul ne peut pas avancer, retire tout seul des
#  qu'un tick se ferme - pas de drapeau perime qui crie au loup.
# ----------------------------------------------------------------------
function Write-DesktopFlag {
    param([string]$Reason)
    $txt = @(
        "JOSAN MARATHON v6 - besoin de toi",
        "",
        "Quand   : $((Get-Date).ToString('dd.MM.yyyy HH:mm'))",
        "Pourquoi: $Reason",
        "",
        "Etat complet : powershell -File scripts\marathon\status-marathon.ps1",
        "(depuis $Repo)",
        "",
        "Le marathon REESSAIE TOUT SEUL en continu. Ce fichier disparait",
        "des que le probleme est resolu - inutile de le supprimer a la main."
    ) -join "`r`n"
    try { $txt | Out-File -FilePath $DesktopFlag -Encoding utf8 -Force } catch { }
}

function Clear-DesktopFlag {
    try { if (Test-Path $DesktopFlag) { Remove-Item $DesktopFlag -Force } } catch { }
}

# ----------------------------------------------------------------------
#  Attente par tranches de 60 s : re-affirme l'anti-veille et surveille
#  STOP/DONE pour ne jamais dormir a travers un ordre d'arret.
#  Retourne $false si STOP/DONE est apparu (l'appelant doit sortir).
# ----------------------------------------------------------------------
function Wait-Marathon {
    param([int]$Seconds, [string]$Why)
    Log "$Why - attente ${Seconds}s"
    $script:HbWaitUntil = (Get-Date).AddSeconds($Seconds).ToString("o")
    $script:HbWaitWhy = $Why
    Write-Heartbeat
    $restant = $Seconds
    while ($restant -gt 0) {
        if ((Test-Path $StopFile) -or (Test-Path $DoneFile)) { return $false }
        Ping-KeepAwake
        $tranche = [Math]::Min(60, $restant)
        Start-Sleep -Seconds $tranche
        $restant -= $tranche
    }
    $script:HbWaitUntil = ""
    $script:HbWaitWhy = ""
    return $true
}

# ----------------------------------------------------------------------
#  TOUT APPEL ENFANT EST BORNE DANS LE TEMPS.
#
#  Mesure du 19.08 : le superviseur est reste VIVANT et MUET pendant
#  2 h 45. Le filet des 5 min ne l'a pas releve — et il a eu raison, sa
#  regle est « relever un superviseur MORT », or celui-la respirait.
#  La cause : ses deux appels enfants — la verification du navigateur et
#  la porte des migrations — etaient lances SANS borne. Un enfant qui se
#  fige figeait le pere, indefiniment.
#
#  « Vivant » n'est pas « utile » : la meme lecon que le port ouvert qui
#  ne prouvait pas un navigateur vivant. On borne donc, et au-dela du
#  delai on tue l'arbre de l'enfant et on rend la main a la boucle.
# ----------------------------------------------------------------------
function Invoke-Borne {
    param([string]$Script, [string[]]$Arguments, [int]$TimeoutSec, [string]$Nom)

    $sortie = Join-Path $RuntimeDir "enfant-$Nom.out"
    Remove-Item $sortie -Force -ErrorAction SilentlyContinue

    $liste = @("-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "`"$Script`"") + $Arguments
    try {
        $p = Start-Process powershell.exe -ArgumentList $liste -WindowStyle Hidden -PassThru `
             -RedirectStandardOutput $sortie -RedirectStandardError "$sortie.err" -ErrorAction Stop
        $null = $p.Handle
    } catch {
        return @{ Texte = "LANCEMENT_IMPOSSIBLE : $($_.Exception.Message)"; Code = -3; Tue = $false }
    }

    $tue = $false
    if (-not $p.WaitForExit($TimeoutSec * 1000)) {
        Log "  [$Nom] depasse ${TimeoutSec}s - taskkill de l'arbre."
        & taskkill.exe /PID $p.Id /T /F 2>$null | Out-Null
        $tue = $true
        Start-Sleep -Seconds 2
    }

    $txt = ""
    try { if (Test-Path $sortie) { $txt = Get-Content $sortie -Raw } } catch { }
    try { if (Test-Path "$sortie.err") { $txt += "`n" + (Get-Content "$sortie.err" -Raw) } } catch { }
    $code = if ($tue) { -1 } else { try { $p.ExitCode } catch { -2 } }
    return @{ Texte = $txt; Code = $code; Tue = $tue }
}

function Ensure-BrowserServer {
    $ensure = Join-Path $Repo "scripts\marathon\ensure-browser-server.ps1"
    if (-not (Test-Path $ensure)) {
        Log "ensure-browser-server.ps1 introuvable."
        return $false
    }
    # Le script s'accorde 180 s pour demarrer le serveur : on lui laisse
    # 300 s au total, puis on coupe.
    $r = Invoke-Borne -Script $ensure -TimeoutSec 300 -Nom "browser" -Arguments @(
        "-Repo", "`"$Repo`"", "-Port", "$BrowserPort",
        "-ProfilePath", "`"$BrowserProfile`"", "-Viewport", "1440x900")

    if ($r.Tue) {
        Log "Verification du navigateur FIGEE - arbre tue, on reessaiera."
        return $false
    }
    if ($r.Code -ne 0 -or $r.Texte -notmatch "BROWSER_SERVER_STATUS=READY") {
        Log "Serveur navigateur pas pret : $(($r.Texte -replace "`r?`n", ' | ').Trim())"
        return $false
    }
    return $true
}

# ----------------------------------------------------------------------
#  Empreinte de progres : HEAD + contenu de la capsule. Si un worker
#  meurt vite SANS la changer, c'est un echec a vide - le disjoncteur
#  compte ces morts et impose un refroidissement au lieu de tourner fou.
# ----------------------------------------------------------------------
function Get-ProgressStamp {
    $head = (& git -C $Repo rev-parse HEAD 2>$null | Out-String).Trim()
    $resumePath = Join-Path $Repo "docs\AUTOPILOT\RESUME.md"
    $resumeHash = ""
    try {
        if (Test-Path $resumePath) {
            $resumeHash = (Get-FileHash $resumePath -Algorithm SHA256).Hash
        }
    } catch { }
    return "$head|$resumeHash"
}

# Liste d'outils autorisee - identique v5.4 dans l'esprit, chemins marathon.
# Les trois ecritures de chaque chemin sont voulues : l'outil Bash du worker
# est Git Bash, ou l'antislash s'echappe. Lecon v5.4, tick 1.
$AllowedTools = @(
    "Read", "Write", "Edit", "Glob", "Grep",
    "Bash(git status:*)", "Bash(git diff:*)", "Bash(git log:*)",
    "Bash(git branch:*)", "Bash(git add:*)", "Bash(git commit:*)",
    "Bash(git push:*)", "Bash(git show:*)", "Bash(git rev-parse:*)",
    "Bash(git hash-object:*)", "Bash(git ls-files:*)", "Bash(git checkout -- :*)",
    "Bash(npx eslint:*)", "Bash(npx vitest:*)",
    "Bash(npm run build:*)", "Bash(npm run deploy:*)",
    "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\marathon\josan-secret-clipboard.ps1:*)",
    "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\\marathon\\josan-secret-clipboard.ps1:*)",
    "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/marathon/josan-secret-clipboard.ps1:*)",
    "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\marathon\clear-josan-clipboard.ps1:*)",
    "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\\marathon\\clear-josan-clipboard.ps1:*)",
    "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/marathon/clear-josan-clipboard.ps1:*)",
    "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\marathon\audit-campagne.ps1:*)",
    "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\\marathon\\audit-campagne.ps1:*)",
    "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/marathon/audit-campagne.ps1:*)",
    # Migrations Supabase (decision Wilfrid, 18.08). Le script porte
    # lui-meme ses cinq portes : coffre, banc a blanc, garde destructive,
    # sauvegarde, ecart. Le worker peut l'appeler ; il ne peut PAS parler a
    # la base autrement - ni psql, ni supabase brut, ni node arbitraire.
    "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\marathon\migration-supabase.ps1:*)",
    "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\\marathon\\migration-supabase.ps1:*)",
    "Bash(powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/marathon/migration-supabase.ps1:*)",
    "mcp__josan-playwright__*"
)
# REGLE DURE (Wilfrid, 17.08) : JAMAIS d'outils de sous-agents pour les
# workers — Agent, Task et Workflow ne sont pas dans la liste, quel que soit
# le reglage ultracode. Le budget de tokens ne supporte pas le fan-out.
# Ultracode, quand il est actif, n'est qu'une posture d'exhaustivite : le
# worker travaille plus profond, mais toujours SEUL.
$AllowedTools = $AllowedTools -join ","

# Etat du superviseur (pour heartbeat et disjoncteur).
$script:HbState = "BOOT"
$script:HbLastStatus = ""
$script:HbWaitUntil = ""
$script:HbWaitWhy = ""
$script:HbBoucle = ""
$script:HbCli = "$cliBoot"
$script:TicksTotal = 0
$script:TicksClosed = 0
$script:BreakerCount = 0
$script:ReseauCount = 0

try {
    if (-not (Test-Path $Repo)) {
        Log "FATAL : repo introuvable ($Repo). Prochaine resurrection dans 5 min."
        Write-DesktopFlag "Le depot $Repo est introuvable."
        exit 1
    }

    Set-Location $Repo

    # Trafic non essentiel coupe ; pas de mise a jour du CLI en plein vol.
    $env:CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC = "1"
    $env:DISABLE_BUG_COMMAND = "1"
    $env:DISABLE_AUTOUPDATER = "1"
    $env:MCP_TIMEOUT = "30000"

    Log "JOSAN MARATHON v6 SUPERVISEUR START (pid=$PID, modele=$Model, effort=$(if ($Effort) { $Effort } else { 'defaut' }), ultracode=$Ultracode, timeout worker=${WorkerTimeoutMin}min)"
    if ($mutexAbandonne) {
        Log "Mutex abandonne : le superviseur precedent est mort sans relacher. Reprise normale."
    }

    while ($true) {
        # Battement de BOUCLE, distinct du battement d'etat : il date le
        # dernier passage ici. Un superviseur vivant dont ce battement a
        # plus de 20 min est FIGE, meme s'il respire — c'est ce que le
        # tableau de bord regarde depuis le 19.08.
        $script:HbBoucle = (Get-Date).ToString("o")

        # --- Ordres d'arret -------------------------------------------
        if (Test-Path $DoneFile) {
            Log "DONE present - campagne terminee, sortie."
            $script:HbState = "DONE"
            Write-Heartbeat
            break
        }
        if (Test-Path $StopFile) {
            Log "STOP present - sortie. (stop-marathon.ps1 -Reprendre pour relancer.)"
            $script:HbState = "STOPPED"
            Write-Heartbeat
            break
        }
        if (Test-Path $PauseFile) {
            $script:HbState = "PAUSED"
            Write-Heartbeat
            Log "PAUSE active."
            while (Test-Path $PauseFile) {
                if ((Test-Path $StopFile) -or (Test-Path $DoneFile)) { break }
                Ping-KeepAwake
                Start-Sleep -Seconds 30
            }
            continue
        }

        # --- Prerequis du tick ----------------------------------------
        if (-not (Test-Path $PromptSource)) {
            Log "PROMPT.md introuvable - impossible de lancer un worker."
            Write-DesktopFlag "docs/AUTOPILOT/PROMPT.md manque dans le depot."
            if (-not (Wait-Marathon 300 "Contrat manquant")) { continue }
            continue
        }
        if (-not (Test-Path $McpConfig)) {
            Log "marathon-mcp.json introuvable."
            Write-DesktopFlag "scripts/marathon/marathon-mcp.json manque dans le depot."
            if (-not (Wait-Marathon 300 "Config MCP manquante")) { continue }
            continue
        }

        $script:HbState = "ENSURE_BROWSER"
        Write-Heartbeat
        if (-not (Ensure-BrowserServer)) {
            if (-not (Wait-Marathon 120 "Serveur navigateur indisponible")) { continue }
            continue
        }

        $cli = Resolve-ClaudeCli
        $script:HbCli = "$cli"
        if (-not $cli) {
            Log "CLI claude introuvable (les deux racines sont vides)."
            Write-DesktopFlag "Le CLI claude est introuvable - l'application Claude est-elle installee ?"
            if (-not (Wait-Marathon 300 "CLI introuvable")) { continue }
            continue
        }

        # --- Porte des migrations : le SUPERVISEUR la franchit --------
        # Mesure du 18.08 : deux generations de workers ont obei a l'etape
        # 10b et se sont fait refuser par le mur des permissions - trois
        # orthographes du meme chemin, toutes rejetees ou presque. Courir
        # apres les ecritures est un jeu perdu : la mecanique revient au
        # superviseur, deterministe et sans mur. Le worker garde le
        # JUGEMENT : verifier l'ecran et la console quand le drapeau
        # MIGRATION-FRAICHE l'attend.
        $script:HbState = "MIGRATIONS"
        Write-Heartbeat
        $migScript = Join-Path $Repo "scripts\marathon\migration-supabase.ps1"
        $migStatus = "SCRIPT_ABSENT"
        if (Test-Path $migScript) {
            # Bornee elle aussi : la porte parle a une base distante, et une
            # requete qui ne revient pas ne doit pas figer la campagne.
            $rm = Invoke-Borne -Script $migScript -TimeoutSec 900 -Nom "migration" `
                  -Arguments @("-Repo", "`"$Repo`"")
            if ($rm.Tue) { $migStatus = "FIGEE" }
            elseif ($rm.Texte -match "MIGRATION_STATUS=([A-Z_]+)") { $migStatus = $Matches[1] }
            else { $migStatus = "SORTIE_ILLISIBLE" }
        }
        Log "Migrations : $migStatus"
        if ($migStatus -eq "APPLIQUE") {
            New-Item -ItemType File -Path (Join-Path $LocalDir "MIGRATION-FRAICHE") -Force | Out-Null
            Log "MIGRATION-FRAICHE pose : le worker doit verifier l'ecran AVANT tout test."
        }
        elseif ($migStatus -eq "PERTE_DE_DONNEES") {
            Write-DesktopFlag "La porte des migrations signale une PERTE DE LIGNES en production (voir MIGRATIONS.log et db-photos). Le marathon continue ses tests mais N'APPLIQUERA plus rien tant que ce n'est pas eclairci."
        }

        # --- Porte du registre du Wortlaut : elle ARME et elle AVERTIT ---
        # Defaut n298, famille (iii) : la regle d'unicite des numeros
        # `[-> (n)` n'avait aucun declencheur au moment de l'ecriture. Le
        # declencheur vit maintenant dans scripts/githooks/pre-commit, que
        # `core.hooksPath` designe - un reglage LOCAL au clone, donc qui
        # peut disparaitre sans bruit. On le repose ici a chaque tick :
        # idempotent, et l'etat du registre est LOGUE, jamais bloquant.
        # Aucun `continue` dans ce bloc : cette porte ne peut pas arreter
        # le marathon, seul le crochet de commit refuse quelque chose.
        $regStatus = "SONDE_MUETTE"
        try {
            & git -C $Repo config core.hooksPath "scripts/githooks" 2>&1 | Out-Null
            $prueferPfad = Join-Path $Repo "scripts\wortlaut-registre.mjs"
            if (Test-Path $prueferPfad) {
                $sortie = (& node $prueferPfad (Join-Path $Repo "docs\ANFORDERUNGEN-WORTLAUT.md") 2>&1 | Out-String)
                if ($sortie -match "WORTLAUT_REGISTRE=([A-Z_]+)") { $regStatus = $Matches[1] }
            }
            else { $regStatus = "PRUEFER_ABSENT" }
        } catch { $regStatus = "SONDE_MUETTE" }
        Log "Registre Wortlaut : $regStatus (crochet arme sur scripts/githooks)"

        # --- Lancement du worker, PROCESSUS SEPARE + MINUTERIE --------
        # -ErrorAction Stop obligatoire : l'echec de Copy-Item est NON
        # terminant en PS 5.1, sans lui le catch ne se declenche jamais.
        try { Copy-Item $PromptSource $PromptFile -Force -ErrorAction Stop } catch {
            Log "Copie du prompt impossible : $($_.Exception.Message)"
            if (-not (Wait-Marathon 120 "Prompt illisible")) { continue }
            continue
        }
        Remove-Item $StdoutFile, $StderrFile -Force -ErrorAction SilentlyContinue

        $stampAvant = Get-ProgressStamp
        $script:TicksTotal++
        $script:HbState = "WORKER_RUNNING"
        Write-Heartbeat @{ worker_started = (Get-Date).ToString("o") }
        Log "Worker $($script:TicksTotal) : lancement (contexte navigateur conserve par le serveur partage)."

        # PAS de --max-turns : le drapeau a disparu du CLI (mesure du 17.08 sur
        # 2.1.229, absent de --help) ; le passer tuerait chaque worker a la
        # naissance. La borne du tick est la minuterie murale du superviseur.
        # --effort et --settings verifies au --help du meme CLI avant cablage.
        $argStr = "-p --output-format json --model $Model" +
            " --permission-mode acceptEdits" +
            " --mcp-config `"$McpConfig`" --strict-mcp-config"
        if ($Effort) { $argStr += " --effort $Effort" }
        if ($Ultracode -and (Test-Path $SettingsFile)) { $argStr += " --settings `"$SettingsFile`"" }
        $argStr += " --allowedTools `"$AllowedTools`""

        $debut = Get-Date
        $tue = $false
        $lancementRate = $false
        $proc = $null
        try {
            # -ErrorAction Stop : l'echec de Start-Process est NON terminant
            # en PS 5.1 ; sans lui, $proc resterait nul, le catch resterait
            # muet, et l'appel de methode sur nul ferait sauter la boucle.
            $proc = Start-Process -FilePath $cli -ArgumentList $argStr `
                -WorkingDirectory $Repo -WindowStyle Hidden -PassThru `
                -RedirectStandardInput $PromptFile `
                -RedirectStandardOutput $StdoutFile `
                -RedirectStandardError $StderrFile `
                -ErrorAction Stop
            $null = $proc.Handle  # retenir le handle : sans lui, ExitCode est vide (piege PS 5.1)
        } catch {
            Log "Lancement du worker impossible : $($_.Exception.Message)"
            $lancementRate = $true
        }
        if (-not $proc) { $lancementRate = $true }

        if ($lancementRate) {
            if (-not (Wait-Marathon 300 "Lancement worker rate")) { continue }
            continue
        }

        $timeoutMs = $WorkerTimeoutMin * 60 * 1000
        while (-not $proc.WaitForExit(60000)) {
            Ping-KeepAwake
            $ecoule = ((Get-Date) - $debut).TotalMilliseconds
            if ($ecoule -ge $timeoutMs) {
                Log "Worker depasse ${WorkerTimeoutMin} min - taskkill de l'arbre."
                & taskkill.exe /PID $proc.Id /T /F 2>$null | Out-Null
                $tue = $true
                Start-Sleep -Seconds 3
                break
            }
        }

        $duree = [int]((Get-Date) - $debut).TotalSeconds
        $exitCode = if ($tue) { -1 } else { try { $proc.ExitCode } catch { -2 } }
        $sortie = ""
        $erreurs = ""
        try { if (Test-Path $StdoutFile) { $sortie = Get-Content $StdoutFile -Raw } } catch { }
        try { if (Test-Path $StderrFile) { $erreurs = Get-Content $StderrFile -Raw } } catch { }
        $tout = "$sortie`n$erreurs"

        # Miroir du resultat hors zone virtualisee, comme en v5.4.
        try { Copy-Item $StdoutFile (Join-Path $LocalDir "last-worker.json") -Force -ErrorAction SilentlyContinue } catch { }

        $stampApres = Get-ProgressStamp
        $progres = ($stampApres -ne $stampAvant)

        # --- Classification -------------------------------------------
        # Ordre : un resultat PROPRE au protocole (exit 0, JSON valide,
        # is_error absent, AUTOPILOT_STATUS present) gagne TOUJOURS - le
        # compte-rendu d'un tick legitime peut citer "429" ou "rate limit"
        # comme PREUVE d'un defaut reseau, ce n'est pas une limite du plan.
        # Les motifs texte (limite d'usage, auth) ne s'appliquent qu'aux
        # resultats non propres, ou ils sont la seule information.
        $classe = "INCONNU"
        $attente = 300
        $motif = "Statut inconnu"

        $json = $null
        try { $json = $sortie | ConvertFrom-Json } catch { }
        $statut = "ABSENT"
        $resultText = ""
        if ($json) { $resultText = [string]$json.result } else { $resultText = $sortie }
        if ($resultText -match "AUTOPILOT_STATUS=([A-Z0-9_]+)") { $statut = $Matches[1] }
        $resultatPropre = (-not $tue) -and ($exitCode -eq 0) -and $json -and
            ($json.is_error -ne $true) -and ($statut -ne "ABSENT")

        # "session limit" et le code 429 dans le JSON : mesures du 17.08 a
        # 15h - le CLI dit "You've hit your session limit - resets 3:40pm",
        # que le motif "usage limit" seul ne voyait pas. Resultat : ERREUR_CLI
        # anonyme, retentatives aveugles, disjoncteur, drapeau - au lieu d'une
        # attente lue sur l'horloge.
        $status429 = ($json -and $json.api_error_status -eq 429)
        $texteLimite = $status429 -or ($tout -match "(?i)usage limit|session limit|rate.?limit|overloaded|too many requests|hit your [a-z ]*limit")
        $texteAuth = $tout -match "(?i)not logged in|not authenticated|invalid api key|please run /login|oauth token"

        if ((-not $resultatPropre) -and $texteLimite) {
            $classe = "LIMITE_USAGE"
            $attente = 1800
            $motif = "Limite d'usage du plan - attente par defaut"
            if ($tout -match "(?i)usage limit[^|]*\|(\d{10})") {
                $epoch = [int64]$Matches[1]
                $reprise = [DateTimeOffset]::FromUnixTimeSeconds($epoch).LocalDateTime
                $delta = [int]($reprise - (Get-Date)).TotalSeconds + 120
                if ($delta -gt 60 -and $delta -lt 21600) {
                    $attente = $delta
                    $motif = "Limite d'usage - reprise annoncee a $($reprise.ToString('HH:mm'))"
                }
            }
            elseif ($tout -match "(?i)resets? (\d{1,2})(?::(\d{2}))?\s*(am|pm)") {
                # Format mesure le 17.08 : "resets 3:40pm (Europe/Berlin)".
                $h = [int]$Matches[1]
                $mn = if ($Matches[2]) { [int]$Matches[2] } else { 0 }
                if ($Matches[3] -eq "pm" -and $h -lt 12) { $h += 12 }
                if ($Matches[3] -eq "am" -and $h -eq 12) { $h = 0 }
                $reprise = (Get-Date).Date.AddHours($h).AddMinutes($mn)
                if ($reprise -lt (Get-Date)) { $reprise = $reprise.AddDays(1) }
                $delta = [int]($reprise - (Get-Date)).TotalSeconds + 120
                if ($delta -gt 60 -and $delta -lt 21600) {
                    $attente = $delta
                    $motif = "Limite d'usage - reprise annoncee a $($reprise.ToString('HH:mm'))"
                }
            }
        }
        elseif ((-not $resultatPropre) -and $texteAuth) {
            $classe = "AUTH_CLI"
            $attente = 300
            $motif = "CLI deconnecte - claude auth login attendu"
            Write-DesktopFlag "Le CLI claude n'est plus connecte. Ouvre un terminal et lance : claude auth login (le marathon reprend tout seul ensuite)."
        }
        elseif ($tout -match "(?i)ENOTFOUND|ECONNREFUSED|ETIMEDOUT|Connection ?refused|Connection ?reset|Can't reach the API|firewall or proxy|fetch failed|network error|socket hang ?up") {
            # Panne reseau/DNS : mesuree le 17.08 au soir, une heure de
            # ENOTFOUND a 190s par worker - juste au-dessus du seuil du
            # disjoncteur, donc aucun drapeau. On nomme la famille.
            $classe = "RESEAU"
            $attente = 300
            $motif = "API injoignable (reseau/DNS) - retentative"
        }
        elseif ($tue) {
            $classe = "TIMEOUT"
            $attente = 30
            $motif = "Worker tue apres ${WorkerTimeoutMin} min - le suivant adopte"
        }
        elseif ($exitCode -ne 0) {
            $classe = "ERREUR_CLI"
            $attente = 300
            $motif = "CLI exit=$exitCode"
            $dernieresErreurs = ""
            try { $dernieresErreurs = ((Get-Content $StderrFile -Tail 5 -ErrorAction SilentlyContinue) -join " | ") } catch { }
            if ($dernieresErreurs) { Log "stderr: $dernieresErreurs" }
        }
        else {
            if ($json -and $json.is_error -eq $true) {
                $classe = "WORKER_ERREUR"
                $attente = if ($json.subtype -eq "error_max_turns") { 60 } else { 300 }
                $motif = "is_error subtype=$($json.subtype)"
            }
            else {
                $classe = $statut
                switch ($statut) {
                    "TICK_CLOSED"              { $attente = 30;   $motif = "Tick ferme" }
                    "RESERVE_CLOSED"           { $attente = 30;   $motif = "Reserve fermee" }
                    "WAIT_AUTH"                { $attente = 600;  $motif = "Login applicatif impossible sans toi"
                                                 Write-DesktopFlag "Le navigateur du marathon n'arrive pas a se connecter a josan-cockpit.de (MFA, captcha, coffre manquant ou page inattendue). Verifie le coffre : powershell -File scripts\marathon\setup-josan-credentials.ps1" }
                    "WAIT_AUTH_UNSAFE_ORIGIN"  { $attente = 1800; $motif = "Origine de login non sure"
                                                 Write-DesktopFlag "La page de login vue par le navigateur n'est PAS josan-cockpit.de. Va voir ce que le navigateur du marathon affiche." }
                    "PUSH_PENDING"             { $attente = 180;  $motif = "Push en attente" }
                    "BLOCKED_WRONG_BRANCH"     { $attente = 900;  $motif = "Mauvaise branche"
                                                 Write-DesktopFlag "Le depot n'est pas sur v2-socle. Remets la branche, le marathon repart seul." }
                    "BLOCKED_DIRTY_WORKTREE"   { $attente = 900;  $motif = "Arbre sale non attribuable" }
                    "TRANSIENT_FAILURE"        { $attente = 180;  $motif = "Echec transitoire" }
                    "PAUSED"                   { $attente = 30;   $motif = "Worker a vu PAUSE" }
                    "STOPPED"                  { $attente = 0;    $motif = "Worker a vu STOP" }
                    "DONE"                     { $attente = 0;    $motif = "Campagne terminee" }
                    default                    { $attente = 300;  $motif = "Statut final absent/inconnu" }
                }
            }
        }

        $script:HbLastStatus = $classe
        Log "Worker $($script:TicksTotal) fini : classe=$classe exit=$exitCode duree=${duree}s progres=$progres"

        # --- Suites ----------------------------------------------------
        if ($classe -eq "DONE") {
            New-Item -ItemType File -Path $DoneFile -Force | Out-Null
            Log "Campagne DONE."
            break
        }
        if ($classe -eq "STOPPED") { continue }

        if ($classe -eq "TICK_CLOSED" -or $classe -eq "RESERVE_CLOSED") {
            $script:TicksClosed++
            $script:BreakerCount = 0
            $script:ReseauCount = 0
            Clear-DesktopFlag
        }
        elseif ($classe -eq "RESEAU") {
            $script:ReseauCount++
            if ($script:ReseauCount -eq 3) {
                Write-DesktopFlag "L'API est injoignable depuis ~15 min (reseau ou DNS de ta box). Le marathon reessaie toutes les 5 min et reprendra SEUL au retour du reseau - mais un coup d'oeil a ta box/Wi-Fi accelererait les choses."
            }
        }
        elseif ($classe -eq "BLOCKED_DIRTY_WORKTREE") {
            $script:BreakerCount++
            if ($script:BreakerCount -ge 3) {
                Write-DesktopFlag "L'arbre de travail contient des changements que le worker refuse d'adopter (3 fois de suite). Regarde git status dans $Repo - le marathon reessaie en continu."
            }
        }
        elseif (-not $progres -and $duree -lt 180 -and
                (@("ERREUR_CLI", "WORKER_ERREUR", "INCONNU", "ABSENT") -contains $classe)) {
            # Mort rapide a vide : ni progres, ni cause nommee. Les etats
            # d'attente du protocole (WAIT_AUTH, PUSH_PENDING, BLOCKED_*)
            # ne comptent PAS : ce sont des attentes voulues, pas des pannes.
            $script:BreakerCount++
            if ($script:BreakerCount -ge 4) {
                Log "DISJONCTEUR : $($script:BreakerCount) echecs rapides a vide - refroidissement 30 min."
                Write-DesktopFlag "Le worker echoue en boucle sans avancer (classe: $classe). Le marathon refroidit 30 min entre chaque essai. Regarde docs/AUTOPILOT/local/last-worker.json et SUPERVISOR.log."
                $script:BreakerCount = 0
                if (-not (Wait-Marathon 1800 "Disjoncteur")) { continue }
                continue
            }
        }

        Write-Heartbeat
        if ($attente -gt 0) {
            if (-not (Wait-Marathon $attente $motif)) { continue }
        }
    }
}
finally {
    # LE SERVEUR NAVIGATEUR N'EST PAS ARRETE ICI. C'est voulu, et c'est une
    # correction v5.4 : son finally abattait le serveur a chaque sortie du
    # superviseur, donc chaque mort du superviseur coutait la session
    # navigateur. Le serveur survit ; le prochain superviseur l'adopte via
    # le fichier PID + la sonde de port. Seuls stop-marathon.ps1 -Hart et
    # uninstall-marathon-task.ps1 l'arretent.
    Log "JOSAN MARATHON v6 SUPERVISEUR END"
    try { [void][JosanMarathon.Power]::SetThreadExecutionState([uint32]2147483648) } catch { }
    try { $mutex.ReleaseMutex() | Out-Null } catch { }
    $mutex.Dispose()
}
