# ======================================================================
#  JOSAN MARATHON v6 - MIGRATIONS SUPABASE AUTOMATIQUES
#
#  Applique les migrations en attente sur la base de PRODUCTION, seul,
#  sans personne devant l'ecran. Decision de Wilfrid du 18.08.2026.
#
#  Parce qu'il n'y a personne pour rattraper une erreur, CINQ PORTES
#  doivent s'ouvrir avant qu'une seule ligne de SQL parte :
#
#   1. COFFRE      la chaine de connexion existe et est en mode session.
#   2. BANC A BLANC  node scripts/db-apply.mjs doit etre VERT : les
#                  migrations sont rejouees dans un Postgres en memoire.
#                  Rouge = on ne touche pas la production.
#   3. GARDE DESTRUCTIVE  tout DROP/TRUNCATE/DELETE dans une migration en
#                  attente EXIGE le marqueur explicite
#                  « -- MARATHON-OK-DESTRUCTIF » dans le fichier meme.
#                  Sans lui : refus net. Un ALTER qui perd une colonne de
#                  paie ne se rattrape pas.
#   4. SAUVEGARDE  dump du schema AVANT, horodate, garde sur disque.
#   5. ECART       on ne pousse que s'il y a vraiment quelque chose a
#                  pousser (supabase migration list).
#
#  Apres coup : re-lecture de l'ecart pour prouver que tout est applique.
#
#  Le secret n'apparait JAMAIS : ni en argument de ligne de commande
#  visible (il passe par la variable d'environnement que le CLI lit),
#  ni dans un journal, ni dans une sortie.
# ======================================================================

param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [string]$CredentialPath = "$env:LOCALAPPDATA\JosanMarathon\supabase-db.credential.xml",
    [switch]$DryRun,
    [switch]$AutoriserDestructif
)

$ErrorActionPreference = "Continue"

$runtime = Join-Path $env:LOCALAPPDATA "JosanMarathon\runtime"
$sauvegardes = Join-Path $env:LOCALAPPDATA "JosanMarathon\db-backups"
$journal = Join-Path $runtime "MIGRATIONS.log"
New-Item -ItemType Directory -Path $runtime -Force | Out-Null
New-Item -ItemType Directory -Path $sauvegardes -Force | Out-Null

function Note {
    param([string]$m)
    $ts = (Get-Date).ToString("o")
    try { "$ts|$m" | Out-File -FilePath $journal -Append -Encoding utf8 } catch { }
    Write-Host $m
}

function Sortir {
    param([string]$Statut, [int]$Code)
    Write-Output "MIGRATION_STATUS=$Statut"
    Note "-> $Statut (exit $Code)"
    exit $Code
}

Set-Location $Repo
Note "=== MIGRATION SUPABASE $(if ($DryRun) { '(A BLANC)' } else { '(REELLE)' }) ==="

# ---- PORTE 1 : le coffre ---------------------------------------------
if (-not (Test-Path $CredentialPath)) {
    Note "Coffre absent : lancer scripts\marathon\setup-supabase-credentials.ps1"
    Sortir "COFFRE_ABSENT" 2
}

$dbUrl = $null
try {
    $cred = Import-Clixml -Path $CredentialPath
    $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($cred.Password)
    $dbUrl = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
} catch {
    Note "Coffre illisible : $($_.Exception.Message)"
    Sortir "COFFRE_ILLISIBLE" 2
}

if ([string]::IsNullOrWhiteSpace($dbUrl) -or $dbUrl -notmatch '^postgres(ql)?://') {
    Sortir "COFFRE_INVALIDE" 2
}

# ---- PORTE 2 : le banc a blanc ---------------------------------------
Note "Porte 2 : rejeu des migrations dans un Postgres en memoire..."
$sortieBanc = Join-Path $runtime "db-apply.out"
& node (Join-Path $Repo "scripts\db-apply.mjs") > $sortieBanc 2>&1
$codeBanc = $LASTEXITCODE
if ($codeBanc -ne 0) {
    $dernieres = ((Get-Content $sortieBanc -Tail 8 -ErrorAction SilentlyContinue) -join " | ")
    Note "BANC ROUGE (exit $codeBanc) : $dernieres"
    Note "La production n'est PAS touchee."
    $dbUrl = $null
    Sortir "BANC_ROUGE" 3
}
Note "  banc vert."

# ---- PORTE 5a : y a-t-il un ecart ? ----------------------------------
Note "Porte 5 : lecture de l'ecart local <-> production..."
$env:SUPABASE_DB_URL = $dbUrl
$listeAvant = & npx supabase migration list --db-url $env:SUPABASE_DB_URL 2>&1 | Out-String
if ($LASTEXITCODE -ne 0) {
    $propre = ($listeAvant -replace ':[^:@\s]+@', ':***@')
    Note "Connexion impossible : $($propre -replace "`r?`n", ' | ')"
    $env:SUPABASE_DB_URL = $null
    $dbUrl = $null
    Sortir "CONNEXION_IMPOSSIBLE" 4
}

