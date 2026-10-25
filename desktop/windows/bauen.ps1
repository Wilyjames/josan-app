# =============================================================================
#  COMPILE LE PROGRAMME WINDOWS ET TIENT LE MANIFESTE DES TÉLÉCHARGEMENTS.
#
#    powershell -ExecutionPolicy Bypass -File desktop/windows/bauen.ps1
#
#  1. l'icône (josan-cockpit.ico + kachel-256.png) à partir du logo couleur
#     officiel, seulement si elle manque ou si -IconNeu est demandé ;
#  2. JosanCockpit-Setup.exe avec csc.exe du .NET Framework 4, présent sur
#     tout Windows 10 et 11 : rien à installer pour compiler ;
#  3. public/download/versionen.json : version, taille et empreinte SHA-256
#     de CHAQUE fichier proposé au téléchargement. Le programme Windows s'y
#     fie pour se mettre à jour : une empreinte fausse, et il refuse l'échange.
#
#  Monter la version : la constante VERSION de JosanCockpit.cs, et elle seule.
#  Nouvel APK Android : le copier en public/download/JosanCockpit.apk et
#  relancer ce script avec -AndroidVersion <versionName du twa-manifest>.
# =============================================================================
param(
  [switch]$IconNeu,
  [string]$AndroidVersion = '2'
)
$ErrorActionPreference = 'Stop'
$hier = $PSScriptRoot
$repo = (Resolve-Path (Join-Path $hier '..\..')).Path
$ico = Join-Path $hier 'josan-cockpit.ico'
$kachel = Join-Path $hier 'kachel-256.png'
$logo = Join-Path $repo 'docs\handbuch\installation\logo-farbe.png'
$dl = Join-Path $repo 'public\download'

Add-Type -AssemblyName System.Drawing

function Neue-Kachel([int]$s, [System.Drawing.Image]$bild, [System.Drawing.RectangleF]$quelle, [double]$anteil) {
  $bmp = New-Object System.Drawing.Bitmap($s, $s, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.Clear([System.Drawing.Color]::Transparent)
  # Tuile blanche aux coins arrondis, filet marine à peine visible : l'icône
  # se détache sur une barre des tâches sombre comme sur un Bureau clair.
  $rand = [Math]::Max(0.5, $s * 0.035)
  $w = $s - 2 * $rand
  $d = 2 * ($w * 0.22)
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $p.AddArc([single]$rand, [single]$rand, [single]$d, [single]$d, 180, 90)
  $p.AddArc([single]($rand + $w - $d), [single]$rand, [single]$d, [single]$d, 270, 90)
  $p.AddArc([single]($rand + $w - $d), [single]($rand + $w - $d), [single]$d, [single]$d, 0, 90)
  $p.AddArc([single]$rand, [single]($rand + $w - $d), [single]$d, [single]$d, 90, 90)
  $p.CloseFigure()
  $g.FillPath([System.Drawing.Brushes]::White, $p)
  $stift = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(46, 10, 21, 35), [single][Math]::Max(1.0, $s / 128.0))
  $g.DrawPath($stift, $p)
  $zw = $w * $anteil
  $zh = $zw * $quelle.Height / $quelle.Width
  $ziel = New-Object System.Drawing.RectangleF([single](($s - $zw) / 2), [single](($s - $zh) / 2), [single]$zw, [single]$zh)
  $g.DrawImage($bild, $ziel, $quelle, [System.Drawing.GraphicsUnit]::Pixel)
  $stift.Dispose(); $p.Dispose(); $g.Dispose()
  return $bmp
}

