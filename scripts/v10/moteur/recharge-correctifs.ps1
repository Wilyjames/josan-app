# ============================================================
#  V10 - RECHARGE UNIQUE DES CORRECTIFS DU 28.08, HORS SESSION CLAUDE.
#  Tache planifiee Windows autonome : attend la fin du tick n370 en
#  cours (ou un plafond de securite), puis pose STOP, attend l extinction
#  propre de la serie, nettoie les mesureurs orphelins d ancien code
#  (au cas ou : c est justement le trou qu on corrige), retire STOP, et
#  redemarre la tache. Se desinstalle elle-meme a la fin.
#
#  ETAT AU 03.09.2026 - CE ONE-SHOT A DEJA ETE CONSOMME. Il s'est
#  desinstalle lui-meme le 28.08 ; la tache "Josan Recharge Correctifs"
#  n'existe plus. Le fichier reste comme MODELE de la seule facon sure
#  de recharger le moteur hors session : rejouable tel quel apres un
#  Register-ScheduledTask sous ce nom. L'en-tete ne s'efface pas, il
#  dit ou en est le monde.
# ============================================================
$Maison = Join-Path $env:USERPROFILE "JosanV10"
$Journal = Join-Path $Maison "recharge-correctifs.log"
$Stop = Join-Path $Maison "STOP"
# 03.09.2026 - la signature : ce STOP est LE NOTRE. Sans elle, la fin
# du script retirait n'importe quel STOP - y compris celui que le propriétaire
# aurait pose entre-temps pour coucher le moteur volontairement. On ne
# releve que le drapeau qu'on a plante soi-meme.
$Signature = "recharge autonome des correctifs (tache Windows, hors session Claude)"
$Log = { param($m) $z = "{0} {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $m; Add-Content -Path $Journal -Value $z -Encoding utf8 }

& $Log "demarrage - attente de la fin du tick en cours (plafond 85 min)"

# 03.09.2026 - le compteur de ticks lisait serie.log EN ENTIER toutes
# les 20 secondes. Le journal du moteur passe le mega-octet en quelques
# jours : 250 lectures completes pour un seul chiffre, et un compteur
# qui ralentit a mesure que le moteur vit. On ne lit que la queue - un
# tick fini y est forcement, on l'attend a partir de MAINTENANT.
function TicksFinis {
  $j = Join-Path $Maison "serie.log"
  if (-not (Test-Path $j)) { return 0 }
  return @(Get-Content $j -Tail 400 -ErrorAction SilentlyContinue | Select-String "TICK fini").Count
}

$avant = TicksFinis
$limite = (Get-Date).AddMinutes(85)
while ((Get-Date) -lt $limite) {
  if ((TicksFinis) -gt $avant) { & $Log "tick termine, on continue"; break }
  Start-Sleep -Seconds 20
}

# 03.09.2026 - LE SOL SE REND TOUJOURS. Le STOP etait pose ici et
# retire quarante lignes plus bas, sans filet : la moindre erreur entre
# les deux (pool illisible, taskkill absent, Start-ScheduledTask qui
# jette) laissait le drapeau plante et le moteur COUCHE pour la nuit,
# sans que personne ne l'apprenne avant le matin. Tout ce qui suit vit
# desormais dans un try, et le finally rend le sol.
Set-Content -Path $Stop -Value $Signature -Encoding utf8
& $Log "STOP pose"

try {
  $fin = (Get-Date).AddMinutes(3)
  while ((Get-Date) -lt $fin) {
    $vivante = @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -match "serie\.ps1" -and $_.CommandLine -notmatch "Get-CimInstance" })
    if (-not $vivante) { break }
    Start-Sleep -Seconds 5
  }
  & $Log "serie couchee (ou plafond de 3 min atteint)"

  # Le trou qu'on corrige justement : l'ancienne serie ne tuait pas ses
  # mesureurs sur STOP. On nettoie a la main, une derniere fois.
  foreach ($f in Get-ChildItem (Join-Path $Maison "pool") -Filter *.json -ErrorAction SilentlyContinue) {
    $w = $null
    # 03.09.2026 - le catch AVALAIT l'erreur : une boite de pool
    # illisible etait effacee sans un mot, donc le mesureur qu'elle
    # decrivait survivait en orphelin invisible - exactement le defaut
    # que ce script est venu reparer. On dit ce qu'on jette.
    try { $w = Get-Content $f.FullName -Raw -ErrorAction Stop | ConvertFrom-Json }
    catch {
      & $Log "boite de pool illisible, jetee : $($f.Name) - $($_.Exception.Message)"
      Remove-Item $f.FullName -Force -ErrorAction SilentlyContinue
      continue
    }
    # 03.09.2026 - un pid absent devenait Get-Process -Id $null, qui
    # jette ; et un pid recycle par Windows aurait fait abattre un
    # processus innocent. On exige un pid entier ET un processus qui
    # ressemble a un mesureur (node) avant de tirer.
    $pid_ = 0
    if ($w -and $w.pid -and [int]::TryParse([string]$w.pid, [ref]$pid_) -and $pid_ -gt 0) {
      $p = Get-Process -Id $pid_ -ErrorAction SilentlyContinue
      if ($p -and $p.ProcessName -match "node") {
        & taskkill /PID $pid_ /T /F 2>$null | Out-Null
        & $Log "mesureur $($w.revier) (pid $pid_) abattu (ancien code)"
      } elseif ($p) {
        & $Log "pid $pid_ vivant mais ce n'est pas un mesureur ($($p.ProcessName)) - epargne"
      }
    }
    Remove-Item $f.FullName -Force -ErrorAction SilentlyContinue
  }
} finally {
  # 03.09.2026 - on ne retire QUE notre propre STOP (signature), et on
  # le retire meme si tout ce qui precede a echoue.
  if (Test-Path $Stop) {
    $contenu = ""
    try { $contenu = (Get-Content $Stop -Raw -ErrorAction Stop).Trim() } catch { }
    if ($contenu -eq $Signature) {
      Remove-Item $Stop -Force -ErrorAction SilentlyContinue
      & $Log "STOP retire (le notre)"
    } else {
      & $Log "STOP laisse en place : il n'est pas le notre (« $contenu ») - le moteur reste couche, c'est voulu"
    }
  }
  try { Start-ScheduledTask -TaskName "Josan Moteur v10" -ErrorAction Stop; & $Log "tache relancee avec le code a jour" }
  catch { & $Log "ECHEC du redemarrage de la tache : $($_.Exception.Message) - la repetition de 5 min la relevera" }
}

Start-Sleep -Seconds 15
Unregister-ScheduledTask -TaskName "Josan Recharge Correctifs" -Confirm:$false -ErrorAction SilentlyContinue
& $Log "tache one-shot desinstallee - fini"