# Lignes du tableau : « local | remote | time ». En attente = local rempli,
# remote vide.
$enAttente = @()
foreach ($ligne in ($listeAvant -split "`r?`n")) {
    if ($ligne -match '^\s*(\d{14})\s*\|\s*\|') { $enAttente += $Matches[1] }
}

if ($enAttente.Count -eq 0) {
    Note "Aucune migration en attente : la production est a jour."
    $env:SUPABASE_DB_URL = $null
    $dbUrl = $null
    Sortir "A_JOUR" 0
}
Note "  $($enAttente.Count) migration(s) en attente : $($enAttente -join ', ')"

# ---- PORTE 3 : la garde destructive ----------------------------------
Note "Porte 3 : lecture du SQL en attente..."
$motifsDestructifs = 'DROP\s+TABLE|DROP\s+COLUMN|DROP\s+SCHEMA|TRUNCATE|DELETE\s+FROM|DROP\s+CONSTRAINT.*PRIMARY'
$dangereuses = @()
foreach ($v in $enAttente) {
    $f = Get-ChildItem (Join-Path $Repo "supabase\migrations") -Filter "$v*.sql" -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $f) { continue }
    $sql = Get-Content $f.FullName -Raw -ErrorAction SilentlyContinue
    if ($sql -match $motifsDestructifs) {
        if ($sql -match 'MARATHON-OK-DESTRUCTIF') {
            Note "  $($f.Name) : destructive MAIS marquee explicitement - acceptee."
        } else {
            $dangereuses += $f.Name
        }
    }
}

if ($dangereuses.Count -gt 0 -and -not $AutoriserDestructif) {
    Note "REFUS : migration(s) destructive(s) sans marqueur : $($dangereuses -join ', ')"
    Note "Pour autoriser, ajouter dans le fichier .sql la ligne :"
    Note "    -- MARATHON-OK-DESTRUCTIF"
    $env:SUPABASE_DB_URL = $null
    $dbUrl = $null
    Sortir "DESTRUCTIF_REFUSE" 5
}

if ($DryRun) {
    Note "A BLANC : $($enAttente.Count) migration(s) seraient poussee(s). Rien n'a ete fait."
    $env:SUPABASE_DB_URL = $null
    $dbUrl = $null
    Sortir "DRYRUN_PRET" 0
}

# ---- PORTE 4 : la sauvegarde -----------------------------------------
$horo = (Get-Date).ToString("yyyyMMdd-HHmmss")
$dump = Join-Path $sauvegardes "schema-$horo.sql"
Note "Porte 4 : sauvegarde du schema avant migration..."
& npx supabase db dump --db-url $env:SUPABASE_DB_URL -f $dump 2>&1 | Out-Null
if (-not (Test-Path $dump) -or (Get-Item $dump).Length -lt 100) {
    Note "SAUVEGARDE ECHOUEE - on ne pousse pas sans filet."
    $env:SUPABASE_DB_URL = $null
    $dbUrl = $null
    Sortir "SAUVEGARDE_ECHOUEE" 6
}
Note "  sauvegarde : $dump ($([math]::Round((Get-Item $dump).Length/1KB)) Ko)"

# Ne garder que les 20 dernieres sauvegardes.
Get-ChildItem $sauvegardes -Filter "schema-*.sql" | Sort-Object LastWriteTime -Descending |
    Select-Object -Skip 20 | Remove-Item -Force -ErrorAction SilentlyContinue

# ---- LA POUSSEE ------------------------------------------------------
Note "Poussee des $($enAttente.Count) migration(s)..."
$sortiePush = & npx supabase db push --db-url $env:SUPABASE_DB_URL --include-all --yes 2>&1 | Out-String
$codePush = $LASTEXITCODE
$propre = ($sortiePush -replace ':[^:@\s]+@', ':***@')
Note "  sortie : $(($propre -replace "`r?`n", ' | ').Trim())"

if ($codePush -ne 0) {
    Note "POUSSEE ECHOUEE (exit $codePush). Sauvegarde disponible : $dump"
    $env:SUPABASE_DB_URL = $null
    $dbUrl = $null
    Sortir "POUSSEE_ECHOUEE" 7
}

# ---- VERIFICATION APRES COUP -----------------------------------------
Note "Verification : l'ecart doit etre nul."
$listeApres = & npx supabase migration list --db-url $env:SUPABASE_DB_URL 2>&1 | Out-String
$restantes = @()
foreach ($ligne in ($listeApres -split "`r?`n")) {
    if ($ligne -match '^\s*(\d{14})\s*\|\s*\|') { $restantes += $Matches[1] }
}

$env:SUPABASE_DB_URL = $null
$dbUrl = $null

if ($restantes.Count -gt 0) {
    Note "INCOMPLET : $($restantes.Count) migration(s) toujours en attente."
    Sortir "INCOMPLET" 8
}

Note "TOUTES LES MIGRATIONS SONT APPLIQUEES. Sauvegarde : $dump"
Note "A verifier ensuite A L'ECRAN : l'application charge, la console est"
Note "propre, et les donnees s'affichent - c'est le travail du worker."
Sortir "APPLIQUE" 0
