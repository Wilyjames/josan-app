# ============================================================
#  V10 - ARRETER LE MOTEUR proprement : poser le STOP (la serie et la
#  ronde se couchent seules et le disent), et au besoin abattre les
#  processus encore vivants. -Reprendre retire le STOP.
#  La tache planifiee RESTE installee : elle se couche sur STOP a
#  chaque tir (c'est le dessin) ; sa suppression est un geste admin.
#
#  02.09 (nuit) - ce qui a bouge SOUS l'instrument, et qu'il ignorait :
#   . le moteur ne tient plus la seule ronde : un POOL de mesureurs vit
#     sous ~/JosanV10/pool (un .json par revier, avec son pid). L'en-tete
#     promettait « abattre les processus encore vivants » et -Hart
#     n'abattait QUE la ronde : jusqu'a six mesureurs, chacun avec son
#     Chrome, survivaient a l'arret dur. La promesse est tenue ; on
#     couche le pool comme la serie le couche elle-meme (PoolAbraeumen,
#     mesure du 28.08 : « un STOP qui ne couche pas tout n'est pas un
#     STOP »).
#   . trois ecluses depuis le 29.08 (D, MESS, CHROME), pas deux. Un
#     arret dur laisse des verrous au sol ; ils se REPRENNENT seuls
#     (verwaist, schleuse.mjs) - on ne les efface donc pas a la main, on
#     les NOMME, sinon personne ne sait ce qui reste ouvert.
#   . un pid Windows se REUTILISE (lecon n433, schleuse.mjs) : un numero
#     lu dans un fichier ne prouve rien. On ne tue que ce qui vit ET
#     porte le nom attendu.
#
#  Usage :
#    powershell -File scripts/v10/moteur/stop-moteur.ps1            (arret doux)
#    powershell -File scripts/v10/moteur/stop-moteur.ps1 -Hart      (arret + kill)
#    powershell -File scripts/v10/moteur/stop-moteur.ps1 -Reprendre (relance)
#  Sorties : 0 = fait ; 2 = ordre contradictoire, ou geste qui a echoue.
# ============================================================
param([switch]$Hart, [switch]$Reprendre)
$ErrorActionPreference = "Continue"

$Maison = Join-Path $env:USERPROFILE "JosanV10"
$Stop = Join-Path $Maison "STOP"
$PoolDir = Join-Path $Maison "pool"
$RondePid = Join-Path $Maison "ronde.pid"
# L'ecluse se deplace par JOSAN_V10_SCHLEUSE_DIR (schleuse.mjs, et les
# bancs qui la mettent en bac a sable) : l'instrument regarde le MEME
# monde que le moteur, jamais un chemin devine.
$SchleuseDir = if ($env:JOSAN_V10_SCHLEUSE_DIR) { $env:JOSAN_V10_SCHLEUSE_DIR } else { Join-Path $Maison "schleuse" }

# 02.09 : « -Reprendre -Hart » etait un ordre contradictoire AVALE en
# silence - le -Hart tombait sans un mot, et l'appelant croyait avoir
# abattu quelque chose. Un ordre qu'on ne peut pas executer se refuse.
if ($Reprendre -and $Hart) {
  Write-Host "Ordre contradictoire : -Reprendre releve le moteur, -Hart l'abat. Choisis l'un des deux."
  exit 2
}

if ($Reprendre) {
  $etait = Test-Path $Stop
  Remove-Item $Stop -Force -ErrorAction SilentlyContinue
  # 02.09 : le Remove-Item silencieux pouvait echouer (fichier tenu,
  # droits) et l'instrument annoncait la reprise quand meme. On verifie
  # ce qu'on vient de faire AVANT de l'annoncer.
  if (Test-Path $Stop) {
    Write-Host "ECHEC : le STOP est toujours la ($Stop). RIEN n'est relance."
    exit 2
  }
  if ($etait) { Write-Host "STOP retire." } else { Write-Host "Aucun STOP n'etait pose - rien a retirer." }
  # 02.09 : « la tache relevera la serie dans les 5 minutes » n'est vrai
  # que si la tache EXISTE et n'est pas desactivee. Dite sans regarder,
  # c'etait une promesse en l'air - et le moteur restait mort pendant
  # qu'on le croyait releve.
  $tache = Get-ScheduledTask -TaskName "Josan Moteur v10" -ErrorAction SilentlyContinue
  if ($null -eq $tache) {
    Write-Host "MAIS la tache planifiee 'Josan Moteur v10' n'est PAS installee : RIEN ne relevera la serie."
    Write-Host "  -> powershell -File scripts/v10/moteur/install-moteur.ps1  (geste de le propriétaire)"
  } elseif ("$($tache.State)" -eq "Disabled") {
    Write-Host "MAIS la tache 'Josan Moteur v10' est DESACTIVEE : RIEN ne relevera la serie."
  } else {
    Write-Host ("Tache 'Josan Moteur v10' : {0} - la serie sera relevee dans les 5 minutes." -f $tache.State)
  }
  exit 0
}

New-Item -ItemType Directory -Force $Maison | Out-Null
# SANS BOM (lecon du 29.08, serie.ps1) : Set-Content -Encoding utf8 en
# PS 5.1 pose ef bb bf devant le texte. Le STOP est surtout un
# Test-Path, mais status-moteur.ps1 en LIT desormais la ligne pour dire
# QUI l'a pose et QUAND : un BOM la salissait des le premier caractere.
$qui = "$env:USERNAME@$env:COMPUTERNAME"
$mot = "pose le " + (Get-Date -Format o) + " par " + $qui
if ($Hart) { $mot = $mot + " (-Hart)" }
[System.IO.File]::WriteAllText($Stop, $mot, (New-Object System.Text.UTF8Encoding $false))
Write-Host "STOP pose - la serie et la ronde se couchent a leur prochain battement."