if ($IconNeu -or -not (Test-Path $ico) -or -not (Test-Path $kachel)) {
  $bild = [System.Drawing.Image]::FromFile($logo)
  $ganz = New-Object System.Drawing.RectangleF(0, 0, $bild.Width, $bild.Height)
  # En dessous de 40 px, le texte du logo n'est plus lisible : on ne garde que
  # le train, qui reste reconnaissable jusqu'à 16 px.
  $zug = New-Object System.Drawing.RectangleF(60, 100, 530, 190)
  $groessen = 16, 20, 24, 32, 40, 48, 64, 96, 128, 256
  $pngs = New-Object System.Collections.Generic.List[byte[]]
  foreach ($s in $groessen) {
    if ($s -le 32) { $k = Neue-Kachel $s $bild $zug 0.92 } else { $k = Neue-Kachel $s $bild $ganz 0.88 }
    if ($s -eq 256) { $k.Save($kachel, [System.Drawing.Imaging.ImageFormat]::Png) }
    $m = New-Object System.IO.MemoryStream
    $k.Save($m, [System.Drawing.Imaging.ImageFormat]::Png)
    $pngs.Add($m.ToArray())
    $k.Dispose()
  }
  $bild.Dispose()
  # Conteneur ICO : en-tête, un répertoire de 16 octets par taille, puis les PNG.
  $ms = New-Object System.IO.MemoryStream
  $bw = New-Object System.IO.BinaryWriter($ms)
  $bw.Write([UInt16]0); $bw.Write([UInt16]1); $bw.Write([UInt16]$groessen.Count)
  $offset = 6 + 16 * $groessen.Count
  for ($i = 0; $i -lt $groessen.Count; $i++) {
    $s = $groessen[$i]
    $b = if ($s -ge 256) { 0 } else { $s }
    $bw.Write([byte]$b); $bw.Write([byte]$b); $bw.Write([byte]0); $bw.Write([byte]0)
    $bw.Write([UInt16]1); $bw.Write([UInt16]32)
    $bw.Write([UInt32]$pngs[$i].Length); $bw.Write([UInt32]$offset)
    $offset += $pngs[$i].Length
  }
  foreach ($p in $pngs) { $bw.Write($p) }
  $bw.Flush()
  [IO.File]::WriteAllBytes($ico, $ms.ToArray())
  Write-Host "icone  $ico ($([Math]::Round((Get-Item $ico).Length / 1KB)) Ko)"
}

# --- Compilation ------------------------------------------------------------
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $csc)) { $csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe' }
$bau = Join-Path $env:TEMP ('josan-cockpit-bau-' + [guid]::NewGuid().ToString('n'))
New-Item -ItemType Directory -Force $bau | Out-Null
$exe = Join-Path $bau 'JosanCockpit-Setup.exe'
$quelle = Join-Path $hier 'JosanCockpit.cs'
& $csc /nologo /target:winexe /platform:anycpu /optimize+ /codepage:65001 "/out:$exe" "/win32icon:$ico" "/win32manifest:$(Join-Path $hier 'app.manifest')" "/resource:$kachel,kachel.png" /r:System.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll /r:System.Web.Extensions.dll $quelle
if ($LASTEXITCODE -ne 0) { throw "csc a echoue (code $LASTEXITCODE)" }

$text = [IO.File]::ReadAllText($quelle)
$version = [regex]::Match($text, 'public const string VERSION = "([0-9]+\.[0-9]+\.[0-9]+)"').Groups[1].Value
if (-not $version) { throw 'VERSION introuvable dans JosanCockpit.cs' }

New-Item -ItemType Directory -Force $dl | Out-Null
Copy-Item $exe (Join-Path $dl 'JosanCockpit-Setup.exe') -Force
Remove-Item $bau -Recurse -Force

# --- Manifeste des téléchargements ------------------------------------------
function Eintrag($datei, $version, $extra) {
  $pfad = Join-Path $dl $datei
  if (-not (Test-Path $pfad)) { throw "$datei manque dans public/download" }
  $e = [ordered]@{
    version = $version
    datei   = "/download/$datei"
    groesse = (Get-Item $pfad).Length
    sha256  = (Get-FileHash $pfad -Algorithm SHA256).Hash.ToLowerInvariant()
  }
  foreach ($k in $extra.Keys) { $e[$k] = $extra[$k] }
  return $e
}
$manifest = [ordered]@{
  windows = Eintrag 'JosanCockpit-Setup.exe' $version ([ordered]@{ system = 'Windows 10, Windows 11' })
  android = Eintrag 'JosanCockpit.apk' $AndroidVersion ([ordered]@{ paket = 'de.josan_cockpit.twa'; system = 'Android 5 oder neuer' })
  stand   = (Get-Date -Format 'yyyy-MM-dd')
}
$json = $manifest | ConvertTo-Json -Depth 4
[IO.File]::WriteAllText((Join-Path $dl 'versionen.json'), $json + "`n", (New-Object Text.UTF8Encoding $false))
Write-Host "exe    public/download/JosanCockpit-Setup.exe  v$version  $($manifest.windows.groesse) octets  $($manifest.windows.sha256)"
Write-Host "apk    public/download/JosanCockpit.apk        v$AndroidVersion  $($manifest.android.groesse) octets  $($manifest.android.sha256)"
