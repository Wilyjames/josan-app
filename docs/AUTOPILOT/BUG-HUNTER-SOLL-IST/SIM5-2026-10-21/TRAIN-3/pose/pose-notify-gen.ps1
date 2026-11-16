# Deploie la fonction Edge `notify` depuis l'arbre de pose. Usage : & pose-notify-gen.ps1 <tete> staging|produktion
param([Parameter(Mandatory=$true)][string]$Tete,[Parameter(Mandatory=$true)][ValidateSet('staging','produktion')][string]$Monde)
$refs = @{ staging = 'sbiwnyrmfroabvnbjslj'; produktion = 'uvtruhrykxkvjutbzkup' }
Set-Location -LiteralPath 'C:\Users\wilfr\AppData\Local\Temp\josan-train2' -ErrorAction Stop
$ist = (git rev-parse --short HEAD).Trim()
if ($ist -ne $Tete) { throw "Arbre de pose sur $ist, attendu $Tete. Rien n'est deploye." }
$jeton = (& powershell.exe -NoProfile -ExecutionPolicy Bypass -File 'C:\Users\wilfr\josan-app\.claude\worktrees\lauf4-m6-deckung-rot-90ffa2\scripts\v10\balayage\jeton-lesen.ps1').Trim()
if (-not $jeton.StartsWith('sbp_')) { throw 'Jeton indisponible.' }
$env:SUPABASE_ACCESS_TOKEN = $jeton
Write-Output "Arbre $ist : deploiement de notify sur $Monde ($($refs[$Monde]))..."
npx supabase functions deploy notify --project-ref $refs[$Monde]
$code = $LASTEXITCODE
$env:SUPABASE_ACCESS_TOKEN = $null
exit $code
