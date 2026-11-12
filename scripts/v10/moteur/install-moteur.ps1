# ============================================================
#  V10 - INSTALLER LE MOTEUR (le geste de le propriétaire, jamais du systeme).
#  Cree la tache planifiee "Josan Moteur v10" : toutes les 5 minutes,
#  IgnoreNew - si la serie vit, le tir est ignore ; morte, elle est
#  relevee (lecon 1 de la v6). La serie releve la ronde elle-meme.
#
#  AVANT le premier lancement, deux prealables, dits clairement :
#   1. le profil v10 du navigateur : node scripts/v10/oeil/fenetre-anmeldung.mjs
#      (le propriétaire entre ses identifiants lui-meme, une fois) ;
#   2. retirer le STOP s'il existe : %USERPROFILE%\JosanV10\STOP.
#  Depuis le 03.09.2026 ces deux prealables ne sont plus RECITES, ils
#  sont MESURES a la fin du script (voir plus bas) : l'installeur dit
#  l'etat du monde, il ne recite plus une consigne.
#
#  Usage (PowerShell, de preference en admin pour la tache) :
#    powershell -File scripts/v10/moteur/install-moteur.ps1
# ============================================================
# 03.09.2026 - K-0997 : le depot ne se devine plus, il se DEDUIT.
# Un chemin RELATIF de profil Chrome avait fabrique R08\ et
# UserswilfrJosanV10profil\ a la racine du depot ; la lecon vaut pour
# l'installeur : le defaut de -Repo etait une chaine en dur, et depuis
# une copie du depot posee ailleurs on installait une tache qui pointe
# sur l'AUTRE depot, en silence. Le script sait ou il est
# ( <depot>\scripts\v10\moteur ), il remonte de trois crans, et le
# chemin transmis a la tache reste toujours ABSOLU.
param([string]$Repo)
if ([string]::IsNullOrWhiteSpace($Repo)) {
  $Repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..")).Path
}
$Repo = $Repo.TrimEnd('\')

$Nom = "Josan Moteur v10"
$Script = Join-Path $Repo "scripts\v10\moteur\serie.ps1"
if (-not (Test-Path $Script)) { Write-Host "serie.ps1 introuvable sous '$Repo'."; exit 2 }

# 03.09.2026 - la maison vit sous USERPROFILE, JAMAIS sous AppData : la
# virtualisation MSIX fait deux mondes (mesure du 27.08 portee par
# serie.ps1). L'installeur regarde donc la MEME maison que la serie,
# sinon il annoncerait des prealables qui ne parlent pas du monde reel.
$Maison = Join-Path $env:USERPROFILE "JosanV10"
$Stop = Join-Path $Maison "STOP"
$Couloirs = Join-Path $Maison "couloirs"

$action = New-ScheduledTaskAction -Execute "powershell.exe" `
  -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$Script`" -Repo `"$Repo`""
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) `
  -RepetitionInterval (New-TimeSpan -Minutes 5) -RepetitionDuration (New-TimeSpan -Days 3650)
$settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew `
  -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable `
  -ExecutionTimeLimit (New-TimeSpan -Days 3650)

# 03.09.2026 - l'enregistrement pouvait echouer (droits manquants,
# service Planificateur arrete) et la ligne suivante annoncait quand
# meme « installee » : une promesse a la place d'un fait. On attrape,
# on nomme la cause, on sort non nul.
try {
  Register-ScheduledTask -TaskName $Nom -Action $action -Trigger $trigger `
    -Settings $settings -Force -ErrorAction Stop | Out-Null
} catch {
  Write-Host "ECHEC de l'enregistrement de '$Nom' : $($_.Exception.Message)"
  Write-Host "Relancer PowerShell en administrateur, puis rejouer ce script."
  exit 3
}
Write-Host "Tache '$Nom' installee : toutes les 5 minutes, IgnoreNew."
Write-Host "Depot vise : $Repo"

# 03.09.2026 - le prealable n2 se MESURE : un STOP oublie laissait la
# tache se lever et se recoucher toutes les 5 minutes pendant des
# heures, pendant que l'installeur avait dit « prealables : ... » sans
# jamais regarder le fichier.
if (Test-Path $Stop) {
  $motif = "(illisible)"
  try { $motif = (Get-Content $Stop -Raw -ErrorAction Stop).Trim() } catch { }
  Write-Host "ATTENTION : un STOP est pose - la serie se couchera aussitot."
  Write-Host "  $Stop"
  Write-Host "  motif : $motif"
  Write-Host "  le retirer quand le moteur doit repartir : Remove-Item `"$Stop`""
} else {
  Write-Host "STOP : absent (le moteur peut tourner)."
}

# 03.09.2026 - K-0997 : un profil Chrome se donne TOUJOURS en chemin
# ABSOLU sous ~\JosanV10\couloirs (c'est ce que fabrique
# scripts/v10/oeil/profil-couloir.mjs). On dit l'absolu, et on dit s'il
# est la : sans profil, fenetre-anmeldung n'a jamais ete jouee et
# chaque sonde d'ecran mourra sur l'ecran de connexion sans savoir
# pourquoi.
if (Test-Path $Couloirs) {
  $n = @(Get-ChildItem $Couloirs -Directory -Filter "profil-*" -ErrorAction SilentlyContinue).Count
  Write-Host "Profils du navigateur : $n sous $Couloirs"
  if ($n -eq 0) {
    Write-Host "  aucun profil : jouer d'abord node scripts/v10/oeil/fenetre-anmeldung.mjs"
  }
} else {
  Write-Host "Profils du navigateur : AUCUN ($Couloirs absent)."
  Write-Host "  prealable : node scripts/v10/oeil/fenetre-anmeldung.mjs (le propriétaire saisit ses identifiants, une fois)."
}
