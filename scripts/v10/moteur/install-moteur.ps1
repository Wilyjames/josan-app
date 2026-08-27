# ============================================================
#  V10 - INSTALLER LE MOTEUR (le geste de Wilfrid, jamais du systeme).
#  Cree la tache planifiee "Josan Moteur v10" : toutes les 5 minutes,
#  IgnoreNew - si la serie vit, le tir est ignore ; morte, elle est
#  relevee (lecon 1 de la v6). La serie releve la ronde elle-meme.
#
#  AVANT le premier lancement, deux prealables, dits clairement :
#   1. le profil v10 du navigateur : node scripts/v10/oeil/fenetre-anmeldung.mjs
#      (Wilfrid entre ses identifiants lui-meme, une fois) ;
#   2. retirer le STOP s'il existe : %LOCALAPPDATA%\JosanV10\STOP.
#
#  Usage (PowerShell, de preference en admin pour la tache) :
#    powershell -File scripts/v10/moteur/install-moteur.ps1
# ============================================================
param([string]$Repo = "C:\Users\wilfr\josan-app")

$Nom = "Josan Moteur v10"
$Script = Join-Path $Repo "scripts\v10\moteur\serie.ps1"
if (-not (Test-Path $Script)) { Write-Host "serie.ps1 introuvable."; exit 2 }

$action = New-ScheduledTaskAction -Execute "powershell.exe" `
  -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$Script`" -Repo `"$Repo`""
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) `
  -RepetitionInterval (New-TimeSpan -Minutes 5) -RepetitionDuration (New-TimeSpan -Days 3650)
$settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew `
  -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable `
  -ExecutionTimeLimit (New-TimeSpan -Days 3650)

Register-ScheduledTask -TaskName $Nom -Action $action -Trigger $trigger -Settings $settings -Force
Write-Host "Tache '$Nom' installee : toutes les 5 minutes, IgnoreNew."
Write-Host "Prealables : le profil v10 (fenetre-anmeldung) et le STOP retire."
