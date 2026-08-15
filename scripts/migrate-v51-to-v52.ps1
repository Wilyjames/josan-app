param(
    [string]$Repo = "C:\Users\wilfr\josan-app"
)

$ErrorActionPreference = "Stop"

$resume = Join-Path $Repo "docs\AUTOPILOT\RESUME.md"
if (Test-Path $resume) {
    $r = Get-Content $resume -Raw
    $r = $r -replace 'PROTOCOL=v5\.1', 'PROTOCOL=v5.2'

    $extra = @(
        "OPEN_RETESTS=NONE",
        "STALE_PASSES=NONE",
        "FLAKY_BLOCKERS=NONE"
    )

    foreach ($line in $extra) {
        $key = ($line -split '=')[0]
        if ($r -notmatch "(?m)^$([regex]::Escape($key))=") {
            if ($r -match '(?m)^NEXT_ACTION=') {
                $r = $r -replace '(?m)^NEXT_ACTION=', "$line`r`nNEXT_ACTION="
            } else {
                $r += "`r`n$line"
            }
        }
    }

    Set-Content -Path $resume -Value $r -Encoding utf8
}

$abd = Join-Path $Repo "docs\TEST-ULTIME\ABDECKUNG.md"
if (Test-Path $abd) {
    $lines = Get-Content $abd
    $out = New-Object System.Collections.Generic.List[string]

    foreach ($line in $lines) {
        if ($line -eq "| module | fonction | banc(s) | chaîne(s) | preuve écran / RESERVE | dernier commit | état |") {
            $out.Add("| module | fonction | banc(s) | chaîne(s) | preuve écran / RESERVE | impact node | fait(s) autoritaire(s) | dernier commit | état |")
            continue
        }

        if ($line -eq "|---|---|---|---|---|---|---|") {
            $out.Add("|---|---|---|---|---|---|---|---|---|")
            continue
        }

        if ($line -match '^\|' -and $line -notmatch '^\|---') {
            $cells = $line.Trim('|').Split('|') | ForEach-Object { $_.Trim() }

            if ($cells.Count -eq 7 -and $cells[0] -ne "module") {
                $newCells = @(
                    $cells[0],
                    $cells[1],
                    $cells[2],
                    $cells[3],
                    $cells[4],
                    "",
                    "",
                    $cells[5],
                    $cells[6]
                )
                $out.Add("| " + ($newCells -join " | ") + " |")
                continue
            }
        }

        $out.Add($line)
    }

    Set-Content -Path $abd -Value $out -Encoding utf8
}

Write-Host "Migration v5.1 -> v5.2 appliquee sans effacer les verdicts existants."
