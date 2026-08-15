param(
    [string]$Repo = "C:\Users\wilfr\josan-app"
)

$ErrorActionPreference = "Stop"

$resume = Join-Path $Repo "docs\AUTOPILOT\RESUME.md"
if (Test-Path $resume) {
    # -Encoding UTF8 : voir migrate-v53-to-v54.ps1 — une lecture ANSI suivie
    # d'une ecriture UTF-8 double l'encodage et detruit la capsule.
    $r = Get-Content $resume -Raw -Encoding UTF8
    $r = $r -replace 'PROTOCOL=v5\.1', 'PROTOCOL=v5.3'
    $r = $r -replace 'PROTOCOL=v5\.2', 'PROTOCOL=v5.3'
    if ($r -notmatch '(?m)^PROTOCOL=') {
        $r = "PROTOCOL=v5.3`r`n" + $r
    }
    Set-Content -Path $resume -Value $r -Encoding utf8
}

Write-Host "Migration de protocole vers v5.3 appliquee sans effacer l'avancement."
