# =============================================================================
#  BANC DU PROGRAMME WINDOWS : le cycle entier, sans toucher au poste réel.
#
#    powershell -ExecutionPolicy Bypass -File desktop/windows/pruefen.ps1
#
#  Tout passe par --testwurzel : programme, raccourcis et clé de registre
#  (HKCU\Software\JosanCockpitTest) vivent dans un dossier jetable. Un serveur
#  local sur 127.0.0.1 joue josan-cockpit.de pour la mise à jour.
#
#   1. l'installation pose l'exécutable, deux raccourcis et la clé « Apps » ;
#   2. une version annoncée avec une FAUSSE empreinte est refusée ;
#   3. la version annoncée avec la bonne empreinte remplace le programme
#      pendant qu'il tourne, et la clé porte le nouveau numéro ;
#   4. le démarrage suivant efface l'ancien exécutable mis de côté ;
#   5. la désinstallation retire raccourcis, clé et dossier.
# =============================================================================
$ErrorActionPreference = 'Stop'
$hier = $PSScriptRoot
$repo = (Resolve-Path (Join-Path $hier '..\..')).Path
$setup = Join-Path $repo 'public\download\JosanCockpit-Setup.exe'
$wurzel = Join-Path $env:TEMP ('josan-cockpit-banc-' + [guid]::NewGuid().ToString('n'))
$server = Join-Path $wurzel 'server'
New-Item -ItemType Directory -Force $server | Out-Null
$fehler = 0
function Pruefe($name, [bool]$ok, $detail) {
  if ($ok) { Write-Host "PASS  $name" } else { Write-Host "FAIL  $name  $detail"; $script:fehler++ }
}
function Starte($exe, [string[]]$argumente) {
  $p = Start-Process -FilePath $exe -ArgumentList $argumente -PassThru -Wait
  return $p.ExitCode
}

# --- une version 9.9.9 compilée depuis la MÊME source ------------------------
$quelle = [IO.File]::ReadAllText((Join-Path $hier 'JosanCockpit.cs'))
$v999 = $quelle -replace 'public const string VERSION = "[0-9.]+"', 'public const string VERSION = "9.9.9"'
$cs999 = Join-Path $wurzel 'JosanCockpit999.cs'
[IO.File]::WriteAllText($cs999, $v999, (New-Object Text.UTF8Encoding $false))
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$neu = Join-Path $server 'JosanCockpit-Setup.exe'
& $csc /nologo /target:winexe /optimize+ /codepage:65001 "/out:$neu" "/win32icon:$(Join-Path $hier 'josan-cockpit.ico')" "/win32manifest:$(Join-Path $hier 'app.manifest')" "/resource:$(Join-Path $hier 'kachel-256.png'),kachel.png" /r:System.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll /r:System.Web.Extensions.dll $cs999 | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'compilation de la 9.9.9 impossible' }
$sha = (Get-FileHash $neu -Algorithm SHA256).Hash.ToLowerInvariant()
$gut = '{"windows":{"version":"9.9.9","datei":"/JosanCockpit-Setup.exe","sha256":"' + $sha + '"}}'
$falsch = '{"windows":{"version":"9.9.9","datei":"/JosanCockpit-Setup.exe","sha256":"' + ('0' * 64) + '"}}'
[IO.File]::WriteAllText((Join-Path $server 'gut.json'), $gut)
[IO.File]::WriteAllText((Join-Path $server 'falsch.json'), $falsch)

# --- le faux josan-cockpit.de -----------------------------------------------
$port = Get-Random -Minimum 20000 -Maximum 40000
$js = Join-Path $wurzel 'server.js'
@"
const http = require('http'), fs = require('fs'), path = require('path');
http.createServer((q, r) => {
  const f = path.join(process.argv[2], decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200); r.end(d); } });
}).listen(Number(process.argv[3]), '127.0.0.1');
"@ | Set-Content -Path $js -Encoding ASCII
$node = Start-Process -FilePath node -ArgumentList @($js, $server, $port) -PassThru -WindowStyle Hidden
Start-Sleep -Milliseconds 800

