# ============================================================
#  V10 - UMZUG UNIQUE (27.08) : execute par une tache planifiee REELLE,
#  hors virtualisation MSIX. Archive l'ancienne maison AppData dans la
#  nouvelle maison USERPROFILE, et prouve le monde partage en repondant
#  au marqueur pose par Claude. Se supprime par son appelant apres.
#
#  ETAT AU 03.09.2026 - CE ONE-SHOT A DEJA ETE CONSOMME le 27.08 : la
#  maison vit depuis sous %USERPROFILE%\JosanV10 (serie.ps1, ronde.mjs
#  et install-moteur.ps1 n'y touchent plus qu'a cet endroit), et
#  l'archive appdata est posee. Le fichier reste comme PREUVE des deux
#  mondes MSIX et comme modele du geste : rejoue, il ne fait plus rien
#  ( « rien a archiver » ) et se contente de redire l'etat. L'en-tete
#  ne s'efface pas, il dit ou en est le monde.
# ============================================================
$alt = Join-Path $env:LOCALAPPDATA "JosanV10"
$neu = Join-Path $env:USERPROFILE "JosanV10"
New-Item -ItemType Directory -Force $neu | Out-Null

$marker = Join-Path $neu "BANC-MONDE-claude.txt"
$vu = "ABSENT"
# 03.09.2026 - la lecture du marqueur n'avait pas de filet : un fichier
# verrouille par l'ecriture d'en face jetait, et le rapport n'etait
# jamais ecrit - donc l'appelant ne savait meme pas que le geste avait
# eu lieu. On nomme l'echec au lieu de mourir.
if (Test-Path $marker) {
  try { $vu = (Get-Content $marker -Raw -ErrorAction Stop).Trim() }
  catch { $vu = "ILLISIBLE ($($_.Exception.Message))" }
}

$archiv = Join-Path $neu "archiv-maison-appdata"
$fait = "rien a archiver"
if (Test-Path $alt) {
  if (Test-Path $archiv) { $fait = "archive deja presente, appdata laissee" }
  else {
    # 03.09.2026 - le Move-Item etait nu : un seul fichier tenu ouvert
    # (le serie.log de l'autre monde) laissait un demenagement A MOITIE
    # FAIT, sans un mot, et l'ancienne maison restait la a moitie
    # vidangee. On attrape, et on compte APRES coup, une seule fois.
    try {
      Move-Item $alt $archiv -Force -ErrorAction Stop
      $n = @(Get-ChildItem $archiv -Recurse -File -ErrorAction SilentlyContinue).Count
      $fait = "archivee ($n fichiers)"
    } catch {
      $fait = "ECHEC de l'archivage : $($_.Exception.Message)"
    }
  }
}

$texte = "tache reelle {0} ; marker claude vu: {1} ; maison appdata: {2}" -f (Get-Date -Format o), $vu, $fait
Set-Content (Join-Path $neu "BANC-MONDE-reel.txt") $texte -Encoding utf8

# 03.09.2026 - K-0997 : le depot etait une chaine EN DUR, et le rapport
# tombait a la racine du depot. Deux defauts d'un coup : depuis une
# copie du depot posee ailleurs on ecrivait dans l'AUTRE, et un chemin
# qui n'existe pas aurait fabrique un dossier fantome a la racine -
# exactement ce qui avait donne R08\ et UserswilfrJosanV10profil\. Le
# script sait ou il est ( <depot>\scripts\v10\moteur ), il remonte, et
# il n'ecrit dans le depot QUE si le depot est reellement la.
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..") -ErrorAction SilentlyContinue)
if ($repo -and (Test-Path (Join-Path $repo.Path "package.json"))) {
  Set-Content (Join-Path $repo.Path "UMZUG-RAPPORT.tmp.txt") $texte -Encoding utf8
} else {
  Set-Content (Join-Path $neu "UMZUG-RAPPORT.tmp.txt") $texte -Encoding utf8
}
