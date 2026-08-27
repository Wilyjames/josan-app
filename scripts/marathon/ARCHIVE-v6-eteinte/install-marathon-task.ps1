# ======================================================================
#  JOSAN MARATHON v6 - INSTALLATION DE LA TACHE PLANIFIEE
#
#  Deux declencheurs, et c'est tout le concept :
#  1. a l'ouverture de session ;
#  2. TOUTES LES 5 MINUTES, indefiniment (3650 jours).
#  Avec MultipleInstances=IgnoreNew : si le superviseur vit, le
#  declenchement est ignore ; s'il est mort, il ressuscite en <= 5 min.
#  La v5.4 n'avait que le declencheur de session : trois morts et la
#  campagne restait par terre jusqu'au lendemain.
#
#  Cette machine refuse Register-ScheduledTask sans elevation (mesure
#  du 17.08 : Zugriff verweigert meme pour une tache neuve RunLevel
#  Limited). Le script s'auto-eleve donc via UAC - une invite a accepter.
#
#  Et il VERIFIE apres coup. La v5.4 affichait "Tache installee" meme
#  quand Windows avait refuse. Plus jamais : ici, verdict mesure.
# ======================================================================

param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [string]$TaskName = "Josan Marathon v6"
)

$ErrorActionPreference = "Stop"

$estAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
    ).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $estAdmin) {
    Write-Host "Elevation requise - une invite UAC va s'ouvrir."
    $moi = $MyInvocation.MyCommand.Path
    Start-Process powershell.exe -Verb RunAs -ArgumentList @(
        "-NoProfile", "-ExecutionPolicy", "Bypass", "-NoExit",
        "-File", "`"$moi`"", "-Repo", "`"$Repo`"", "-TaskName", "`"$TaskName`""
    )
    Write-Host "Le resultat s'affiche dans la fenetre elevee (elle reste ouverte)."
    exit 0
}

$supervisor = Join-Path $Repo "scripts\marathon\run-marathon.ps1"
if (-not (Test-Path $supervisor)) {
    Write-Host "ECHEC : superviseur introuvable ($supervisor)"
    exit 1
}

$ps = (Get-Command powershell.exe).Source
$argument = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$supervisor`" -Repo `"$Repo`""

$action = New-ScheduledTaskAction -Execute $ps -Argument $argument -WorkingDirectory $Repo

# Declencheur 1 : ouverture de session de CET utilisateur.
$trigLogon = New-ScheduledTaskTrigger -AtLogOn -User ([System.Security.Principal.WindowsIdentity]::GetCurrent().Name)
# Declencheur 2 : le filet - toutes les 5 minutes, pendant 10 ans.
$trigNet = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(2) `
    -RepetitionInterval (New-TimeSpan -Minutes 5) `
    -RepetitionDuration (New-TimeSpan -Days 3650)

$settings = New-ScheduledTaskSettingsSet `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries `
    -StartWhenAvailable `
    -MultipleInstances IgnoreNew `
    -RestartCount 10 `
    -RestartInterval (New-TimeSpan -Minutes 5) `
    -ExecutionTimeLimit ([TimeSpan]::Zero)

# Session interactive voulue : navigateur visible + presse-papiers OS.
$principal = New-ScheduledTaskPrincipal `
    -UserId ([System.Security.Principal.WindowsIdentity]::GetCurrent().Name) `
    -LogonType Interactive `
    -RunLevel Limited

$task = New-ScheduledTask -Action $action -Trigger @($trigLogon, $trigNet) -Settings $settings -Principal $principal
Register-ScheduledTask -TaskName $TaskName -InputObject $task -Force | Out-Null

# ----------------------------------------------------------------------
#  VERIFICATION REELLE - le contraire du "Tache installee" aveugle.
# ----------------------------------------------------------------------
$chk = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
$problemes = @()
if (-not $chk) {
    $problemes += "la tache n'existe pas apres Register"
} else {
    if ($chk.Triggers.Count -ne 2) { $problemes += "declencheurs: $($chk.Triggers.Count) au lieu de 2" }
    if ("$($chk.Settings.MultipleInstances)" -ne "IgnoreNew") { $problemes += "MultipleInstances=$($chk.Settings.MultipleInstances) au lieu de IgnoreNew" }
    $rep = ($chk.Triggers | Where-Object { $_.Repetition -and $_.Repetition.Interval }) | Select-Object -First 1
    if (-not $rep) { $problemes += "aucun declencheur ne porte la repetition 5 min" }
}

if ($problemes.Count -gt 0) {
    Write-Host "ECHEC DE L'INSTALLATION :"
    $problemes | ForEach-Object { Write-Host "  - $_" }
    exit 1
}

Write-Host "Tache '$TaskName' installee et VERIFIEE :"
Write-Host "  - demarre a l'ouverture de session"
Write-Host "  - filet de resurrection : toutes les 5 minutes pendant 3650 jours"
Write-Host "  - instances multiples ignorees, pas de limite de duree"

# Demarrage immediat : pas besoin d'attendre le premier declenchement.
try {
    Start-ScheduledTask -TaskName $TaskName
    Start-Sleep -Seconds 3
    $etat = (Get-ScheduledTask -TaskName $TaskName).State
    Write-Host "  - demarree maintenant (etat: $etat)"
} catch {
    Write-Host "  - demarrage immediat rate ($($_.Exception.Message)) - le filet la lancera dans <= 5 min"
}

Write-Host ""
Write-Host "Suivi : powershell -File scripts\marathon\status-marathon.ps1"
exit 0
