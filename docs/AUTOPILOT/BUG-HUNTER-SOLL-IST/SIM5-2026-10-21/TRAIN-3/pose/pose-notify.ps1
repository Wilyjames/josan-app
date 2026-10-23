# Train 3 : deploie la fonction Edge `notify` (sha 78d7f7bc8 dans l'arbre de pose 46f89d200) sur le monde donne.
# Usage : & pose-notify.ps1 staging | produktion     (le jeton n'est jamais imprime)
param([Parameter(Mandatory = $true)][ValidateSet('staging', 'produktion')][string]$Monde)
$refs = @{ staging = 'sbiwnyrmfroabvnbjslj'; produktion = 'uvtruhrykxkvjutbzkup' }
Set-Location -LiteralPath 'C:\Users\wilfr\AppData\Local\Temp\josan-train2' -ErrorAction Stop
$tete = (git rev-parse --short HEAD).Trim()
if ($tete -ne '46f89d200') { throw "Arbre de pose sur $tete, attendu 46f89d200. Rien n'est deploye." }
$jeton = (& powershell.exe -NoProfile -ExecutionPolicy Bypass -File 'C:\Users\wilfr\josan-app\.claude\worktrees\lauf4-m6-deckung-rot-90ffa2\scripts\v10\balayage\jeton-lesen.ps1').Trim()
if (-not $jeton.StartsWith('sbp_')) { throw 'Jeton indisponible.' }
$env:SUPABASE_ACCESS_TOKEN = $jeton
Write-Output "Arbre $tete : deploiement de notify sur $Monde ($($refs[$Monde]))..."
npx supabase functions deploy notify --project-ref $refs[$Monde]
$code = $LASTEXITCODE
$env:SUPABASE_ACCESS_TOKEN = $null
exit $code
