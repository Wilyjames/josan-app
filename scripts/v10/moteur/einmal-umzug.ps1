# ============================================================
#  V10 - UMZUG UNIQUE (27.08) : execute par une tache planifiee REELLE,
#  hors virtualisation MSIX. Archive l'ancienne maison AppData dans la
#  nouvelle maison USERPROFILE, et prouve le monde partage en repondant
#  au marqueur pose par Claude. Se supprime par son appelant apres.
# ============================================================
$alt = Join-Path $env:LOCALAPPDATA "JosanV10"
$neu = Join-Path $env:USERPROFILE "JosanV10"
New-Item -ItemType Directory -Force $neu | Out-Null

$marker = Join-Path $neu "BANC-MONDE-claude.txt"
$vu = "ABSENT"
if (Test-Path $marker) { $vu = (Get-Content $marker -Raw).Trim() }

$archiv = Join-Path $neu "archiv-maison-appdata"
$fait = "rien a archiver"
if (Test-Path $alt) {
  if (Test-Path $archiv) { $fait = "archive deja presente, appdata laissee" }
  else { Move-Item $alt $archiv -Force; $fait = "archivee ($((Get-ChildItem $archiv -Recurse -File).Count) fichiers)" }
}

$texte = "tache reelle {0} ; marker claude vu: {1} ; maison appdata: {2}" -f (Get-Date -Format o), $vu, $fait
Set-Content (Join-Path $neu "BANC-MONDE-reel.txt") $texte -Encoding utf8
Set-Content "C:\Users\wilfr\josan-app\UMZUG-RAPPORT.tmp.txt" $texte -Encoding utf8
