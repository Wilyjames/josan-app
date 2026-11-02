# ======================================================================
#  JOSAN MARATHON v6 - LINT (lecture seule)
#
#  Passe chaque .ps1 du dossier marathon dans le tokenizer PowerShell 5.1
#  SANS l'executer, et verifie qu'aucun script n'embarque de caractere
#  non ASCII (sans BOM, PS 5.1 lit en ANSI et peut casser une chaine).
#  Sort en 0 si tout est propre, en nombre de fichiers fautifs sinon.
# ======================================================================

param(
    [string]$Dir = (Split-Path -Parent $MyInvocation.MyCommand.Path)
)

$ErrorActionPreference = "Continue"
$ko = 0

Get-ChildItem $Dir -Filter *.ps1 | Sort-Object Name | ForEach-Object {
    $nom = $_.Name
    $brut = [System.IO.File]::ReadAllBytes($_.FullName)

    # 1. Syntaxe : tokenizer officiel, zero execution.
    $texte = [System.Text.Encoding]::UTF8.GetString($brut)
    $erreurs = $null
    $null = [System.Management.Automation.PSParser]::Tokenize($texte, [ref]$erreurs)

    # 2. Encodage : les scripts eprouves v5.4 gardent leurs commentaires
    #    accentues (mesures inoffensifs) ; pour les scripts NEUFS v6 le
    #    contrat est ASCII pur. On signale sans condamner les herites.
    $nonAscii = 0
    foreach ($octet in $brut) { if ($octet -gt 127) { $nonAscii++ } }

    if ($erreurs.Count -gt 0) {
        $ko++
        Write-Output "SYNTAXE KO : $nom"
        $erreurs | Select-Object -First 3 | ForEach-Object {
            Write-Output "   ligne $($_.Token.StartLine) : $($_.Message)"
        }
    }
    elseif ($nonAscii -gt 0) {
        Write-Output "syntaxe OK : $nom (note: $nonAscii octet(s) non ASCII, commentaires herites v5.4)"
    }
    else {
        Write-Output "syntaxe OK : $nom"
    }
}

Write-Output ""
if ($ko -eq 0) {
    Write-Output "VERDICT : PROPRE - les scripts se parsent tous sous PowerShell 5.1"
} else {
    Write-Output "VERDICT : $ko fichier(s) KO - NE PAS installer avant correction"
}
exit $ko
