# ============================================================
#  V10 - RECHARGE UNIQUE DES CORRECTIFS DU 28.08, HORS SESSION CLAUDE.
#  Tache planifiee Windows autonome : attend la fin du tick n370 en
#  cours (ou un plafond de securite), puis pose STOP, attend l extinction
#  propre de la serie, nettoie les mesureurs orphelins d ancien code
#  (au cas ou : c est justement le trou qu on corrige), retire STOP, et
#  redemarre la tache. Se desinstalle elle-meme a la fin.
# ============================================================
$Maison = "C:\Users\wilfr\JosanV10"
$Journal = Join-Path $Maison "recharge-correctifs.log"
$Log = { param($m) $z = "{0} {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $m; Add-Content -Path $Journal -Value $z -Encoding utf8 }

& $Log "demarrage - attente de la fin du tick en cours (plafond 85 min)"

$avant = (Get-Content "$Maison\serie.log" -ErrorAction SilentlyContinue | Select-String "TICK fini" | Measure-Object).Count
$limite = (Get-Date).AddMinutes(85)
while ((Get-Date) -lt $limite) {
  $apres = (Get-Content "$Maison\serie.log" -ErrorAction SilentlyContinue | Select-String "TICK fini" | Measure-Object).Count
  if ($apres -gt $avant) { & $Log "tick termine, on continue"; break }
  Start-Sleep -Seconds 20
}

Set-Content -Path "$Maison\STOP" -Value "rechargement autonome des correctifs (tache Windows, hors session Claude)" -Encoding utf8
& $Log "STOP pose"

$fin = (Get-Date).AddMinutes(3)
while ((Get-Date) -lt $fin) {
  $vivante = @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -match "serie\.ps1" -and $_.CommandLine -notmatch "Get-CimInstance" })
  if (-not $vivante) { break }
  Start-Sleep -Seconds 5
}
& $Log "serie couchee (ou plafond de 3 min atteint)"

# Le trou qu'on corrige justement : l'ancienne serie ne tuait pas ses
# mesureurs sur STOP. On nettoie a la main, une derniere fois.
foreach ($f in Get-ChildItem "$Maison\pool" -Filter *.json -ErrorAction SilentlyContinue) {
  try { $w = Get-Content $f.FullName -Raw | ConvertFrom-Json } catch { Remove-Item $f.FullName -Force -EA 0; continue }
  if (Get-Process -Id $w.pid -ErrorAction SilentlyContinue) {
    & taskkill /PID $w.pid /T /F 2>$null | Out-Null
    & $Log "mesureur $($w.revier) abattu (ancien code)"
  }
  Remove-Item $f.FullName -Force -EA 0
}

Remove-Item "$Maison\STOP" -Force -ErrorAction SilentlyContinue
Start-ScheduledTask -TaskName "Josan Moteur v10"
& $Log "STOP retire, tache relancee avec le code a jour"

Start-Sleep -Seconds 15
Unregister-ScheduledTask -TaskName "Josan Recharge Correctifs" -Confirm:$false -ErrorAction SilentlyContinue
& $Log "tache one-shot desinstallee - fini"
