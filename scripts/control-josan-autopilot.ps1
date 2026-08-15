param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("Pause","Resume","Stop","ClearStop","Status","ClearDone")]
    [string]$Action,

    [string]$Repo = "C:\Users\wilfr\josan-app"
)

$local = Join-Path $Repo "docs\AUTOPILOT\local"
New-Item -ItemType Directory -Path $local -Force | Out-Null

$pause = Join-Path $local "PAUSE"
$stop  = Join-Path $local "STOP"
$done  = Join-Path $local "DONE"
$heart = Join-Path $local "HEARTBEAT.json"

switch ($Action) {
    "Pause" {
        New-Item -ItemType File -Path $pause -Force | Out-Null
        Write-Host "PAUSE demandee."
    }
    "Resume" {
        Remove-Item $pause -Force -ErrorAction SilentlyContinue
        Write-Host "PAUSE retiree. Le superviseur peut reprendre."
    }
    "Stop" {
        New-Item -ItemType File -Path $stop -Force | Out-Null
        Write-Host "STOP demande. Le superviseur s'arretera avant le prochain tick."
    }
    "ClearStop" {
        Remove-Item $stop -Force -ErrorAction SilentlyContinue
        Write-Host "STOP retire."
    }
    "ClearDone" {
        Remove-Item $done -Force -ErrorAction SilentlyContinue
        Write-Host "DONE local retire. Ne fais ceci que si tu veux relancer une campagne."
    }
    "Status" {
        Write-Host "PAUSE: $(Test-Path $pause)"
        Write-Host "STOP : $(Test-Path $stop)"
        Write-Host "DONE : $(Test-Path $done)"

        $cfgPath = Join-Path $local "SUPERVISOR-CONFIG.json"
        if (Test-Path $cfgPath) {
            try {
                $cfg = Get-Content $cfgPath -Raw | ConvertFrom-Json
                Write-Host "BROWSER MCP : $($cfg.browser_mcp_name)"
                Write-Host "BROWSER URL : $($cfg.browser_endpoint)"
                Write-Host "BROWSER PROF: $($cfg.browser_profile)"
                Write-Host "SHARED CTX  : $($cfg.browser_shared_context)"
            } catch {
                Write-Host "Browser config illisible."
            }
        }

        $pidFile = Join-Path $env:LOCALAPPDATA "JosanAutopilot\runtime\playwright-mcp-host.pid"
        if (Test-Path $pidFile) {
            Write-Host "BROWSER PID : $((Get-Content $pidFile -Raw).Trim())"
        } else {
            Write-Host "BROWSER PID : absent"
        }

        if (Test-Path $heart) {
            Write-Host ""
            Get-Content $heart
        } else {
            Write-Host "Heartbeat absent."
        }
    }
}
