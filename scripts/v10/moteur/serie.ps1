# ============================================================
#  V10 - LA SERIE : le superviseur seriel du moteur (KONZEPT-MOTEUR,
#  fige le 27.08). UN worker claude-opus-5 a la fois, sur dossier
#  instruit, jamais d'agent. Il veille aussi sur la RONDE (le processus
#  ronde.mjs) : morte, il la releve.
#
#  Les onze lecons de la v6, heritees par leur NOM (le corps est neuf) :
#  1 resurrection par tache planifiee (install-moteur.ps1, IgnoreNew) ;
#  2 le fichier STOP respecte partout ; 3 worker en processus separe,
#  timeout dur, adoption par le suivant ; 4 arbre sale adopte (le
#  contrat du worker le porte) ; 5 limite d'usage LUE, attente exacte ;
#  6 jeton mort = drapeau sur le Bureau, reprise seule ; 7 CLI re-resolu
#  a chaque tick (MSIX d'abord) ; 8 machine tenue eveillee ; 9 la ronde
#  survit et s'adopte par PID ; 10 echecs classes, attente croissante ;
#  11 journal du superviseur, chaque decision ecrite.
#
#  Ce script ne s'installe pas lui-meme : install-moteur.ps1 est le
#  geste de le propriétaire.
#
#  OU EN EST LA MAISON, AU MATIN DU 03.09.2026, ETAT FINAL (l'en-tete se
#  met a jour, il ne s'efface pas ; l'etat d'avant est garde entre
#  parentheses).
#  LA CAMPAGNE DES AGENTS EST FINIE. Hors du moteur : 32 agents de mesure
#  ont depose 245 defauts, dont 112 graves — 73 CONFIRMES par refutateur,
#  39 refutes — et 133 moyens/bas ; 45 agents de reparation en ont repare
#  194, refuse 37 (scenario sans producteur : devenus des tests SAINS) et
#  renvoye 32 ; puis 42 agents, un par banc, ont repare 146 preuves de
#  plus, rendu 39 SAINES, laisse 13 debout et pose 31 QUESTIONS. Registre :
#  69 des 73 clefs de campagne sont FERMEES (K-1452..K-1524) ; quatre
#  restent OUVERTES (K-1462, K-1463, K-1468, K-1469), et le dossier des
#  regles K-1525 est clos par K-1542. Rapports, sous docs/AUTOPILOT/V10/ :
#  AGENTEN-BILAN-2026-09-02.md, AGENTEN-REPARATION-2026-09-02.md,
#  AGENTEN-98-PREUVES-2026-09-03.md, AGENTEN-V10-NACHT-2026-09-03.md,
#  ENTSCHEIDUNGEN-31-2026-09-03.md.
#  CE QUE LA SERIE DOIT EN SAVOIR, ET RIEN DE PLUS : la suite qu'un worker
#  lance dans son tick pese 790 fichiers / ~10 975 tests verts et dure 2 a 3
#  minutes machine libre, 6 a 10 minutes sous charge (772 / 10 789 plus tot
#  ce matin, ~770 / ~10 700 la nuit derniere) ; un defaut s'y prouve par
#  it.fails, donc le bilan compte encore SEPT « expected fail » — 11 plus
#  tot ce matin, 98 la nuit derniere, 469 le 02.09 — qui ne sont PAS des
#  rouges : la serie passe le tail au classement SANS jamais chercher un
#  motif « fail » (voir plus bas).
#  Les modeles ne bougent pas : opus juge, sonnet mesure ; RIEN ici
#  n'utilise Fable.
#  03.09 — LES 31 REGLES NE SONT PLUS UNE ATTENTE : ELLES SONT TRANCHEES ET
#  POSEES. le propriétaire a repondu en bloc (« toutes ont comme reponse ta
#  recommandation ») et 15 agents d'implementation les ont cablees ce matin
#  (ENTSCHEIDUNGEN-31-2026-09-03.md ; migrations 20260903031700, 090000,
#  091000, 092000 — garde des migrations VERTE a 57, empreinte des droits
#  e1334423811b). Ce que cela change ICI, et rien de plus : un worker ne
#  rencontre plus de regle « en attente de le propriétaire », il mesure la regle
#  NOUVELLE ; le tail d'un tick sain peut donc citer ces decisions sans
#  qu'aucune borne de ce script ne s'y appuie. Un BLOCKED reste un BLOCKED :
#  la serie le met de cote (Wortlaut 186), jamais en ECHEC.
# ============================================================
param([string]$Repo = "C:\Users\wilfr\josan-app")

$ErrorActionPreference = "Continue"
# La tache planifiee lance ce script depuis system32 : TOUT chemin
# relatif (node scripts/...) tomberait dans le vide, et l'erreur serait
# avalee — mesure a la deuxieme minute de vie du moteur : « Rien a
# juger » alors que R01 attendait. Le depot est le sol, on s'y place.
Set-Location $Repo
# La maison vit sous USERPROFILE, JAMAIS sous AppData\Local : la
# virtualisation MSIX redirige les ecritures AppData d'un processus de
# l'app Claude vers Packages\Claude_*\LocalCache — deux mondes, mesure
# du 27.08 : un STOP pose depuis l'app restait invisible a la serie
# reelle, et une session de navigateur nee d'une fenetre lancee depuis
# l'app restait invisible au worker reel. USERPROFILE n'est pas redirige.
$Maison = Join-Path $env:USERPROFILE "JosanV10"
$Stop = Join-Path $Maison "STOP"
$Journal = Join-Path $Maison "serie.log"
$Herz = Join-Path $Maison "serie.herzschlag"
$RondePid = Join-Path $Maison "ronde.pid"
$Drapeau = Join-Path ([Environment]::GetFolderPath("Desktop")) "JOSAN-MOTEUR-BESOIN-DE-TOI.txt"
New-Item -ItemType Directory -Force $Maison | Out-Null

function Log($was) {
  $z = "{0} {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $was
  Write-Host $z
  Add-Content -Path $Journal -Value $z -Encoding utf8
}

# --- lecon 8 : la machine ne dort pas tant que le moteur vit ---
Add-Type -Name Wach -Namespace Josan -MemberDefinition `
  '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint esFlags);'
# 0x80000001 (ES_CONTINUOUS | ES_SYSTEM_REQUIRED) depasse Int32 en PS 5.1 :
# le litteral doit etre UInt32 explicite, sinon SetThreadExecutionState
# plante a CHAQUE tour de boucle et la serie meurt/renait sans fin
# (mesure du 27.08 12:44 : le vrai coupable des fenetres et de la double
# Nutzung, pas le mutex).
function Wachhalten { [Josan.Wach]::SetThreadExecutionState([uint32]2147483649) | Out-Null }

# --- lecon 7 : le CLI re-resolu a CHAQUE tick, MSIX d'abord ---
# Chemin REEL mesure le 27.08 au premier demarrage (le premier motif
# visait un sous-dossier qui n'existe pas — panne payee en une minute
# de vie du moteur) : LocalCache\Roaming\Claude\claude-code\<version>\claude.exe.
# La version la plus recente gagne, par date d'ecriture.
function ClaudeCli {
  # 02.09 — L'INSTALLATION NATIVE D'ABORD, ET VOICI POURQUOI. `claude update`
  # a mis a jour le CLI de 2.1.255 vers 2.1.258 ce jour-la, et le moteur
  # serait reste sur 2.1.255 POUR TOUJOURS : la mise a jour ecrit dans
  # l'installation dite « native » (~\.local\bin\claude.exe), que cette
  # fonction ne regardait pas, tandis que les dossiers versionnes de MSIX et
  # de Roaming gardent les anciennes versions cote a cote sans jamais en
  # recevoir de neuve. Chaque mise a jour faite par le propriétaire aurait donc
  # profite a tout le monde SAUF au moteur, en silence, indefiniment.
  #
  # C'est aussi la seule des trois qui se tient a jour toute seule : les
  # deux autres reculent dans le temps a mesure qu'elles vieillissent.
  $nativ = Join-Path $env:USERPROFILE ".local\bin\claude.exe"
  if (Test-Path $nativ) { return $nativ }
  $msix = Get-ChildItem "$env:LOCALAPPDATA\Packages\Claude_*\LocalCache\Roaming\Claude\claude-code\*\claude.exe" `
    -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if ($msix) { return $msix.FullName }
  $npm = Join-Path $env:APPDATA "npm\claude.cmd"
  if (Test-Path $npm) { return $npm }
  $cmd = Get-Command claude -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  return $null
}