try {
  $prog = Join-Path $wurzel 'Programs\Josan Cockpit\JosanCockpit.exe'
  $lnkStart = Join-Path $wurzel 'Startmenue\Josan Cockpit.lnk'
  $lnkDesk = Join-Path $wurzel 'Desktop\Josan Cockpit.lnk'
  $schluessel = 'HKCU:\Software\JosanCockpitTest\Uninstall\JosanCockpit'
  $shell = New-Object -ComObject WScript.Shell

  # 1. installation
  $code = Starte $setup @('--testwurzel', $wurzel, '--still', '--nicht-starten')
  Pruefe 'installation : code 0' ($code -eq 0) "code=$code"
  Pruefe 'installation : programme pose' (Test-Path $prog) $prog
  Pruefe 'installation : raccourci menu Demarrer' ((Test-Path $lnkStart) -and ($shell.CreateShortcut($lnkStart).TargetPath -eq $prog)) $lnkStart
  Pruefe 'installation : raccourci Bureau' ((Test-Path $lnkDesk) -and ($shell.CreateShortcut($lnkDesk).TargetPath -eq $prog)) $lnkDesk
  $k = Get-ItemProperty $schluessel -ErrorAction SilentlyContinue
  Pruefe 'installation : entree Apps (nom, editeur, version)' ($k -and $k.DisplayName -eq 'Josan Cockpit' -and $k.Publisher -eq 'Josan GmbH' -and $k.DisplayVersion -eq '1.0.0') ($k | Out-String)
  Pruefe 'installation : desinstallation declaree' ($k -and $k.UninstallString -like '*--deinstallieren*') ''

  # 2. empreinte fausse : refus
  $code = Starte $prog @('--testwurzel', $wurzel, '--nicht-starten', '--info-url', "http://127.0.0.1:$port/falsch.json")
  Pruefe 'empreinte fausse : programme inchange' ((Get-Item $prog).VersionInfo.FileVersion -eq '1.0.0.0') (Get-Item $prog).VersionInfo.FileVersion
  Pruefe 'empreinte fausse : aucun fichier neu restant' (-not (Test-Path ($prog + '.neu'))) ''

  # 3. bonne empreinte : échange pendant que le programme tourne
  $code = Starte $prog @('--testwurzel', $wurzel, '--nicht-starten', '--info-url', "http://127.0.0.1:$port/gut.json")
  Pruefe 'mise a jour : programme remplace par la 9.9.9' ((Get-Item $prog).VersionInfo.FileVersion -eq '9.9.9.0') (Get-Item $prog).VersionInfo.FileVersion
  Pruefe 'mise a jour : empreinte du programme pose' ((Get-FileHash $prog -Algorithm SHA256).Hash.ToLowerInvariant() -eq $sha) ''
  Pruefe 'mise a jour : entree Apps en 9.9.9' ((Get-ItemProperty $schluessel).DisplayVersion -eq '9.9.9') ''
  Pruefe 'mise a jour : ancien programme mis de cote' ((Get-ChildItem (Split-Path $prog) -Filter '*.alt').Count -ge 1) ''

  # 4. le démarrage suivant fait le ménage (et ne redescend pas de version)
  $code = Starte $prog @('--testwurzel', $wurzel, '--nicht-starten', '--info-url', "http://127.0.0.1:$port/gut.json")
  Pruefe 'demarrage suivant : ancien programme efface' ((Get-ChildItem (Split-Path $prog) -Filter '*.alt').Count -eq 0) ''
  Pruefe 'demarrage suivant : toujours 9.9.9' ((Get-Item $prog).VersionInfo.FileVersion -eq '9.9.9.0') ''

  # 5. désinstallation
  $code = Starte $prog @('--testwurzel', $wurzel, '--deinstallieren', '--still')
  Start-Sleep -Seconds 4
  Pruefe 'desinstallation : raccourcis retires' ((-not (Test-Path $lnkStart)) -and (-not (Test-Path $lnkDesk))) ''
  Pruefe 'desinstallation : entree Apps retiree' (-not (Test-Path $schluessel)) ''
  Pruefe 'desinstallation : dossier du programme efface' (-not (Test-Path (Split-Path $prog))) ''
}
finally {
  if ($node -and -not $node.HasExited) { Stop-Process -Id $node.Id -Force }
  Remove-Item 'HKCU:\Software\JosanCockpitTest' -Recurse -Force -ErrorAction SilentlyContinue
  Remove-Item $wurzel -Recurse -Force -ErrorAction SilentlyContinue
}
if ($fehler) { Write-Host "$fehler controle(s) rouge(s)"; exit 1 }
Write-Host 'banc vert'
exit 0
