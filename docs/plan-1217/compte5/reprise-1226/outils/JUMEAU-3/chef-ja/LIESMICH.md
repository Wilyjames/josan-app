# Banc « Chef-Ja »

Rejoue la panne du Chef : l'app, le Zwilling, « Ja » à 12 rappels de Leistungsnachweis, puis 5 minutes. Base inventée, temps réel double, aucun message à personne.

```
BANK_TMP=<dossier> KARTE=<ici>/karte-prod.tsv DIST=<app bâtie avec bank.mjs#appBauen> \
node chef-ja.mjs --baum <arbre de l'app> --breite 390 --cpu 4 --viele 5 --minuten 5 --aus rapport.json
```

- `--grenze 2600` : Mo laissés aux processus de page (cgroup v1, root). Au-delà, le système tue la page, comme un téléphone.
- `--film an`, `--mehr clé,clé`, `--ohne clé,clé` : jouer une réparation clé allumée puis éteinte.
- `--breite 1440 --cpu 1` : ordinateur.

À comparer avant et après : `spitzeMo` par phase, `endeMo` (le repos), `jeMinute` (appels), `summe` (ms d'écran bloqué) sur `sekunden`, « Rahmen stadt.html » dans `ereignis` (ville rebâtie), `auftraege`, `abstuerze`.
Une seule mesure à la fois sur la machine : un banc à côté fausse les temps.
