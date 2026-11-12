# ============================================================
#  V10 - L'ETAT DU MOTEUR, en une page : le STOP (pose par qui, quand),
#  la serie, la ronde, le POOL des mesureurs, les TROIS ecluses, les
#  boites de sortie des couloirs, le registre (ouverts, pas seulement
#  des lignes), la tache planifiee et son dernier tir, puis les
#  dernieres lignes des journaux.
#
#  02.09 (nuit) - ce que l'instrument ne voyait PAS, alors que le
#  moteur le vivait :
#   . le POOL. Jusqu'a six mesureurs tournent sous ~/JosanV10/pool ;
#     l'etat n'en disait pas un mot. « Que fait le moteur en ce moment »
#     etait la seule question a laquelle il ne repondait pas.
#   . l'ecluse CHROME (29.08) : trois verrous, pas deux. Un CHROME tenu
#     par un mort explique a lui seul six mesureurs a l'arret ;
#     l'instrument ne le nommait meme pas. Et il jetait le verrou BRUT a
#     l'ecran alors que c'est du JSON { wer, pid, seit } : on dit qui
#     tient, depuis combien de temps, et si le porteur vit encore.
#   . les boites de sortie (ausgang, 02.09). Une boite `.arbeit`
#     orpheline ou un `<couloir>.abgelehnt.jsonl` sont exactement ce que
#     la refonte du soir a rendu RECUPERABLE - mais rien ne les montrait,
#     donc personne ne les reprenait.
#   . le registre. L'en-tete promettait « les constats ouverts » et le
#     code comptait des LIGNES : 2,9 Mo et ~1550 clefs plus tard
#     (K-1452..K-1542 ce soir), un nombre de lignes ne dit plus rien.
#     Le compte des OUVERTS se demande a offeneEintraege (greffier),
#     jamais a une regle recopiee ici.
#   . un battement illisible TUAIT la page : [datetime] sur du texte
#     abime leve une erreur de conversion et tout ce qui suivait -
#     ecluses, registre, journaux - n'etait jamais affiche.
#
#  Usage : powershell -File scripts/v10/moteur/status-moteur.ps1
#          (-Repo pour un autre depot ; par defaut celui de ce script)
# ============================================================
# 02.09 : le depot etait ecrit EN DUR (C:\Users\wilfr\josan-app). Ce
# script vit dans <depot>\scripts\v10\moteur : le depot se DEDUIT, et
# l'instrument marche depuis n'importe quel clone.
param([string]$Repo = (Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $PSScriptRoot))))
$ErrorActionPreference = "Continue"

$Maison = Join-Path $env:USERPROFILE "JosanV10"
# Memes portes d'entree que le moteur (schleuse.mjs / ausgang.mjs) :
# l'etat regarde le monde ou le moteur ecrit, pas un chemin devine.
$SchleuseDir = if ($env:JOSAN_V10_SCHLEUSE_DIR) { $env:JOSAN_V10_SCHLEUSE_DIR } else { Join-Path $Maison "schleuse" }
$AusgangDir = if ($env:JOSAN_V10_AUSGANG_DIR) { $env:JOSAN_V10_AUSGANG_DIR } else { Join-Path $Maison "ausgang" }
$PoolDir = Join-Path $Maison "pool"

# L'age en minutes d'un horodatage ISO. Rend $null si le texte n'est pas
# une date - AUCUNE date en dur, aucune exception qui emporte la page.
# RoundtripKind + InvariantCulture : « o » s'ecrit en invariant, le lire
# sous une culture francaise etait un pari.
function AgeMin([string]$texte) {
  $t = ([string]$texte).Trim([char]0xFEFF, ' ', "`r", "`n", "`t")
  if (-not $t) { return $null }
  $d = [datetime]::MinValue
  $ok = [datetime]::TryParse($t, [Globalization.CultureInfo]::InvariantCulture,
    [Globalization.DateTimeStyles]::RoundtripKind, [ref]$d)
  if (-not $ok) { return $null }
  return [math]::Round(((Get-Date).ToUniversalTime() - $d.ToUniversalTime()).TotalMinutes, 1)
}