# --- lecon 9 : la ronde survit ; morte, on la releve, par PID ---
function RondeSichern {
  $lebt = $false
  if (Test-Path $RondePid) {
    $rpid = Get-Content $RondePid -ErrorAction SilentlyContinue
    if ($rpid) {
      $p = Get-Process -Id $rpid -ErrorAction SilentlyContinue
      if ($p -and $p.ProcessName -match "node") { $lebt = $true }
    }
  }
  if (-not $lebt) {
    Log "RONDE morte ou absente - relevee."
    $p = Start-Process -FilePath "node" -ArgumentList "scripts/v10/moteur/ronde.mjs" `
      -WorkingDirectory $Repo -WindowStyle Hidden -PassThru
    Set-Content -Path $RondePid -Value $p.Id -Encoding ascii
  }
}

# --- Wortlaut 182 (Q18, 27.08 soir) : LA SERIE INSISTE, ET ELLE ARRANGE
#     L'ERREUR AVANT DE CONTINUER. Rendu possible par le Wortlaut 181
#     (Q19, le moteur se connecte seul) : quand le profil V10 n'a plus
#     de session, la serie ne pose plus SEULEMENT le drapeau et
#     n'attend plus SEULEMENT le propriétaire - elle tente d'abord le coffre.
#     Rend { vivante, reparee } - reparee = une session MORTE vient
#     d'etre reconstruite (donc la retentative peut sauter l'attente) ;
#     une session DEJA vivante (reparee=false) ne le peut pas, sinon un
#     BLOCKED sans rapport avec la session tournerait sans jamais
#     attendre, sous pretexte que le mot "session" apparait dans son
#     motif.
function SitzungSichern {
  $r = & node "scripts/v10/oeil/sitzung-coffre.mjs" 2>&1
  $vivante = $LASTEXITCODE -eq 0
  $reparee = $vivante -and ($r -match "nee par le coffre")
  if ($vivante) { Log "SITZUNG: $r" } else { Log "SITZUNG: $r (le coffre n'a pas suffi)" }
  return @{ vivante = $vivante; reparee = $reparee }
}

function MoteurCli([string]$geste, [string[]]$args2, [string]$stdinText) {
  $tous = @("scripts/v10/moteur/moteur-cli.mjs", $geste) + $args2
  if ($null -ne $stdinText) {
    $tmp = Join-Path $Maison "cli-stdin.tmp"
    # SANS BOM (29.08) : Set-Content -Encoding utf8 en PS 5.1 pose un BOM
    # (ef bb bf) devant TOUT ce qui passe par ce pont. Le geste pool-plan
    # recoit ici la liste des workers VIVANTS en JSON — un BOM la rendait
    # illisible, le catch renvoyait une liste VIDE, et le plan croyait que
    # RIEN ne tournait : il proposait alors de relancer des Reviere deja
    # en cours, sur des couloirs de profil deja ouverts. Mesure du 29.08.
    [System.IO.File]::WriteAllText($tmp, $stdinText, (New-Object System.Text.UTF8Encoding $false))
    $out = Get-Content $tmp -Raw | & node @tous
  } else {
    $out = & node @tous
  }
  return @{ code = $LASTEXITCODE; out = ($out | Out-String).Trim() }
}

# TROU 3 (mesure du 27.08 12:34 : DEUX series vivantes a la fois, la
# Nutzung bruleee en double). La tache est IgnoreNew, mais quand la
# premiere serie dort dans un WaitForExit de 75 min, Windows ne la voit
# pas "en cours" au sens de l instance, et un declenchement manuel + un
# declenchement planifie ont pu naitre ensemble. Un MUTEX nomme tranche :
# une seule serie vit, jamais deux. Celle qui arrive en second se couche.
$mutexNeu = $false
$mutex = New-Object System.Threading.Mutex($true, "Global\JosanMoteurV10Serie", [ref]$mutexNeu)
if (-not $mutexNeu) {
  Log "SERIE: une autre serie vit deja (mutex tenu) - ce demarrage se couche."
  exit 0
}

Log "SERIE: demarrage (pid $PID). STOP: $Stop"
# TROU 1 (meme mesure) : le STOP DOIT etre lu AVANT de reprendre le verrou
# et de lancer quoi que ce soit. Sans cela, une serie relevee juste apres
# un STOP lancait un tick de 33 min avant de revoir la condition.
if (Test-Path $Stop) { Log "STOP present au demarrage - la serie se couche sans rien lancer."; $mutex.ReleaseMutex(); exit 0 }
# Lecon payee a la premiere heure de vie : une serie abattue en plein tick
# laisse SON verrou D derriere elle, et la suivante attendait 90 minutes
# le verdict d'orphelin. Le mutex garantit l unicite : reprendre le verrou
# a son propre nom est donc sur.
MoteurCli "schleuse-gib" @("D", "serie") $null | Out-Null
$fehlerFolge = 0

# ============================================================
#  LE POOL DE MESUREURS (Wortlaut 187, 28.08). Decision de le propriétaire :
#  « fait donc le parallelisme », « va a 5 woker », « voire 6 worker »,
#  « je ne veux pas que la limite de la ram soit berucksictigt ».
#
#  CE QUI SE PARALLELISE : la MESURE. Un mesureur lit l'ecran, constate,
#  depose — il ne commite pas, ne deploie pas, ne fusionne rien. Le
#  JUGEMENT reste la boucle serielle ci-dessous, inchangee : LA SERIE
#  ELLE-MEME est le correcteur, un seul, avec l'ecluse D.
#  6 workers = 1 correcteur (cette boucle) + 5 mesureurs en fond.
#
#  Chaque mesureur a SON couloir de profil (profil-couloir.mjs) : un
#  profil Chrome ne s'ouvre que par un navigateur a la fois, et deux
#  mesureurs sur le meme profil se voleraient leur session.
# ============================================================
$PoolDir = Join-Path $Maison "pool"
New-Item -ItemType Directory -Force $PoolDir | Out-Null

# Le STOP couche TOUT, mesureurs compris (mesure du 28.08 : la serie
# sortait en laissant jusqu'a cinq workers brûler des tokens et toucher
# la production derriere elle). Un STOP qui ne couche pas tout n'est pas
# un STOP.
function PoolAbraeumen($motif) {
  foreach ($f in Get-ChildItem $PoolDir -Filter *.json -ErrorAction SilentlyContinue) {
    try { $w = Get-Content $f.FullName -Raw | ConvertFrom-Json } catch { Remove-Item $f.FullName -Force -EA 0; continue }
    if (Get-Process -Id $w.pid -ErrorAction SilentlyContinue) {
      & taskkill /PID $w.pid /T /F 2>$null | Out-Null
      Log ("POOL: mesureur {0} abattu - {1}." -f $w.revier, $motif)
    }
    Remove-Item $f.FullName -Force -EA 0
  }
}

# TROU 4 (mesure du 28.08 soir, apres n370 clos) : SIX attentes bloquantes
# du switch et de la boucle (CLI introuvable, rien a juger, ecluse
# occupee, JETON mort, ECHEC 5/15/45 min, LIMITE d'usage — celle-la peut
# durer des heures) utilisaient Start-Sleep NU. Deux consequences,
# mesurees : (1) le pool n'etait JAMAIS nourri pendant ces attentes — la
# file d'attente est passee de 20 a 51 pendant qu'un ECHEC #3 dormait 45
# min, les mesureurs finis n'etaient ni moissonnes ni remplaces ; (2) le
# STOP lui-meme n'etait vu qu'AU REVEIL — un STOP pose pendant une LIMITE
# de plusieurs heures serait reste sans effet tout ce temps, alors que le
# Wortlaut 186 promet que le moteur reagit. Ce geste remplace CHAQUE
# Start-Sleep du switch : il dort par petits pas, nourrit le pool toutes
# les 60 s, et rend le controle des que STOP apparait.
function DormirEtNourrir([int64]$ms, [string]$motif) {
  $fin = (Get-Date).AddMilliseconds($ms)
  $poolUhr = Get-Date
  while ((Get-Date) -lt $fin) {
    if (Test-Path $Stop) { Log "STOP vu pendant l'attente ($motif) - reaction immediate."; return $true }
    # 02.09 : l'attente BAT. Sans cette ligne, 284 des 303 « REVEIL : la
    # machine a dormi » suivaient une simple attente 5/15/45 min.
    Set-Content -Path $Herz -Value (Get-Date -Format o) -Encoding ascii
    if (((Get-Date) - $poolUhr).TotalSeconds -ge 60) {
      $poolUhr = Get-Date
      $script:ImTick = $false
      try { PoolPflegen } catch { Log "POOL: entretien impossible pendant l'attente ($motif) - $($_.Exception.Message)" }
    }
    Start-Sleep -Seconds 15
  }
  return $false
}

function PoolLebende {
  $v = @()
  foreach ($f in Get-ChildItem $PoolDir -Filter *.json -ErrorAction SilentlyContinue) {
    try { $w = Get-Content $f.FullName -Raw | ConvertFrom-Json } catch { Remove-Item $f.FullName -Force -EA 0; continue }
    $p = Get-Process -Id $w.pid -ErrorAction SilentlyContinue
    # La MEME borne que le correcteur : 75 min, et pas une de plus. Le
    # champ `seit` etait ecrit et jamais lu — un mesureur coince aurait
    # tourne sans fin, en gardant sa place au pool pour rien.
    if ($p -and $w.seit) {
      $alter = ((Get-Date) - [datetime]$w.seit).TotalMinutes
      if ($alter -gt 75) {
        & taskkill /PID $w.pid /T /F 2>$null | Out-Null
        Log ("POOL: mesureur {0} abattu - TIMEOUT 75 min (age {1} min). Sa place se repourvoit." -f $w.revier, [int]$alter)
        Remove-Item $f.FullName -Force -EA 0
        continue
      }
    }
    if ($p) { $v += $w; continue }
    # Mort : on classe sa sortie et on l'ecrit, jamais un silence.
    # 03.09 : le chemin du journal est VERIFIE avant Test-Path. Une fiche de
    # pool tronquee (ecriture interrompue par un STOP ou un arret de la
    # machine) donne $w.log = $null, et Test-Path refuse un chemin nul en
    # PS 5.1 : l'erreur partait au journal a chaque tour d'entretien.
    $tail = ""
    if ($w.log -and (Test-Path $w.log)) { $tail = ((Get-Content $w.log -Tail 40 -EA 0) -join "`n") }
    # 02.09 : le VRAI code de sortie, pas « 0 » en dur. 8 332 refus « weekly
    # limit » ont ete classes OK et relances dans la minute. Le worker
    # l'ecrit dans <log>.exit a sa mort (voir $psi plus bas).
    $code = "0"
    $ef = "$($w.log).exit"
    if (Test-Path $ef) { try { $c = (Get-Content $ef -Raw -EA 0).Trim(); if ($c -match '^-?\d+$') { $code = $c } } catch { } }
    $kl = MoteurCli "klassifiziere" @($code) $tail
    $klm = $null; $nom = "FEHLER"; try { $klm = ($kl.out | ConvertFrom-Json); $nom = $klm.klasse } catch { }
    Log ("MESUREUR {0} fini : classe {1}. Journal : {2}" -f $w.revier, $nom, $w.log)
    # 02.09 : une LIMITE ou un RESEAU mort couchent le pool jusqu'a l'heure
    # lue (ou 5 min) — plus une relance par minute contre un mur.
    if ($nom -eq "LIMIT") {
      $ms = 3600000
      if ($klm.wiederUm) { $wm = MoteurCli "warte-ms" @([string]$klm.wiederUm.stunde, [string]$klm.wiederUm.minute) $null; if ($wm.out -match "^\d+$") { $ms = [int64]$wm.out } }
      $script:PoolPauseBis = (Get-Date).AddMilliseconds($ms)
      Log ("POOL: LIMITE d'usage lue chez le mesureur {0} - le pool dort {1} min, aucun lancement d'ici la." -f $w.revier, [math]::Round($ms / 60000))
    } elseif ($nom -eq "NETZ") {
      $script:PoolPauseBis = (Get-Date).AddMinutes(5)
      Log ("POOL: API injoignable chez le mesureur {0} - le pool dort 5 min." -f $w.revier)
    }
    Remove-Item $f.FullName -Force -EA 0
  }
  return @($v)
}