if ($Hart) {
  # 02.09 : un pid lu dans un fichier n'est la preuve de rien - Windows
  # REUTILISE les numeros (lecon n433, schleuse.mjs). Avant, on tuait le
  # numero de confiance ; sur un numero redonne a un autre programme,
  # -Hart abattait un innocent. On verifie qu'il vit ET qu'il porte le
  # nom attendu, et on DIT ce qu'on a fait, ou pas fait.
  function AbattreSiCest([string]$quoi, $pidTexte, [string]$nomAttendu) {
    $brut = ([string]$pidTexte).Trim()
    if (-not $brut) { Write-Host ("{0} : aucun pid - rien a abattre." -f $quoi); return $false }
    $n = 0
    if (-not [int]::TryParse($brut, [ref]$n) -or $n -le 0) {
      Write-Host ("{0} : pid illisible ('{1}') - rien n'est abattu." -f $quoi, $brut)
      return $false
    }
    $p = Get-Process -Id $n -ErrorAction SilentlyContinue
    if ($null -eq $p) { Write-Host ("{0} : pid {1} deja mort." -f $quoi, $n); return $false }
    if ($p.ProcessName -notmatch $nomAttendu) {
      Write-Host ("{0} : le pid {1} est '{2}', pas '{3}' - numero REUTILISE, on n'y touche pas." -f $quoi, $n, $p.ProcessName, $nomAttendu)
      return $false
    }
    # 02.09 : le « 2>$null » d'avant avalait l'echec de taskkill
    # (processus protege, droits manquants) et l'instrument annoncait
    # « abattue » quand meme. L'erreur reste visible, le code est lu.
    & taskkill /PID $n /T /F | Out-Null
    if ($LASTEXITCODE -eq 0) { Write-Host ("{0} abattu (pid {1})." -f $quoi, $n); return $true }
    Write-Host ("{0} : taskkill a REFUSE le pid {1} (code {2}) - il vit peut-etre encore." -f $quoi, $n, $LASTEXITCODE)
    return $false
  }

  if (Test-Path $RondePid) {
    AbattreSiCest "RONDE" (Get-Content $RondePid -Raw -ErrorAction SilentlyContinue) "node" | Out-Null
  } else {
    Write-Host "RONDE : aucun ronde.pid - rien a abattre."
  }
  # 02.09 : le ronde.pid SURVIVAIT a l'abattage. La serie (RondeSichern)
  # et l'etat relisaient ensuite un numero mort - et si Windows l'avait
  # redonne a un autre node, la serie croyait la ronde vivante et ne la
  # relevait plus jamais. Le fichier part avec le processus.
  Remove-Item $RondePid -Force -ErrorAction SilentlyContinue

  # LE POOL (28.08 / 02.09) : un .json par revier, { revier, pid, log,
  # seit }. On fait ici ce que la serie fait sur STOP (PoolAbraeumen) -
  # abattre puis retirer la fiche - au lieu de laisser six mesureurs
  # bruler des jetons derriere un STOP tout juste pose.
  $abattus = 0
  $fiches = @(Get-ChildItem $PoolDir -Filter *.json -ErrorAction SilentlyContinue)
  foreach ($f in $fiches) {
    $w = $null
    try { $w = Get-Content $f.FullName -Raw -ErrorAction Stop | ConvertFrom-Json }
    catch {
      # Une fiche illisible n'est pas un pid : on ne devine pas, on le dit.
      Write-Host ("POOL : fiche {0} illisible ({1}) - retiree, aucun processus abattu de ce chef." -f $f.Name, $_.Exception.Message)
      Remove-Item $f.FullName -Force -ErrorAction SilentlyContinue
      continue
    }
    $nom = if ($w -and $w.revier) { [string]$w.revier } else { $f.BaseName }
    if (AbattreSiCest ("MESUREUR " + $nom) $w.pid "node|claude|powershell|pwsh") { $abattus++ }
    Remove-Item $f.FullName -Force -ErrorAction SilentlyContinue
  }
  Write-Host ("POOL : {0} fiche(s) lue(s), {1} mesureur(s) abattu(s) ; le pool est vide." -f $fiches.Count, $abattus)

  # Les verrous laisses au sol. On ne les EFFACE pas : effacer un verrou
  # sous un porteur encore vivant, c'est fabriquer deux ecrivains. Ils se
  # reprennent seuls comme orphelins (schleuseVerdikt) ; l'instrument les
  # NOMME, pour que ce qui reste ouvert soit vu.
  foreach ($s in @("D", "MESS", "CHROME")) {
    $lock = Join-Path $SchleuseDir "$s.lock"
    if (-not (Test-Path $lock)) { continue }
    $porteur = "?"
    try {
      $v = Get-Content $lock -Raw -ErrorAction Stop | ConvertFrom-Json
      if ($v -and $v.wer) { $porteur = [string]$v.wer }
    } catch { $porteur = "? (verrou illisible)" }
    Write-Host ("ECLUSE {0} : verrou laisse au sol (tenu par {1}) - repris seul comme orphelin, aucun geste a faire." -f $s, $porteur)
  }

  Write-Host "Les workers en cours finissent ou meurent a leur timeout ; le STOP empeche toute releve."
}
exit 0