# Un pid VIT-IL ? Meme doctrine que lebtProzess (schleuse.mjs, n433) :
# un numero se reutilise, donc on regarde aussi le nom du processus.
function PidVit($pidBrut, [string]$nomAttendu = "node|claude|powershell|pwsh") {
  $n = 0
  if (-not [int]::TryParse(([string]$pidBrut).Trim(), [ref]$n) -or $n -le 0) { return "pid illisible" }
  $p = Get-Process -Id $n -ErrorAction SilentlyContinue
  if ($null -eq $p) { return "pid $n MORT" }
  if ($p.ProcessName -notmatch $nomAttendu) { return "pid $n = '$($p.ProcessName)' (numero reutilise)" }
  return "pid $n vivant"
}

Write-Host "=== JOSAN MOTEUR V10 - ETAT ==="
Write-Host ("Depot : {0}" -f $Repo)

$stopF = Join-Path $Maison "STOP"
if (Test-Path $stopF) {
  # stop-moteur.ps1 ecrit « pose le <iso> par <user>@<machine> » : on le
  # rend, pour qu'un STOP oublie depuis trois jours se voie tout de suite.
  $mot = ""
  try { $mot = (Get-Content $stopF -Raw -ErrorAction Stop).Trim() } catch { $mot = "(illisible)" }
  Write-Host ("STOP : POSE (tout est couche) - {0}" -f $(if ($mot) { $mot } else { "sans mention" }))
  Write-Host "  -> pour relancer : powershell -File scripts/v10/moteur/stop-moteur.ps1 -Reprendre"
} else {
  Write-Host "STOP : absent (le moteur a le droit de vivre)"
}

foreach ($h in @("serie", "ronde")) {
  $f = Join-Path $Maison "$h.herzschlag"
  if (-not (Test-Path $f)) { Write-Host ("{0} : aucun battement (jamais demarree ?)" -f $h.ToUpper()); continue }
  $brut = ""
  try { $brut = Get-Content $f -Raw -ErrorAction Stop } catch { $brut = "" }
  $age = AgeMin $brut
  if ($null -eq $age) {
    # 02.09 : un battement abime ne doit plus emporter la page entiere.
    Write-Host ("{0} : battement ILLISIBLE ('{1}') - a regarder." -f $h.ToUpper(), ([string]$brut).Trim())
  } else {
    # La serie bat toutes les ~60 s, la ronde a chaque tour : au-dela de
    # 10 min, ce qui bat est en train de mourir. On le DIT, on ne laisse
    # pas le lecteur faire la soustraction.
    $verdict = if ($age -gt 10) { "  <-- MUET depuis trop longtemps" } else { "" }
    Write-Host ("{0} : dernier battement il y a {1} min{2}" -f $h.ToUpper(), $age, $verdict)
  }
}

# LE POOL : ce que le moteur fait EN CE MOMENT (une fiche par revier).
$fiches = @(Get-ChildItem $PoolDir -Filter *.json -ErrorAction SilentlyContinue)
if ($fiches.Count -eq 0) {
  Write-Host "POOL : aucun mesureur en cours."
} else {
  Write-Host ("POOL : {0} mesureur(s) en fiche" -f $fiches.Count)
  foreach ($f in $fiches) {
    $w = $null
    try { $w = Get-Content $f.FullName -Raw -ErrorAction Stop | ConvertFrom-Json }
    catch { Write-Host ("  {0} : fiche ILLISIBLE ({1})" -f $f.Name, $_.Exception.Message); continue }
    $depuis = AgeMin $w.seit
    $quand = if ($null -eq $depuis) { "depuis ?" } else { "depuis $depuis min" }
    Write-Host ("  {0} : {1}, {2}" -f $(if ($w.revier) { $w.revier } else { $f.BaseName }), (PidVit $w.pid), $quand)
  }
}

