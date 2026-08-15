param(
    [string]$Repo = "C:\Users\wilfr\josan-app"
)

$ErrorActionPreference = "Continue"
$failed = $false

function Check-Item {
    param([string]$Label, [bool]$Ok, [string]$Detail)
    if ($Ok) {
        Write-Host "[OK]   $Label - $Detail"
    } else {
        Write-Host "[FAIL] $Label - $Detail" -ForegroundColor Red
        $script:failed = $true
    }
}

Write-Host ""
Write-Host "JOSAN AUTOPILOT v5.4 - verification"
Write-Host ""

Check-Item "Repo" (Test-Path $Repo) $Repo
if (-not (Test-Path $Repo)) { exit 1 }

Set-Location $Repo

$required = @(
    "docs\AUTOPILOT\PROMPT.md",
    "docs\AUTOPILOT\RESUME.md",
    "docs\TEST-ULTIME-COMPLET.md",
    "docs\TEST-ULTIME-KETTEN.md",
    "docs\ANFORDERUNGEN-WORTLAUT.md",
    "docs\TEST-ULTIME\SZENARIEN.md",
    "docs\TEST-ULTIME\KETTEN.md",
    "docs\TEST-ULTIME\ABDECKUNG.md",
    "docs\TEST-ULTIME\JOURNAL.md",
    "docs\TEST-ULTIME\OPTIMISATIONS-V5.4.md",
    "docs\TEST-ULTIME\IMPACT-GRAPH.md",
    "docs\TEST-ULTIME\PASS-REGISTRY.md",
    "docs\TEST-ULTIME\RETEST-QUEUE.md",
    "docs\TEST-ULTIME\INVARIANTS.md",
    "docs\TEST-ULTIME\DATA-LINEAGE.md",
    "docs\TEST-ULTIME\EVENT-EFFECT.md",
    "docs\TEST-ULTIME\STATE-DIFFS.md",
    "docs\TEST-ULTIME\TEST-DATA.md",
    "docs\TEST-ULTIME\FLAKY.md",
    "docs\TEST-ULTIME\PERFORMANCE-BUDGETS.md",
    "docs\TEST-ULTIME\WORTLAUT-COVERAGE.md",
    "scripts\audit-v5-state.ps1",
    "scripts\migrate-v51-to-v52.ps1",
    "scripts\migrate-v52-to-v53.ps1",
    "scripts\run-josan-autopilot.ps1",
    "scripts\migrate-v53-to-v54.ps1",
    "scripts\configure-persistent-browser-mcp.ps1",
    "scripts\stop-persistent-browser-server.ps1",
    "scripts\ensure-persistent-browser-server.ps1",
    "scripts\run-persistent-browser-server.ps1",
    "scripts\josan-secret-clipboard.ps1"
)

foreach ($rel in $required) {
    Check-Item $rel (Test-Path (Join-Path $Repo $rel)) $rel
}

$claude = Get-Command claude -ErrorAction SilentlyContinue
Check-Item "Claude Code CLI" ($null -ne $claude) ($(if ($claude) { $claude.Source } else { "not found" }))

$git = Get-Command git -ErrorAction SilentlyContinue
Check-Item "Git" ($null -ne $git) ($(if ($git) { $git.Source } else { "not found" }))

$npx = Get-Command npx -ErrorAction SilentlyContinue
Check-Item "npx / Node.js" ($null -ne $npx) ($(if ($npx) { $npx.Source } else { "not found" }))

if ($git) {
    $branch = (git branch --show-current 2>$null).Trim()
    Check-Item "Branch" ($branch -eq "v2-socle") "active=$branch expected=v2-socle"

    git diff --quiet
    $dirty1 = $LASTEXITCODE
    git diff --cached --quiet
    $dirty2 = $LASTEXITCODE
    Check-Item "Working tree" (($dirty1 -eq 0) -and ($dirty2 -eq 0)) "should be clean before first unattended run"
}


$localCfgPath = Join-Path $Repo "docs\AUTOPILOT\local\SUPERVISOR-CONFIG.json"
Check-Item "Supervisor local config" (Test-Path $localCfgPath) $localCfgPath

if (Test-Path $localCfgPath) {
    try {
        $bcfg = Get-Content $localCfgPath -Raw | ConvertFrom-Json
        $browserPort = [int]$bcfg.browser_port
        $browserProfile = [string]$bcfg.browser_profile
        $browserName = [string]$bcfg.browser_mcp_name

        Check-Item "Browser MCP name" ($browserName -eq "josan-playwright") "configured=$browserName"
        Check-Item "Persistent browser profile" (Test-Path $browserProfile) $browserProfile
        Check-Item "Shared browser context" ($bcfg.browser_shared_context -eq $true) "shared=$($bcfg.browser_shared_context)"

        $tcpOk = $false
        try {
            $client = New-Object System.Net.Sockets.TcpClient
            $iar = $client.BeginConnect("127.0.0.1", $browserPort, $null, $null)
            $tcpOk = $iar.AsyncWaitHandle.WaitOne(1000)
            if ($tcpOk) { $client.EndConnect($iar) }
            $client.Close()
        } catch { $tcpOk = $false }

        Check-Item "Persistent Playwright server" $tcpOk "127.0.0.1:$browserPort"

        $mcpGet = & claude mcp get $browserName 2>&1
        $mcpText = ($mcpGet | Out-String)
        $endpointExpected = "http://127.0.0.1:$browserPort/mcp"
        Check-Item "Claude MCP endpoint" (($LASTEXITCODE -eq 0) -and ($mcpText -match [regex]::Escape($endpointExpected))) $endpointExpected
    }
    catch {
        Check-Item "Persistent browser config parse" $false $_.Exception.Message
    }
}

$credPath = "$env:LOCALAPPDATA\JosanAutopilot\josan-login.credential.xml"
Check-Item "Josan credential" (Test-Path $credPath) $credPath

if (Test-Path $credPath) {
    try {
        $c = Import-Clixml $credPath
        Check-Item "Credential decrypt" (-not [string]::IsNullOrWhiteSpace($c.UserName)) "current Windows user can read encrypted credential"
    } catch {
        Check-Item "Credential decrypt" $false $_.Exception.Message
    }
}

Write-Host ""
Write-Host "Browser MCP: v5.4 utilise le serveur dedie josan-playwright avec contexte partage."
Write-Host ""

if ($failed) {
    Write-Host "VERIFICATION: FAIL" -ForegroundColor Red
    exit 1
}

Write-Host "VERIFICATION: OK" -ForegroundColor Green
exit 0
