param(
    [string]$Repo = "C:\Users\wilfr\josan-app"
)

$ErrorActionPreference = "Stop"

$resume = Join-Path $Repo "docs\AUTOPILOT\RESUME.md"
if (Test-Path $resume) {
    # -Encoding UTF8 OBLIGATOIRE : sans lui, PowerShell 5.1 lit avec la page de
    # codes ANSI (1252 ici). Les octets UTF-8 de « — » deviennent alors « â€" »,
    # que Set-Content -Encoding utf8 grave pour de bon. C'est arrive le 15.08 :
    # la capsule entiere est repartie en charabia, et un worker l'aurait relue
    # ainsi a chaque tick. Le BOM ecrit ensuite protege les passages suivants.
    $r = Get-Content $resume -Raw -Encoding UTF8
    $r = $r -replace 'PROTOCOL=v5\.1', 'PROTOCOL=v5.4'
    $r = $r -replace 'PROTOCOL=v5\.2', 'PROTOCOL=v5.4'
    $r = $r -replace 'PROTOCOL=v5\.3', 'PROTOCOL=v5.4'
    if ($r -notmatch '(?m)^PROTOCOL=') {
        $r = "PROTOCOL=v5.4`r`n" + $r
    }
    Set-Content -Path $resume -Value $r -Encoding utf8
}

Write-Host "Migration protocole vers v5.4 appliquee sans effacer l'avancement."
