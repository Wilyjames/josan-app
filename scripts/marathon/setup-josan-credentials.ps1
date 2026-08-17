param(
    [string]$CredentialPath = "$env:LOCALAPPDATA\JosanAutopilot\josan-login.credential.xml"
)

$ErrorActionPreference = "Stop"

$dir = Split-Path -Parent $CredentialPath
New-Item -ItemType Directory -Path $dir -Force | Out-Null

Write-Host ""
Write-Host "JOSAN AUTOPILOT - Enregistrement securise des identifiants"
Write-Host "Le secret sera chiffre par Windows DPAPI pour cet utilisateur Windows."
Write-Host ""

$cred = Get-Credential -Message "Josan Cockpit - e-mail/profil et mot de passe"

if (-not $cred -or [string]::IsNullOrWhiteSpace($cred.UserName)) {
    throw "Aucun identifiant enregistre."
}

$cred | Export-Clixml -Path $CredentialPath -Force

# Verify that the current Windows user can decrypt it, without printing the password.
$check = Import-Clixml -Path $CredentialPath
if ([string]::IsNullOrWhiteSpace($check.UserName)) {
    throw "Verification du credential echouee."
}

Write-Host ""
Write-Host "OK - Credential enregistre."
Write-Host "Utilisateur : $($check.UserName)"
Write-Host "Fichier     : $CredentialPath"
Write-Host ""
Write-Host "Ne copie pas ce fichier dans le repo ou Git."
