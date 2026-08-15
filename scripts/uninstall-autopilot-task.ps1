param(
    [string]$TaskName = "Josan Autopilot v5.4"
)

$ErrorActionPreference = "SilentlyContinue"
Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
Write-Host "Tache retiree si elle existait: $TaskName"
