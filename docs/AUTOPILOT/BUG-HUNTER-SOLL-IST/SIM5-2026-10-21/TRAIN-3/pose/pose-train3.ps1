# Train 3 : pose depuis l'arbre de pose, tete verifiee. Usage : & pose-train3.ps1 staging|beide
param([Parameter(Mandatory = $true)][ValidateSet('staging', 'beide')][string]$Welt)
Set-Location -LiteralPath 'C:\Users\wilfr\AppData\Local\Temp\josan-train2' -ErrorAction Stop
$tete = (git rev-parse --short HEAD).Trim()
if ($tete -ne '46f89d200') { throw "Mauvaise tete dans l'arbre de pose : $tete (attendu 46f89d200). Rien n'est pose." }
$sale = (git status --short | Measure-Object -Line).Lines
if ($sale -ne 0) { throw "Arbre de pose non propre ($sale fichiers). Rien n'est pose." }
Write-Output "Arbre $tete propre, pose : $Welt"
if ($Welt -eq 'staging') { npm run deploy:staging } else { npm run deploy:beide }
exit $LASTEXITCODE
