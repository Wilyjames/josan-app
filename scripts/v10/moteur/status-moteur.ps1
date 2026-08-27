# ============================================================
#  V10 - L'ETAT DU MOTEUR, en une page : la serie, la ronde, les
#  ecluses, les dernieres lignes des journaux, les constats ouverts.
#  Usage : powershell -File scripts/v10/moteur/status-moteur.ps1
# ============================================================
param([string]$Repo = "C:\Users\wilfr\josan-app")
$Maison = Join-Path $env:LOCALAPPDATA "JosanV10"

Write-Host "=== JOSAN MOTEUR V10 - ETAT ==="
Write-Host ("STOP : " + $(if (Test-Path (Join-Path $Maison "STOP")) { "POSE (tout est couche)" } else { "absent (le moteur a le droit de vivre)" }))

foreach ($h in @("serie", "ronde")) {
  $f = Join-Path $Maison "$h.herzschlag"
  if (Test-Path $f) {
    $t = Get-Content $f -Raw
    $age = [math]::Round(((Get-Date) - [datetime]$t).TotalMinutes, 1)
    Write-Host ("{0} : dernier battement il y a {1} min" -f $h.ToUpper(), $age)
  } else { Write-Host ("{0} : aucun battement (jamais demarree ?)" -f $h.ToUpper()) }
}

foreach ($s in @("D", "MESS")) {
  $f = Join-Path $Maison "schleuse\$s.lock"
  if (Test-Path $f) { Write-Host ("ECLUSE {0} : occupee - {1}" -f $s, (Get-Content $f -Raw)) }
  else { Write-Host ("ECLUSE {0} : libre" -f $s) }
}

$kon = Join-Path $Repo "docs\AUTOPILOT\V10\REGISTER\KONSTATE.jsonl"
if (Test-Path $kon) {
  $n = (Get-Content $kon | Measure-Object -Line).Lines
  Write-Host ("REGISTRE des constats : {0} ligne(s)" -f $n)
} else { Write-Host "REGISTRE des constats : vide" }

$tache = Get-ScheduledTask -TaskName "Josan Moteur v10" -ErrorAction SilentlyContinue
Write-Host ("TACHE planifiee : " + $(if ($tache) { $tache.State } else { "non installee (install-moteur.ps1 = geste de Wilfrid)" }))

foreach ($j in @("serie.log", "ronde.log")) {
  $f = Join-Path $Maison $j
  if (Test-Path $f) {
    Write-Host "--- dernieres lignes de $j ---"
    Get-Content $f -Tail 6 | ForEach-Object { Write-Host ("  " + $_) }
  }
}