function PoolPflegen {
  if (Test-Path $Stop) { return }
  # 03.09 — SANS CLI, ON NE LANCE RIEN. L'entretien du pool tourne AUSSI
  # pendant les attentes (DormirEtNourrir), y compris celle de « CLI
  # introuvable » : $cli valait alors $null, la ligne du mesureur devenait
  # `| & '' ...`, le processus mourait aussitot, sa place se repourvoyait a
  # la minute suivante — et chaque tour refaisait un couloir de profil
  # Chrome neuf pour rien. Le CLI se re-resout ici (lecon 7), et son absence
  # s'ecrit une fois par quart d'heure au lieu de se repeter en boucle.
  $cli = ClaudeCli
  if (-not $cli) {
    if (-not $script:CliLogUhr -or ((Get-Date) - $script:CliLogUhr).TotalMinutes -ge 15) {
      $script:CliLogUhr = Get-Date
      Log "POOL: aucun CLI Claude - aucun mesureur lance (le drapeau du Bureau porte le motif)."
    }
    return
  }
  # LA FENETRE DE MESURE VAUT AUSSI POUR LE POOL (28.08 22h, voie (a)).
  # La Porte prend l'ecluse MESS pendant toute sa course — mais seule la
  # RONDE la respectait ; les mesureurs, eux, ecrivaient par-dessus.
  # Mesure : la Porte a rendu vitest ROUGE sur un test qu'un autre worker
  # ETAIT EN TRAIN D'ECRIRE, et la meme suite passait verte deux minutes
  # plus tard sans qu'une ligne ait ete corrigee. Un worker peut donc
  # voir rouge a cause du travail d'un autre et perdre un deploiement
  # legitime. On ne LANCE donc plus de mesureur pendant qu'une Porte
  # mesure. Limite honnete, ecrite ici et pas cachee : les mesureurs
  # DEJA en route continuent d'ecrire — ceci reduit la fenetre de
  # collision, il ne la ferme pas. La fermer demanderait un arbre par
  # worker (voie (b)), qui se decidera sur la mesure de ce qui reste.
  $m = MoteurCli "schleuse-pruefe" @("MESS") $null
  # 03.09 : LE DOUTE SE RANGE DU COTE DE L'ARBRE. Ce catch etait muet ET
  # optimiste : une lecture d'ecluse ratee (node tombe, JSON tronque)
  # laissait $libre a $true, donc des mesureurs lances EN PLEINE course de
  # la Porte — precisement la collision que ce garde existe pour eviter.
  # Une lecture ratee vaut desormais « prise » (l'entretien revient dans une
  # minute, rien n'est perdu) et le motif s'ecrit, jamais un silence.
  $libre = $false
  try { $libre = ($m.out | ConvertFrom-Json).frei } catch { Log "POOL: fenetre MESS illisible ($($m.out)) - traitee comme PRISE, aucun mesureur lance." }
  if (-not $libre) { Log "POOL: une Porte mesure (fenetre MESS prise) - aucun mesureur lance, l'arbre reste immobile."; return }
  # 02.09 : une LIMITE ou un RESEAU mort lus chez un mesureur (PoolLebende)
  # couchent le pool jusqu'a l'heure dite — aucun lancement d'ici la.
  if ($script:PoolPauseBis -and (Get-Date) -lt $script:PoolPauseBis) { return }
  # 03.09.2026 — LE QUOTA DE SORTIE. Supabase a coupe le projet (402,
  # exceed_egress_quota) : 143 mesureurs dans la seule nuit du 02 au 03, chacun
  # chargeant l'app en production plusieurs fois. Le compte du jour se lit sur
  # les journaux mesureur-*-<AAAAMMJJ>-*.log de la maison, donc il survit a un
  # redemarrage de la serie.
  #
  # 03.09 (soir) — LE FREIN NE VIT PLUS QUE D'UN COTE DU PONT. Il vivait
  # DEUX fois : ici, avec le nombre 48 ECRIT EN DUR sous un commentaire qui
  # renvoyait pourtant a MESSUNGEN_JE_TAG_MAX, et dans pool-plan (moteur-cli),
  # qui freine sur la vraie constante avec le compte qu'on lui passe. Deux
  # plafonds pour un seul fait : le jour ou le propriétaire change la constante, ce
  # 48-ci ne l'apprend pas et c'est LUI qui decide, puisqu'il decide en
  # premier. Le PowerShell garde ce qu'il sait faire — MESURER le monde — et
  # la decision reste ou vit la logique : on passe le compte, on LIT
  # `gebremstTag` / `tagesQuota` dans la reponse, et le journal se dit une
  # fois par quart d'heure (un frein n'est pas une panne).
  $heute = Get-Date -Format "yyyyMMdd"
  $lancesHeute = @(Get-ChildItem -Path $Maison -Filter "mesureur-*-$heute-*.log" -ErrorAction SilentlyContinue).Count
  # 02.09 : la machine est LUE avant de lancer (decision de le propriétaire, revisee
  # sur mesure : 7,2 Go, 5 % libres, 87 % des ticks sans ecran). Les
  # navigateurs d'abord, la memoire ensuite (K-0183) — la regle vit dans
  # logik.mjs (zusatzNachSpeicher), ici on ne fait que mesurer.
  $freiMB = ""; $browser = ""
  try { $freiMB = [string][int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1024) } catch { }
  try { $browser = [string]@(Get-Process -Name chrome -ErrorAction SilentlyContinue).Count } catch { }
  $vivants = PoolLebende
  # La serie EST le correcteur : elle s'annonce au plan comme tel quand
  # elle tient un tick, sinon le plan lui rendrait un second correcteur.
  $liste = @()
  foreach ($v in $vivants) { $liste += @{ typ = "revier"; revier = $v.revier; pid = $v.pid } }
  if ($script:ImTick) { $liste += @{ typ = "urteil"; pid = $PID } }
  $plan = MoteurCli "pool-plan" @($freiMB, $browser, $lancesHeute) ((ConvertTo-Json $liste -Compress -Depth 4))
  # 03.09 : un plan illisible se DIT. Ce retour muet pouvait durer des heures
  # (pool vide, aucune mesure, aucune ligne au journal pour l'expliquer).
  $p = $null; try { $p = $plan.out | ConvertFrom-Json } catch { Log "POOL: plan illisible ($($plan.out)) - aucun lancement ce tour."; return }
  # 03.09 (soir) : LE BUDGET DU JOUR, DIT PAR CELUI QUI LE TIENT. Le plan a
  # deja retire les mesureurs de `starten` ; on sort quand meme ici pour que
  # le motif s'ECRIVE (un tour muet ne se distingue pas d'un tour vide) et
  # pour ne pas payer greffier/profil-couloir pour rien.
  if ($p.gebremstTag) {
    if (-not $script:BudgetLogUhr -or ((Get-Date) - $script:BudgetLogUhr).TotalMinutes -ge 15) {
      $script:BudgetLogUhr = Get-Date
      Log ("POOL: {0} ({1}/{2} le {3})." -f $p.grund, $p.heuteSchon, $p.tagesQuota, $heute)
    }
    return
  }
  if ($p.speicher -and $p.speicher.gebremst) {
    # Dit une fois par quart d'heure, jamais a chaque minute : un frein n'est pas une panne.
    if (-not $script:SpeicherLogUhr -or ((Get-Date) - $script:SpeicherLogUhr).TotalMinutes -ge 15) {
      $script:SpeicherLogUhr = Get-Date
      Log ("POOL: frein memoire - {0}." -f $p.speicher.grund)
    }
  }
  foreach ($s in @($p.starten)) {
    if ($s.typ -ne "revier") { continue }   # le jugement est la boucle, pas le pool
    if (Test-Path $Stop) { return }
    # LES DEUX ORTHOGRAPHES, ENCORE (28.08, mesure au premier lancement) :
    # les familles et le plan disent « R1 », mais les dossiers instruits
    # s'ecrivent sur DEUX CHIFFRES — R01, R07, R08. Sans cette conversion,
    # les neuf premiers Reviere etaient sautes « faute de dossier » et
    # seuls R11+ tournaient, par pure coincidence d'ecriture. Le motif
    # etait juste, la cause etait moi.
    $n = [int]($s.revier -replace '^R', '')
    $r = "R{0:D2}" -f $n
    # 1. le dossier instruit du Revier
    & node "scripts/v10/greffier/greffier.mjs" "--dossier" $r 2>$null | Out-Null
    $doss = Join-Path $Repo ("docs\AUTOPILOT\V10\INSTRUIT\{0}.md" -f $r)
    if (-not (Test-Path $doss)) { Log "POOL: pas de dossier instruit pour $r - saute (motif ecrit, jamais un silence)."; continue }
    # 2. son couloir de profil, refait a neuf — SANS LA SESSION DU MAITRE.
    # 03.09 (soir) — K-1715 §2 : LE POOL NE DERIVE PLUS LE MAITRE. Chaque
    # couloir etait une COPIE du profil Chrome de le propriétaire, session vivante
    # comprise ; Supabase fait TOURNER le refresh token (rotation avec
    # detection de reutilisation), donc la premiere copie qui relevait le
    # jeton deconnectait le maitre ET toutes les autres copies. C'est la
    # cause des « session perdue » a repetition et de la fenetre
    # d'anmeldung rejouee deux fois par jour. --ohne-sitzung laisse les
    # porteurs de session chez le maitre : le mesureur arrive devant le
    # formulaire, et SCHIRM s'y connecte lui-meme par le coffre (session
    # PROPRE, sa propre famille de jetons — schirm.mjs, K-1715 §2).
    $couloir = (& node "scripts/v10/oeil/profil-couloir.mjs" $r "--ohne-sitzung" 2>$null | Select-Object -Last 1)
    if (-not $couloir) { Log "POOL: couloir de profil impossible pour $r - saute."; continue }
    # K-0997 : UN PROFIL CHROME SE DONNE TOUJOURS EN CHEMIN ABSOLU. Un chemin
    # relatif parti d'ici a fabrique un dossier `R08/` et un
    # `UserswilfrJosanV10profil/` a la racine du depot. profil-couloir.mjs
    # rend bien un absolu (join(homedir(),"JosanV10","couloirs",...)), mais la
    # serie ne le CROIT pas : elle le verifie avant de le poser dans
    # JOSAN_V10_PROFIL, la ou l'erreur ne se verrait qu'a la trace laissee.
    if (-not [System.IO.Path]::IsPathRooted($couloir)) { Log ("POOL: couloir NON ABSOLU pour {0} ({1}) - saute (K-0997)." -f $r, $couloir); continue }
    # 3. le calibrage decide du modele et de la charge (Wortlaut 178)
    $wahl = MoteurCli "worker-wahl" @("revier", $doss, "0") $null
    $modell = "claude-sonnet-5"; $budget = 10000
    try { $w2 = $wahl.out | ConvertFrom-Json; $modell = $w2.modell; $budget = $w2.budget } catch { }
    $contrat = Get-Content (Join-Path $Repo "docs\AUTOPILOT\V10\PROMPT-MOTEUR.md") -Raw
    $prompt = $contrat + "`n`n==== TON DOSSIER ====`n`n" + (Get-Content $doss -Raw)
    $pTmp = Join-Path $PoolDir ("prompt-{0}.tmp" -f $r)
    Set-Content -Path $pTmp -Value $prompt -Encoding utf8
    $ausLog = Join-Path $Maison ("mesureur-{0}-{1}.log" -f $r, (Get-Date -Format "yyyyMMdd-HHmmss"))
    $psi = "`$env:JOSAN_V10_TICK='1'; `$env:MAX_THINKING_TOKENS='$budget'; `$env:JOSAN_V10_PROFIL='$couloir'; Get-Content '$pTmp' -Raw | & '$cli' -p --model $modell --dangerously-skip-permissions *>> '$ausLog'; [IO.File]::WriteAllText('$ausLog.exit', [string]`$LASTEXITCODE)"
    $proc = Start-Process -FilePath "powershell" -ArgumentList "-NoProfile", "-Command", $psi `
      -WorkingDirectory $Repo -WindowStyle Hidden -PassThru
    @{ revier = $r; pid = $proc.Id; log = $ausLog; seit = (Get-Date -Format o) } |
      ConvertTo-Json -Compress | Set-Content (Join-Path $PoolDir ("$r.json")) -Encoding utf8
    Log ("POOL: mesureur {0} lance ({1}, budget {2}, couloir {3})." -f $r, $modell, $budget, (Split-Path $couloir -Leaf))
  }
}

while ($true) {
  Wachhalten
  # LE BATTEMENT DIT SI LA MACHINE A DORMI (29.08). Ne un faux constat :
  # un tick avait tourne 3 h 26 au lieu de 75 min et le journal etait
  # MUET entre les deux — j'en ai conclu que la boucle etait figee, et
  # j'ai accuse un pipe qui va tres bien. La machine etait simplement en
  # VEILLE : rien ne tournait, donc rien n'ecrivait, et le timeout a
  # mordu des le reveil, correctement. Un moteur qui vit sur un poste de
  # travail connait des interruptions qui ne sont PAS des pannes — le
  # journal doit savoir les nommer, sinon quelqu'un partira reparer ce
  # qui marche.
  if (Test-Path $Herz) {
    try {
      $ecart = ((Get-Date) - [datetime](Get-Content $Herz -Raw).Trim()).TotalMinutes
      # Le pas de la boucle est de quelques secondes ; au-dela de trois
      # minutes sans battement, ce n'est plus de la lenteur.
      if ($ecart -gt 3) { Log ("REVEIL : {0} min sans battement - la machine a dormi, ce n est pas une panne." -f [int]$ecart) }
    } catch { }
  }
  Set-Content -Path $Herz -Value (Get-Date -Format o) -Encoding ascii

  # lecon 2 : STOP couche tout, proprement.
  if (Test-Path $Stop) { PoolAbraeumen "STOP"; Log "STOP present - la serie se couche. (La ronde se couche seule.)"; break }

  RondeSichern

  # La famine de l'ecluse (27.08 soir) : la serie ingere elle-meme les
  # boites des couloirs avant de choisir son travail — sans cela, une
  # serie qui enchaine les ticks affame l'ingestion de la ronde et un
  # constat de sonde n'atteint jamais le registre.
  $ein = MoteurCli "einlesen" @() $null
  try { $einR = $ein.out | ConvertFrom-Json; if ($einR.versetzt -gt 0) { Log "INGESTION: $($einR.versetzt) fait(s) verses au registre, $($einR.doppelt) doublon(s) absorbes." } } catch { }

  # AUCUNE MESURE NE S'IGNORE (29.08, ordre de le propriétaire). Les mises de
  # cote murissent et reviennent SEULES dans la file : sans ce geste,
  # elles y restaient pour toujours (cinq en attente, dont une depuis
  # 4 h 30, avec une condition de reprise que personne ne relisait).
  $wa = MoteurCli "wiederaufnahmen" @() $null
  try { $waR = $wa.out | ConvertFrom-Json; if ($waR.repris -gt 0) { Log "REPRISE: $($waR.repris) mesure(s) mise(s) de cote remise(s) dans la file - aucune mesure ne s'ignore." } } catch { }

  # lecon 6 : sans CLI, drapeau et attente - jamais une mort muette.
  $cli = ClaudeCli
  if (-not $cli) {
    Set-Content $Drapeau "Le CLI Claude est introuvable. Ouvre l'app Claude ou reinstalle, le moteur reprend seul." -Encoding utf8
    Log "JETON/CLI introuvable - drapeau pose, nouvel essai dans 5 min."
    if (DormirEtNourrir 300000 "CLI introuvable") { continue }
    continue
  }

  # Wortlaut 187 : la flotte de mesureurs se remplit AVANT le tick du
  # correcteur — sinon les cinq places attendraient la fin d'un tick de
  # 40 min pour se pourvoir, et le parallelisme ne servirait a rien.
  $script:ImTick = $false
  PoolPflegen

  # Le prochain travail, choisi et instruit par le Greffier.
  $wahl = (& node "scripts/v10/greffier/greffier.mjs" "--naechste" 2>$null | Select-Object -Last 1)
  $arbeit = $null
  try { $arbeit = $wahl | ConvertFrom-Json } catch { }
  if (-not $arbeit -or $arbeit.typ -eq "nichts") {
    # LA FIN SE DIT (29.08). Le Greffier distingue desormais deux « rien »
    # tres differents : la file momentanement vide, et la CAMPAGNE FINIE.
    # Le second se signale au Bureau, une seule fois -- le drapeau n'est
    # pas repose a chaque tour, sinon il devient du bruit et on cesse de
    # le lire. Le moteur ne s'arrete PAS : le reset final est la decision
    # de le propriétaire, pas la sienne.
    if ($arbeit -and $arbeit.beendet) {
      if (-not $script:FinAnnoncee) {
        Set-Content $Drapeau "CAMPAGNE TERMINEE.`r`n`r`nMotif : $($arbeit.grund)`r`n`r`nPlus aucun Revier ne reste a mesurer et l'epreuve finale des migrations est passee au second tour (SEC).`r`n`r`nLe moteur NE S'ARRETE PAS et ne remet rien a zero : le reset final est ta decision. Il continue a veiller -- si un fait nouveau entre au registre, il le reprendra.`r`n`r`nJournal : $Journal" -Encoding utf8
        Log "CAMPAGNE TERMINEE - $($arbeit.grund). Drapeau pose sur le Bureau. Le moteur veille, il ne reset rien."
        $script:FinAnnoncee = $true
      }
      if (DormirEtNourrir 300000 "campagne terminee, veille") { continue }
      continue
    }
    $script:FinAnnoncee = $false
    Log "Rien a juger - la ronde continue seule. Sommeil 5 min."
    if (DormirEtNourrir 300000 "rien a juger") { continue }
    continue
  }

  # Couloir D : le tick entier du worker passe l'ecluse.
  $d = MoteurCli "schleuse-nimm" @("D", "serie", "$PID") $null
  if ($d.code -ne 0) {
    Log "Ecluse D occupee ($($d.out)) - attente 60 s."
    if (DormirEtNourrir 60000 "ecluse D occupee") { continue }
    continue
  }

  try {
    # Le calibrage (Wortlaut 178) : le modele suit la nature du travail,
    # la charge suit la difficulte du cas. La verite vit dans logik.mjs.
    $wahl = MoteurCli "worker-wahl" @([string]$arbeit.typ, [string]$arbeit.dossier, [string]$fehlerFolge) $null
    $modell = "claude-opus-5"; $budget = 32000; $charge = "hoch"
    try { $w = $wahl.out | ConvertFrom-Json; if ($w.modell) { $modell = $w.modell; $budget = $w.budget; $charge = $w.charge } } catch { }
    Log "TICK: $($arbeit.typ) $($arbeit.id) - dossier $($arbeit.dossier) - worker $modell charge $charge (budget $budget)."
    $script:TickStart = Get-Date
    $contrat = Get-Content (Join-Path $Repo "docs\AUTOPILOT\V10\PROMPT-MOTEUR.md") -Raw
    $dossierText = Get-Content (Join-Path $Repo ($arbeit.dossier -replace "/", "\")) -Raw
    $prompt = $contrat + "`n`n==== TON DOSSIER ====`n`n" + $dossierText
    $ausLog = Join-Path $Maison ("worker-{0}.log" -f (Get-Date -Format "yyyyMMdd-HHmmss"))

    # lecon 3 : processus separe, timeout dur, sortie journalisee.
    $pTmp = Join-Path $Maison "prompt.tmp"
    Set-Content -Path $pTmp -Value $prompt -Encoding utf8
    $psi = "`$env:JOSAN_V10_TICK='1'; `$env:MAX_THINKING_TOKENS='$budget'; Get-Content '$pTmp' -Raw | & '$cli' -p --model $modell --dangerously-skip-permissions *>> '$ausLog'"
    $proc = Start-Process -FilePath "powershell" -ArgumentList "-NoProfile", "-Command", $psi `
      -WorkingDirectory $Repo -WindowStyle Hidden -PassThru
    # TROU 2 : on n attend PAS 75 min en aveugle. On surveille le STOP
    # toutes les 5 s - pose pendant un tick, il abat le worker en cours
    # (le STOP couche TOUT, y compris ce qui tourne, pas seulement la
    # prochaine iteration). Le timeout dur de 75 min reste la borne.
    #
    # CE QUE 75 MIN VALENT AU MATIN DU 03.09, CAMPAGNE FINIE. La suite n'est
    # plus celle d'aout : 790 fichiers, ~10 975 tests verts (772 / 10 789 plus
    # tot ce matin), et sa duree DEPEND DE LA
    # MACHINE — 2 a 3 minutes quand elle est libre, 6 a 10 sous charge (les
    # tests des agents, src/**/__tests__/agenten-<territoire>-*.test.js, ou un
    # defaut se prouve par it.fails). Un worker qui mesure avant ET apres
    # depense donc 4 a 20 min de ses 75 en pur vitest, et c'est le HAUT de la
    # fourchette qu'il faut tarer : sous charge — cinq mesureurs du pool plus
    # une Porte — deux courses coutent 20 min, le quart du tick. La borne reste
    # tenable, elle n'est plus large, et le compte par dossier
    # (TICK-TIMEOUTS.json, plus bas) est ce qui empeche un gros dossier de la
    # rejouer sans fin. Toute borne PLUS COURTE posee ici serait taree sur la
    # machine libre (2 min) et abattrait, sous charge, des ticks qui travaillent.
    $limite = (Get-Date).AddMinutes(75)
    $stopVu = $false
    $poolUhr = Get-Date
    while (-not $proc.HasExited) {
      if (Test-Path $Stop) { $stopVu = $true; break }
      if ((Get-Date) -gt $limite) { break }
      Set-Content -Path $Herz -Value (Get-Date -Format o) -Encoding ascii
      # Wortlaut 187 : le pool VIT PENDANT le tick du correcteur — un
      # mesureur qui finit est moissonne et sa place repourvue dans la
      # minute, au lieu d'attendre les 40 min du correcteur. C'est ici
      # que le parallelisme gagne vraiment son temps.
      if (((Get-Date) - $poolUhr).TotalSeconds -ge 60) {
        $poolUhr = Get-Date
        $script:ImTick = $true
        try { PoolPflegen } catch { Log "POOL: entretien impossible pendant le tick - $($_.Exception.Message)" }
      }
      Start-Sleep -Seconds 5
    }
    if (-not $proc.HasExited) {
      $motif = if ($stopVu) { "STOP pose pendant le tick" } else { "TIMEOUT 75 min" }
      Log "$motif - worker abattu."
      & taskkill /PID $proc.Id /T /F 2>$null | Out-Null
      # 03.09 : ON ATTEND LA MORT AVANT DE LIRE LE CODE. taskkill rend la
      # main avant que le processus soit reellement tombe ; `$proc.ExitCode`
      # lu dans la seconde qui suit leve « Process must exit before requested
      # information can be determined », l'erreur est avalee par
      # ErrorActionPreference=Continue et la valeur rendue est VIDE. Chez
      # klassifiziere, la chaine vide devient 0 (+("") === 0) : un TIMEOUT de
      # 75 min se classait « OK ». Consequence : $fehlerFolge remis a zero et
      # le compte par dossier jamais incremente — le dossier trop gros
      # revenait sans fin, exactement ce que la 186 etendue devait empecher.
      try { [void]$proc.WaitForExit(15000) } catch { Log "Le worker abattu n a pas rendu son code en 15 s - classe comme timeout (124)." }
      # UN DOSSIER QUI TUE SE SOUVIENT (29.08). K-0074 a tue DEUX ticks a
      # pleine charge — 150 min d'opus — alors que la regle du decoupage
      # (188) etait dans le contrat des deux workers. Un worker absorbe a
      # la 70e minute ne se rappelle pas une ligne lue a la premiere. On
      # compte donc les morts PAR DOSSIER, et le Greffier ecrit
      # l'avertissement EN TETE du dossier suivant : la ou il regarde.
      if (-not $stopVu -and $arbeit.id) {
        $tf = Join-Path $Repo "docs\AUTOPILOT\V10\TICK-TIMEOUTS.json"
        $compte = @{}
        if (Test-Path $tf) { try { (Get-Content $tf -Raw | ConvertFrom-Json).PSObject.Properties | ForEach-Object { $compte[$_.Name] = $_.Value } } catch { } }
        $cle = [string]$arbeit.id
        $compte[$cle] = [int]$compte[$cle] + 1
        # SANS BOM : Set-Content -Encoding utf8 en PS 5.1 pose un BOM que
        # JSON.parse de node REFUSE — le Greffier tombait dans son catch
        # et lisait zero mort, donc l'avertissement ne paraissait jamais
        # (mesure du 29.08 : le fichier reel commencait par ef bb bf).
        try {
          [System.IO.File]::WriteAllText($tf, ($compte | ConvertTo-Json -Compress), (New-Object System.Text.UTF8Encoding $false))
          Log "TIMEOUT compte pour $cle : $($compte[$cle]) mort(s) - le prochain dossier le dira en tete."
        } catch { }
      }
    }
    if ($stopVu) { PoolAbraeumen "STOP pendant le tick"; MoteurCli "schleuse-gib" @("D", "serie") $null | Out-Null; Log "STOP - la serie se couche."; $mutex.ReleaseMutex(); exit 0 }

    # 03.09 : la variable $ausgabe vivait ici, ecrite et jamais lue, et son
    # `-Raw | Select-Object -Last 1` rendait de toute facon le fichier ENTIER
    # (une seule chaine, donc « la derniere »). Seul $tail sert. Effacee
    # plutot que corrigee : un mort qui fait croire a une lecture est pire
    # qu'une ligne absente.
    #
    # LES 60 DERNIERES LIGNES, ET CE QU'ELLES CONTIENNENT DEPUIS CETTE NUIT.
    # Le contrat impose au worker EXACTEMENT une ligne MOTEUR_STATUS a la fin
    # (PROMPT-MOTEUR.md), et deuteStatusZeile garde la DERNIERE : la fenetre
    # de 60 lignes la tient. Mais le tail porte aussi, maintenant, des bilans
    # vitest de la nuit des agents (790 fichiers, ~10 975 verts, 2 a 10 min selon
    # la charge) ou un defaut se PROUVE par it.fails : la suite compte SEPT
    # « expected fail » qui ne sont PAS des rouges, et vitest les imprime dans
    # ce meme tail sous les mots « expected to fail » — le mot y est, le rouge
    # n'y est pas. 03.09, campagne finie : leur nombre a fondu (469 le 02.09,
    # 98 dans la nuit, 11 plus tot ce matin, 7 maintenant) mais AUCUNE borne ne
    # s'appuie dessus, precisement pour que
    # ce chiffre puisse remonter demain sans rien casser ici. La classification
    # (logik.mjs) ne lit que LIMIT / MOTEUR_STATUS / jeton / reseau — elle ne
    # cherche aucun motif « fail », et elle ne doit jamais en recevoir un : un
    # /fail/ naif classerait FEHLER des ticks parfaitement verts, dossier mis de
    # cote a la deuxieme fois par la 186 etendue. Meme garde plus bas pour le
    # motif de session : le tail parle desormais de l'ecran de connexion.
    $tail = ""
    if (Test-Path $ausLog) { $tail = ((Get-Content $ausLog -Tail 60 -ErrorAction SilentlyContinue) -join "`n") }
    # 124 : le code des morts par timeout, jamais un 0 par defaut (voir plus haut).
    $exitCode = 124
    try { if ($proc.HasExited) { $exitCode = $proc.ExitCode } } catch { }
    if ($null -eq $exitCode -or "$exitCode" -eq "") { $exitCode = 124 }
    $kl = MoteurCli "klassifiziere" @([string]$exitCode) $tail
    $klasse = $null
    try { $klasse = ($kl.out | ConvertFrom-Json) } catch { Log "Classification illisible ($($kl.out)) - le tick compte pour un FEHLER." }
    $nom = if ($klasse) { $klasse.klasse } else { "FEHLER" }
    Log "TICK fini: classe $nom (exit $exitCode). Journal du worker: $ausLog"

    # L'ECLUSE SE REND ICI, avant les attentes (mesure du 28.08 : les
    # Start-Sleep du switch — 5/15/45 min, une limite d'usage — vivent
    # DANS le try, et le finally ne rendait D qu'apres. La serie tenait
    # donc la voie du changement pendant qu'elle DORMAIT : l'ingestion
    # attendait un verrou que personne n'utilisait, et un constat de la
    # ronde — la garde des migrations, ce matin — restait dans sa boite.
    # Le finally reste comme filet : gib est idempotent.
    MoteurCli "schleuse-gib" @("D", "serie") $null | Out-Null

    # lecon 10 : chaque classe a sa suite, jamais une retentative aveugle.
    switch ($nom) {
      "OK"    { $fehlerFolge = 0 }
      "LIMIT" {
        # lecon 5 : la limite est LUE, l'attente est exacte, la ronde continue.
        $ms = 3600000
        if ($klasse.wiederUm) {
          $w = MoteurCli "warte-ms" @([string]$klasse.wiederUm.stunde, [string]$klasse.wiederUm.minute) $null
          if ($w.out -match "^\d+$") { $ms = [int64]$w.out }
        }
        Log ("LIMITE d'usage - la serie attend {0} min, la ronde continue." -f [math]::Round($ms / 60000))
        # L'attente peut durer des HEURES : elle dort par petits pas,
        # nourrit le pool, et un STOP la reveille (vu au tour suivant).
        DormirEtNourrir $ms "limite d'usage" | Out-Null
      }
      "BLOCKED" {
        # n363 : le worker s'est declare BLOQUE. Ce n'est pas un echec du
        # moteur, c'est un fait qui demande LE PROPRIÉTAIRE : le drapeau porte le
        # MOTIF, jamais un message general. L'attente croit comme apres un
        # echec (5/15/45) et la ronde continue seule - le 24 h/24 ne
        # s'arrete pas pour un blocage, il se signale.
        $motif = "sans motif"
        if ($klasse.grund) { $motif = $klasse.grund }
        # Wortlaut 182 (Q18) : AVANT de se contenter d'attendre, la serie
        # ARRANGE L'ERREUR quand elle le peut. Un blocage de session se
        # repare par le coffre (Wortlaut 181) ; ce qui ne se repare pas
        # seul garde le comportement d'avant, inchange.
        # 03.09 — LES MOTS DE L'ECRAN DE CONNEXION NE SONT PLUS DES MOTS DE
        # SESSION. Ce motif attrapait « authentifi », « connexion » et
        # « anmeld » TOUT NUS. C'est exactement la faute que logik.mjs a
        # corrigee cette nuit sur JETON_MARKEN, et elle vivait encore ici :
        # depuis que l'ecran d'Anmeldung est une rubrique MESUREE (banc
        # agenten-r23-anmeldeschirm-sechs-sprachen : 22 clefs d'ecran, les 16
        # muettes en en/tr/pl/ro payees, et depuis Q24 — tranchee et posee ce
        # matin — les TROIS phrases d'erreur entrees dans tt(), donc un plafond
        # de dette a 3 et non plus a 16, appele a retomber a zero ; la garde
        # n337 et ses 17 valeurs turques), un worker bloque
        # sur tout autre chose mais qui NOMME cet ecran dans son motif faisait
        # ouvrir Chrome au coffre pour rien — et le coffre prend l'ecluse
        # CHROME, donc il fait attendre la ronde et les cinq mesureurs.
        # Les trois mots ne comptent plus que RATTACHES au moteur, a son
        # profil ou a son CLI. « session » et « profil V10 » restent nus : ce
        # sont les mots que le contrat met dans la bouche du worker
        # (PROMPT-MOTEUR.md, « reparable par toi (session, semis, sol sale) »)
        # et ceux du motif reel deja epingle par le banc n379.
        $motifDeSession = 'session|sitzung|profil V10|' +
          '(?:authentifi\w*|connexion|anmeld\w*)[^\r\n]{0,60}(?:profil|moteur|V10|CLI|Chrome|coffre)|' +
          '(?:profil|moteur|V10|CLI|Chrome|coffre)[^\r\n]{0,60}(?:authentifi\w*|connexion|anmeld\w*)'
        if ($motif -match $motifDeSession) {
          Log "BLOQUE (motif de session) : tentative du coffre avant d'attendre."
          $sit = SitzungSichern
          if ($sit.reparee) {
            Log "SITZUNG reparee par le coffre - retentative immediate, pas d'attente."
            continue
          }
        }
        # Wortlaut 186 (28.08) : LE MOTEUR NE BLOQUE PLUS. Le dossier qui
        # n'a pas abouti sort de la file AVEC SON MOTIF, et la serie prend
        # le suivant dans la seconde - plus d'attente 5/15/45 sur un
        # dossier qui reviendrait de toute facon en tete au tick suivant.
        # Le drapeau reste pose : le propriétaire voit, mais les tests continuent.
        Set-Content $Drapeau "Le moteur a MIS UN DOSSIER DE COTE et a continue.`r`n`r`nMotif : $motif`r`n`r`nRien n'est perdu : le fait reste au registre, visible, et revient dans la file des que sa cause disparait ou que tu reponds.`r`n`r`nJournal du worker : $ausLog" -Encoding utf8
        if ($arbeit.id) {
          # 03.09 : la reponse de « beiseite » etait rangee dans $bs et jamais
          # lue. Une mise de cote qui ECHOUE (registre pris, id inconnu) se
          # racontait donc comme un succes, et le dossier revenait en tete au
          # tick suivant sans que rien ne l'explique au journal.
          $bs = MoteurCli "beiseite" @([string]$arbeit.id, $motif) $null
          if ($bs.code -ne 0) { Log ("BLOQUE : la mise de cote de {0} a ECHOUE ({1}) - le dossier reviendra en file." -f $arbeit.id, $bs.out) }
          Log ("BLOQUE : {0} - dossier {1} MIS DE COTE, la serie continue (Wortlaut 186)." -f $motif, $arbeit.id)
        } else {
          Log ("BLOQUE : {0} - pas d'id a mettre de cote (Revier), la serie continue." -f $motif)
        }
        $fehlerFolge = 0   # ce n'est pas un echec du moteur : il a tranche et il avance.
      }
      "NETZ" {
        # 02.09 : l'API injoignable (ENOTFOUND, « Can't reach the API server »)
        # n'est ni un echec du dossier ni un jeton mort : 5 min, sans beiseite.
        Log "RESEAU - l'API est injoignable ($($klasse.grund)) - attente 5 min, rien n'est mis de cote."
        DormirEtNourrir 300000 "reseau" | Out-Null
      }
      "JETON" {
        Set-Content $Drapeau "Le jeton Claude est mort. Refais claude auth login, le moteur reprend seul." -Encoding utf8
        Log "JETON mort - drapeau pose (lecon 6). Essai dans 5 min."
        DormirEtNourrir 300000 "jeton mort" | Out-Null
      }
      default {
        # 02.09 : UN REFUS N'EST PAS UN ECHEC DU DOSSIER. 543 ticks « weekly
        # limit » de 5 s ont ete comptes comme deux echecs consecutifs et ont
        # mis 292 dossiers de cote avec le motif faux « trop gros pour 75 min ».
        # Un worker qui n'a rien ecrit (< 1 Ko) et n'a pas tourne (< 2 min)
        # n'a pas ECHOUE sur le dossier : il n'a pas commence.
        # 03.09 : ces 120 s tiennent toujours, et voici POURQUOI on peut les
        # laisser. Le contrat fait mesurer le worker, et la suite ne descend
        # plus sous 2 a 3 minutes (790 fichiers) : un tick qui a REELLEMENT
        # travaille depasse donc ce seuil par construction, le refus n'a rien
        # a lui voler. Le seuil ne doit pas MONTER pour autant — a 5 min il
        # avalerait un vrai echec rapide (un dossier qui casse a la premiere
        # commande) et le dossier ne serait jamais mis de cote.
        $lauf = 9999; if ($script:TickStart) { $lauf = ((Get-Date) - $script:TickStart).TotalSeconds }
        $taille = 0; if (Test-Path $ausLog) { try { $taille = (Get-Item $ausLog).Length } catch { } }
        $refus = ($taille -lt 1024 -and $lauf -lt 120)
        $fehlerFolge += 1
        # Wortlaut 186, etendu aux TIMEOUTS (28.08 soir) : la mise de cote
        # ne couvrait que les BLOCKED que le worker DECLARE. Un dossier
        # trop gros pour 75 min ne declare rien — il meurt au timeout, et
        # la serie le resservait au meme worker : 75 min brulees + 45 min
        # d'attente, en boucle (mesure : ECHEC #3 sur le meme dossier
        # pendant que la file passait de 20 a 51). DEUX echecs sur le MEME
        # dossier = il est trop gros pour un tick : mis de cote avec ce
        # motif, et la serie prend le suivant dans la seconde.
        if ($refus) {
          Log ("REFUS d'infrastructure ({0} octets en {1} s) - ce n'est PAS un echec du dossier {2} : rien n'est mis de cote, on attend." -f $taille, [int]$lauf, $arbeit.id)
        } elseif ($arbeit.id -and $arbeit.id -eq $script:LetzterFehlerId) { $script:FehlerJeDossier += 1 } else { $script:LetzterFehlerId = $arbeit.id; $script:FehlerJeDossier = 1 }
        if (-not $refus -and $arbeit.id -and $script:FehlerJeDossier -ge 2) {
          $bs = MoteurCli "beiseite" @([string]$arbeit.id, "deux echecs consecutifs (timeout/erreur) sur ce meme dossier : trop gros pour un tick de 75 min, a decouper ou a reprendre autrement") $null
          if ($bs.code -ne 0) { Log ("La mise de cote de {0} a ECHOUE ({1}) - le dossier reviendra en file." -f $arbeit.id, $bs.out) }
          Log ("ECHEC #{0} sur {1} pour la 2e fois - MIS DE COTE (186 etendue), la serie continue." -f $fehlerFolge, $arbeit.id)
          $fehlerFolge = 0
          $script:LetzterFehlerId = $null
          continue
        }
        $w = MoteurCli "fehler-warte-ms" @([string]$fehlerFolge) $null
        $ms = if ($w.out -match "^\d+$") { [int64]$w.out } else { 300000 }
        Log ("ECHEC #{0} - attente {1} min (paliers 5/15/45)." -f $fehlerFolge, [math]::Round($ms / 60000))
        # C'est CETTE attente nue qui a laisse la file passer de 20 a 51 :
        # 45 min sans moisson ni relance pendant que 5 mesureurs finis
        # attendaient leur remplacement.
        DormirEtNourrir $ms "echec #$fehlerFolge" | Out-Null
      }
    }
  }
  finally {
    MoteurCli "schleuse-gib" @("D", "serie") $null | Out-Null
  }
}
PoolAbraeumen "la serie s'eteint"
if ($mutex) { try { $mutex.ReleaseMutex() } catch {} }
Log "SERIE: extinction propre."
