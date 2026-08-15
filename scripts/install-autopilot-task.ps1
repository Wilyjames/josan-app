param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [string]$TaskName = "Josan Autopilot v5.4"
)

$ErrorActionPreference = "Stop"

$supervisor = Join-Path $Repo "scripts\run-josan-autopilot.ps1"
if (-not (Test-Path $supervisor)) {
    throw "Supervisor introuvable: $supervisor"
}

$ps = (Get-Command powershell.exe).Source
$args = "-NoProfile -ExecutionPolicy Bypass -File `"$supervisor`""

$action = New-ScheduledTaskAction -Execute $ps -Argument $args -WorkingDirectory $Repo
$trigger = New-ScheduledTaskTrigger -AtLogOn
$settings = New-ScheduledTaskSettingsSet `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries `
    -StartWhenAvailable `
    -RestartCount 3 `
    -RestartInterval (New-TimeSpan -Minutes 5) `
    -ExecutionTimeLimit ([TimeSpan]::Zero)

# Interactive logon is intentional: browser UI + OS clipboard need an interactive desktop.
$principal = New-ScheduledTaskPrincipal `
    -UserId ([System.Security.Principal.WindowsIdentity]::GetCurrent().Name) `
    -LogonType Interactive `
    -RunLevel Limited

$task = New-ScheduledTask -Action $action -Trigger $trigger -Settings $settings -Principal $principal
Register-ScheduledTask -TaskName $TaskName -InputObject $task -Force | Out-Null

Write-Host "Tache installee: $TaskName"
Write-Host "Elle demarre a l'ouverture de session Windows."
Write-Host "Le mode interactif est volontaire pour le browser/presse-papiers."
