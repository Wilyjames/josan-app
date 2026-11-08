# Pose d'un train depuis l'arbre de pose, tete EXIGEE en argument (aucun defaut : on ne pose pas « ce qui traine »).
# Usage :  & pose-train.ps1 <tete-courte> staging|beide
#   - verifie que l'arbre est sur CETTE tete et qu'il est propre, sinon ne pose RIEN ;
#   - 'beide' repose le staging a l'identique puis la production (la porte de production
#     n'accepte le build que 30 minutes apres le temoin du staging : c'est voulu).
param(
  [Parameter(Mandatory = $true)][string]$Tete,
  [Parameter(Mandatory = $true)][ValidateSet('staging', 'beide')][string]$Welt
)
Set-Location -LiteralPath 'C:\Users\wilfr\AppData\Local\Temp\josan-train2' -ErrorAction Stop
$ist = (git rev-parse --short HEAD).Trim()
if ($ist -ne $Tete) { throw "Arbre de pose sur $ist, attendu $Tete. Rien n'est pose. (git -C ...\josan-train2 checkout --detach $Tete)" }
$sale = (git status --short | Measure-Object -Line).Lines
if ($sale -ne 0) { throw "Arbre de pose non propre ($sale fichiers). Rien n'est pose." }
Write-Output "Arbre $ist propre, pose : $Welt"
if ($Welt -eq 'staging') { npm run deploy:staging } else { npm run deploy:beide }
exit $LASTEXITCODE