# LES TROIS ECLUSES (D, MESS, CHROME depuis le 29.08). Le verrou est du
# JSON { wer, pid, seit } : on le LIT, on ne le jette plus brut a l'ecran.
foreach ($s in @("D", "MESS", "CHROME")) {
  $f = Join-Path $SchleuseDir "$s.lock"
  if (-not (Test-Path $f)) { Write-Host ("ECLUSE {0} : libre" -f $s); continue }
  $v = $null
  try { $v = Get-Content $f -Raw -ErrorAction Stop | ConvertFrom-Json } catch { $v = $null }
  if ($null -eq $v) {
    # Un verrou illisible peut etre en train de s'ecrire (grace de 10 s,
    # schleuse.mjs) ; au-dela il avoue et le verdict le reprend.
    Write-Host ("ECLUSE {0} : occupee - verrou ILLISIBLE (en cours d'ecriture, ou a reprendre comme orphelin)" -f $s)
    continue
  }
  $depuis = AgeMin $v.seit
  $quand = if ($null -eq $depuis) { "depuis ?" } else { "depuis $depuis min" }
  Write-Host ("ECLUSE {0} : occupee par {1} - {2}, {3}" -f $s, $(if ($v.wer) { $v.wer } else { "?" }), $quand, (PidVit $v.pid))
}

# LES BOITES DE SORTIE (ausgang, 02.09) : ce qui attend le Greffier, ce
# qui est reste au sol, ce que le registre a refuse. La refonte du soir
# rend tout cela recuperable - encore faut-il le VOIR.
$boites = @(Get-ChildItem $AusgangDir -Filter *.jsonl* -ErrorAction SilentlyContinue)
if ($boites.Count -eq 0) {
  Write-Host "BOITES des couloirs : vides (tout est verse au registre)."
} else {
  foreach ($b in $boites) {
    $lignes = 0
    try { foreach ($l in [System.IO.File]::ReadLines($b.FullName)) { if ($l.Trim()) { $lignes++ } } }
    catch { Write-Host ("  {0} : illisible ({1})" -f $b.Name, $_.Exception.Message); continue }
    if ($b.Name -like "*.arbeit") {
      Write-Host ("  {0} : {1} ligne(s) RESTEES AU SOL - le prochain tour du Greffier les rattrape (nachgeholt)." -f $b.Name, $lignes)
    } elseif ($b.Name -like "*.abgelehnt.jsonl") {
      Write-Host ("  {0} : {1} ligne(s) REFUSEES par le registre - a lire, elles ne partiront pas seules." -f $b.Name, $lignes)
    } else {
      Write-Host ("  {0} : {1} ligne(s) en attente du Greffier." -f $b.Name, $lignes)
    }
  }
}

