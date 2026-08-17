param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [switch]$JsonOnly
)

$ErrorActionPreference = "Stop"
Set-Location $Repo

$blockers = New-Object System.Collections.Generic.List[object]

function Add-Blocker {
    param([string]$Kind, [string]$File, [string]$Detail)
    $blockers.Add([pscustomobject]@{
        kind = $Kind
        file = $File
        detail = $Detail
    }) | Out-Null
}

function Read-Text {
    param([string]$Rel)
    $path = Join-Path $Repo $Rel
    if (-not (Test-Path $path)) {
        Add-Blocker "MISSING_FILE" $Rel "required file missing"
        return ""
    }
    return Get-Content $path -Raw
}

$pass = Read-Text "docs\TEST-ULTIME\PASS-REGISTRY.md"
$retests = Read-Text "docs\TEST-ULTIME\RETEST-QUEUE.md"
$inv = Read-Text "docs\TEST-ULTIME\INVARIANTS.md"
$flaky = Read-Text "docs\TEST-ULTIME\FLAKY.md"
$wort = Read-Text "docs\TEST-ULTIME\WORTLAUT-COVERAGE.md"
$abd = Read-Text "docs\TEST-ULTIME\ABDECKUNG.md"
$impact = Read-Text "docs\TEST-ULTIME\IMPACT-GRAPH.md"
$resume = Read-Text "docs\AUTOPILOT\RESUME.md"

$passLines = Get-Content (Join-Path $Repo "docs\TEST-ULTIME\PASS-REGISTRY.md")
$passRows = $passLines | Where-Object {
    $_ -match '^\|' -and
    $_ -notmatch '^\|---' -and
    $_ -notmatch '^\|\s*unité\s*\|'
}
if (-not $passRows) {
    Add-Blocker "PASS_REGISTRY_EMPTY" "docs\TEST-ULTIME\PASS-REGISTRY.md" "no durable proof rows"
}
if ($pass -match '\|\s*STALE\s*\|') {
    Add-Blocker "STALE_PASS" "docs\TEST-ULTIME\PASS-REGISTRY.md" "at least one stale proof remains"
}

if ($retests -match '\|\s*OPEN\s*\|') {
    Add-Blocker "OPEN_RETEST" "docs\TEST-ULTIME\RETEST-QUEUE.md" "at least one open re-test remains"
}

if ($inv -match '\|\s*(OPEN|PARTIAL)\s*\|') {
    Add-Blocker "OPEN_INVARIANT" "docs\TEST-ULTIME\INVARIANTS.md" "at least one global invariant is not closed"
}

if ($flaky -match 'FLAKY_INVESTIGATION_REQUIRED') {
    # Ignore the rule prose/header if there are no data rows with that state.
    $flakyLines = Get-Content (Join-Path $Repo "docs\TEST-ULTIME\FLAKY.md")
    $dataFlaky = $flakyLines | Where-Object {
        $_ -match '^\|' -and
        $_ -notmatch '^\|---' -and
        $_ -match '\|\s*FLAKY_INVESTIGATION_REQUIRED\s*\|'
    }
    if ($dataFlaky) {
        Add-Blocker "FLAKY_BLOCKER" "docs\TEST-ULTIME\FLAKY.md" "unresolved flaky investigation"
    }
}

$wortLines = Get-Content (Join-Path $Repo "docs\TEST-ULTIME\WORTLAUT-COVERAGE.md")
$openWort = $wortLines | Where-Object {
    $_ -match '^\|' -and
    $_ -notmatch '^\|---' -and
    $_ -notmatch '^\|\s*clause/id' -and
    $_ -match '\|\s*OPEN\s*\|\s*$'
}
$wortRows = $wortLines | Where-Object {
    $_ -match '^\|' -and
    $_ -notmatch '^\|---' -and
    $_ -notmatch '^\|\s*clause/id'
}
if (-not $wortRows) {
    Add-Blocker "WORTLAUT_COVERAGE_EMPTY" "docs\TEST-ULTIME\WORTLAUT-COVERAGE.md" "no clause rows were mapped"
}
if ($openWort) {
    Add-Blocker "OPEN_WORTLAUT" "docs\TEST-ULTIME\WORTLAUT-COVERAGE.md" "applicable/open clauses remain"
}

$impactLines = Get-Content (Join-Path $Repo "docs\TEST-ULTIME\IMPACT-GRAPH.md")
$impactNodeRows = $impactLines | Where-Object {
    $_ -match '^\|' -and
    $_ -notmatch '^\|---' -and
    $_ -notmatch '^\|\s*node_id\s*\|' -and
    $_ -notmatch '^\|\s*from\s*\|'
}
if (-not $impactNodeRows) {
    Add-Blocker "IMPACT_GRAPH_EMPTY" "docs\TEST-ULTIME\IMPACT-GRAPH.md" "no impact graph rows"
}

$abdLines = Get-Content (Join-Path $Repo "docs\TEST-ULTIME\ABDECKUNG.md")
$abdRows = $abdLines | Where-Object {
    $_ -match '^\|' -and
    $_ -notmatch '^\|---' -and
    $_ -notmatch '^\|\s*module\s*\|'
}
if (-not $abdRows) {
    Add-Blocker "ABDECKUNG_EMPTY" "docs\TEST-ULTIME\ABDECKUNG.md" "no exported-function rows"
}
foreach ($row in $abdRows) {
    if ($row -notmatch '\|\s*(COVERED|RESERVE)\s*\|\s*$') {
        Add-Blocker "ABDECKUNG_INCOMPLETE" "docs\TEST-ULTIME\ABDECKUNG.md" $row.Trim()
    }
}

if ($resume -match 'STATUS=(PUSH_PENDING|BLOCKED|TRANSIENT_FAILURE)') {
    Add-Blocker "RESUME_NOT_FINAL" "docs\AUTOPILOT\RESUME.md" "resume indicates unfinished durable state"
}

$result = [pscustomobject]@{
    protocol = "v5.4"
    repo = $Repo
    blocker_count = $blockers.Count
    blockers = $blockers
    administrative_gate = $(if ($blockers.Count -eq 0) { "GREEN" } else { "RED" })
}

$json = $result | ConvertTo-Json -Depth 6
Write-Output $json

if ($blockers.Count -gt 0) {
    exit 1
}
exit 0
