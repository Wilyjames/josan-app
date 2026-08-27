# ============================================================
#  V10 - ARRETER LE MOTEUR proprement : poser le STOP (la serie et la
#  ronde se couchent seules et le disent), et au besoin abattre les
#  processus encore vivants. -Reprendre retire le STOP.
#  La tache planifiee RESTE installee : elle se couche sur STOP a
#  chaque tir (c'est le dessin) ; sa suppression est un geste admin.
#  Usage :
#    powershell -File scripts/v10/moteur/stop-moteur.ps1            (arret doux)
#    powershell -File scripts/v10/moteur/stop-moteur.ps1 -Hart      (arret + kill)
#    powershell -File scripts/v10/moteur/stop-moteur.ps1 -Reprendre (relance)
# ============================================================
param([switch]$Hart, [switch]$Reprendre)
$Maison = Join-Path $env:LOCALAPPDATA "JosanV10"
$Stop = Join-Path $Maison "STOP"

if ($Reprendre) {
  Remove-Item $Stop -Force -ErrorAction SilentlyContinue
  Write-Host "STOP retire - la tache planifiee relevera la serie dans les 5 minutes."
  exit 0
}

New-Item -ItemType Directory -Force $Maison | Out-Null
Set-Content -Path $Stop -Value ("pose le " + (Get-Date -Format o)) -Encoding utf8
Write-Host "STOP pose - la serie et la ronde se couchent a leur prochain battement."

if ($Hart) {
  $rp = Join-Path $Maison "ronde.pid"
  if (Test-Path $rp) {
    $ppid = Get-Content $rp -ErrorAction SilentlyContinue
    if ($ppid) { & taskkill /PID $ppid /T /F 2>$null | Out-Null; Write-Host "Ronde abattue (pid $ppid)." }
  }
  Write-Host "Les workers en cours finissent ou meurent a leur timeout ; le STOP empeche toute releve."
}
