# ======================================================================
#  JOSAN MARATHON v6 - COFFRE DE LA BASE SUPABASE
#
#  Enregistre la CHAINE DE CONNEXION Postgres de production, chiffree par
#  Windows (DPAPI) pour CE compte sur CETTE machine. Le modele ne la voit
#  jamais : le script de migration la dechiffre au dernier moment et la
#  passe au CLI Supabase - jamais dans un journal, jamais dans git.
#
#  OU LA TROUVER : dashboard Supabase -> Project Settings -> Database ->
#  Connection string -> onglet URI, mode "Session pooler" (port 5432).
#  Elle ressemble a :
#    postgresql://postgres.<ref>:<motdepasse>@aws-N-<region>.pooler.supabase.com:5432/postgres
#
#  ATTENTION : c'est la cle du royaume - elle permet de TOUT modifier dans
#  la base. Ne la colle nulle part ailleurs qu'ici.
# ======================================================================

param(
    [string]$CredentialPath = "$env:LOCALAPPDATA\JosanMarathon\supabase-db.credential.xml"
)

$ErrorActionPreference = "Stop"

New-Item -ItemType Directory -Path (Split-Path -Parent $CredentialPath) -Force | Out-Null

Write-Host ""
Write-Host "JOSAN MARATHON - Coffre de la base Supabase"
Write-Host ""
Write-Host "Ou la trouver : dashboard Supabase -> Project Settings -> Database"
Write-Host "                -> Connection string -> URI -> Session pooler (port 5432)"
Write-Host ""
Write-Host "Dans la fenetre qui s'ouvre :"
Write-Host "  Utilisateur  = josan-db   (une simple etiquette)"
Write-Host "  Mot de passe = COLLE LA CHAINE COMPLETE postgresql://..."
Write-Host ""

$cred = Get-Credential -UserName "josan-db" -Message "Colle la chaine de connexion Supabase (postgresql://...)"

if (-not $cred) { throw "Annule - rien enregistre." }

# Controles de forme, sans jamais afficher la valeur.
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($cred.Password)
$chaine = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)

try {
    if ([string]::IsNullOrWhiteSpace($chaine)) {
        throw "Chaine vide - rien enregistre."
    }
    if ($chaine -notmatch '^postgres(ql)?://') {
        throw "Ce n'est pas une chaine de connexion : elle doit commencer par postgresql://"
    }
    if ($chaine -match ':6543/') {
        Write-Host ""
        Write-Host "REFUSE : port 6543 = mode transaction. Les migrations exigent le"
        Write-Host "mode SESSION (port 5432). Reprends l'onglet 'Session pooler'."
        throw "Port 6543 refuse."
    }
    if ($chaine -match '\[YOUR-PASSWORD\]|\[votre') {
        throw "Le mot de passe n'a pas ete remplace dans la chaine copiee."
    }
}
finally {
    $chaine = $null
}

$cred | Export-Clixml -Path $CredentialPath -Force

$check = Import-Clixml -Path $CredentialPath
if (-not $check.UserName) { throw "Verification du coffre echouee." }

Write-Host ""
Write-Host "OK - chaine enregistree et verifiee."
Write-Host "Fichier : $CredentialPath"
Write-Host "Jamais dans git, illisible ailleurs que sur cette machine."
Write-Host ""
Write-Host "Etape suivante, a blanc (ne touche a rien) :"
Write-Host "  powershell -File scripts\marathon\migration-supabase.ps1 -DryRun"