# LE REGISTRE. On compte les lignes en flux ([ReadLines], pas un
# Get-Content qui charge 2,9 Mo en objets), et on demande les OUVERTS au
# greffier lui-meme (offeneEintraege) : la regle de cloture vit la-bas,
# une copie ici mentirait des qu'elle bougerait.
$kon = Join-Path $Repo "docs\AUTOPILOT\V10\REGISTER\KONSTATE.jsonl"
if (-not (Test-Path $kon)) {
  Write-Host "REGISTRE des constats : vide"
} else {
  $n = 0
  try { foreach ($l in [System.IO.File]::ReadLines($kon)) { if ($l.Trim()) { $n++ } } }
  catch { $n = -1 }
  if ($n -lt 0) { Write-Host "REGISTRE des constats : ILLISIBLE" }
  else { Write-Host ("REGISTRE des constats : {0} ligne(s)" -f $n) }

  # 03.09 : ce geste s'ecrivait avec des GUILLEMETS DOUBLES - PowerShell 5.1
  # les mange en passant l'argument a node.exe, et le greffier repondait
  # « SyntaxError » a chaque etat. Le JS ne porte plus que des apostrophes.
  $geste = "import('file:///' + process.argv[1].replace(/\\/g,'/')).then(m=>{const o=m.offeneEintraege('konstate');console.log(o.length+' '+(o.map(e=>e.schluessel).sort().pop()||'-'))}).catch(e=>{console.error(e.message);process.exit(1)})"
  $reg = Join-Path $Repo "scripts\v10\greffier\register.mjs"
  $sortie = $null
  try { $sortie = & node -e $geste $reg } catch { $sortie = $null }
  if ($LASTEXITCODE -eq 0 -and $sortie) {
    $p = ("$sortie").Trim() -split "\s+"
    Write-Host ("  dont OUVERTS : {0} (derniere clef : {1})" -f $p[0], $p[1])
  } else {
    # Jamais un silence : si le greffier n'a pas repondu, on le dit,
    # plutot que de laisser croire qu'il n'y a rien d'ouvert.
    Write-Host "  dont OUVERTS : inconnu - le greffier n'a pas repondu (node absent, ou registre en cours d'ecriture)."
  }
}

$tache = Get-ScheduledTask -TaskName "Josan Moteur v10" -ErrorAction SilentlyContinue
if ($null -eq $tache) {
  Write-Host "TACHE planifiee : non installee (install-moteur.ps1 = geste de le propriétaire)"
} else {
  # 02.09 : l'etat de la tache seul ne dit pas si elle TIRE. Son dernier
  # tir et son code de retour, si - c'est la premiere chose a regarder
  # quand le moteur a l'air mort sans qu'aucun journal ne bouge.
  $info = Get-ScheduledTaskInfo -TaskName "Josan Moteur v10" -ErrorAction SilentlyContinue
  if ($null -eq $info) {
    Write-Host ("TACHE planifiee : {0}" -f $tache.State)
  } else {
    Write-Host ("TACHE planifiee : {0} - dernier tir {1} (code {2}), prochain {3}" -f `
        $tache.State, $info.LastRunTime, $info.LastTaskResult, $info.NextRunTime)
  }
}

# 03.09 : les journaux sont ecrits en UTF-8 (Add-Content -Encoding utf8
# cote serie, node cote ronde) et Get-Content les lisait en ANSI : tout
# tiret cadratin sortait « â€” ». Un etat qu'on ne peut pas lire n'est
# pas un etat. L'encodage se dit, il ne se devine pas.
foreach ($j in @("serie.log", "ronde.log")) {
  $f = Join-Path $Maison $j
  if (Test-Path $f) {
    Write-Host "--- dernieres lignes de $j ---"
    Get-Content $f -Tail 6 -Encoding UTF8 -ErrorAction SilentlyContinue | ForEach-Object { Write-Host ("  " + $_) }
  }
}

# 02.09 : le travail REEL est dans les journaux des mesureurs, pas dans
# celui du superviseur. On montre le plus recent - sans jamais lister les
# centaines de mesureur-*.log accumules depuis le 28.08.
$dernier = Get-ChildItem $Maison -Filter "mesureur-*.log" -ErrorAction SilentlyContinue |
  Sort-Object LastWriteTime -Descending | Select-Object -First 1
if ($dernier) {
  Write-Host ("--- dernieres lignes de {0} (mesureur le plus recent) ---" -f $dernier.Name)
  $lignes = @(Get-Content $dernier.FullName -Tail 6 -Encoding UTF8 -ErrorAction SilentlyContinue)
  # Un journal VIDE est un fait, pas un blanc : le mesureur vient de
  # naitre, ou il n'a rien ecrit. On ne laisse pas le lecteur deviner.
  if ($lignes.Count -eq 0) { Write-Host "  (vide - le mesureur n'a encore rien ecrit)" }
  else { $lignes | ForEach-Object { Write-Host ("  " + $_) } }
}
exit 0
