param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [int]$Port = 8931,
    [string]$ProfilePath = "$env:LOCALAPPDATA\JosanAutopilot\browser-profile",
    [string]$HostAddress = "127.0.0.1",
    [string]$Viewport = "1440x900"
)

$ErrorActionPreference = "Stop"

$runtime = Join-Path $env:LOCALAPPDATA "JosanAutopilot\runtime"
New-Item -ItemType Directory -Path $runtime -Force | Out-Null
New-Item -ItemType Directory -Path $ProfilePath -Force | Out-Null

$log = Join-Path $runtime "playwright-mcp-server.log"
$pidFile = Join-Path $runtime "playwright-mcp-host.pid"
$outputDir = Join-Path $env:LOCALAPPDATA "JosanAutopilot\browser-output"
New-Item -ItemType Directory -Path $outputDir -Force | Out-Null

Set-Content -Path $pidFile -Value $PID -Encoding ascii
Set-Location $Repo

$ts = (Get-Date).ToString("o")
"$ts|START|pid=$PID|port=$Port|profile=$ProfilePath|playwright_mcp=0.0.78|shared_context=true" | Out-File $log -Append -Encoding utf8

try {
    # ------------------------------------------------------------------
    #  Windows PowerShell 5.1 : « 2>&1 » sur un EXE transforme CHAQUE ligne
    #  de stderr en ErrorRecord, et sous ErrorActionPreference=Stop la
    #  premiere d'entre elles termine le script — donc tue le serveur.
    #  Or ce serveur est justement celui qui doit SURVIVRE a tout : npx et
    #  Playwright ecrivent leurs avertissements sur stderr, et ce journal
    #  est precisement ce qu'on veut garder. Ici stderr est une SORTIE a
    #  archiver, pas une panne : on passe en Continue avant de lancer npx.
    #  Le vrai verdict reste le code de sortie, journalise plus bas.
    # ------------------------------------------------------------------
    $ErrorActionPreference = "Continue"

    # Long-lived HTTP MCP. The shared browser context survives Claude worker rotation.
    # The explicit user-data-dir persists cookies/localStorage across MCP server restarts.
    # --allowed-hosts : protection anti-DNS-rebinding de Playwright MCP. Elle
    # « defaults to the host the server is bound to » — mais lie a 127.0.0.1 le
    # serveur annonce « localhost », et c'est LUI seul qu'il autorise. Resultat
    # mesure : GET http://127.0.0.1:8931/mcp -> 403, que « claude mcp list »
    # affiche « Needs authentication ». Or tout le paquet (configure, verify,
    # superviseur) parle en 127.0.0.1.
    # La valeur attendue est un HOTE AVEC SON PORT, tel qu'il arrive dans
    # l'en-tete « Host: » — sans le port, les deux ecritures sont refusees
    # (mesure : 403 des deux cotes ; avec le port : 400, c'est-a-dire hote
    # accepte et seul le GET nu refuse par la couche MCP).
    # On autorise donc les DEUX ecritures de la meme adresse locale, jamais
    # « * » : le socket, lui, reste lie a la seule boucle locale.
    & npx -y @playwright/mcp@0.0.78 `
        --port $Port `
        --host $HostAddress `
        --allowed-hosts "localhost:$Port,127.0.0.1:$Port" `
        --shared-browser-context `
        --user-data-dir $ProfilePath `
        --viewport-size $Viewport `
        --output-dir $outputDir `
        --output-max-size 262144000 `
        --console-level error 2>&1 | Out-File $log -Append -Encoding utf8

    $exit = $LASTEXITCODE
    "$((Get-Date).ToString('o'))|EXIT|code=$exit" | Out-File $log -Append -Encoding utf8
    exit $exit
}
finally {
    try {
        if (Test-Path $pidFile) {
            $stored = (Get-Content $pidFile -Raw).Trim()
            if ($stored -eq [string]$PID) {
                Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
            }
        }
    } catch {}
}
