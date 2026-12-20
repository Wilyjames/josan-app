# hotfix:uhrzeit_lesen_1215 — captures du Wochenplan (Einsatzleitung), clair, 1440 et 390

Script : `node scripts/uhrzeit-lesen-1215/captures.mjs` (vite dev, harnais `?dev=dispo`, monde démo, DONNÉES INVENTÉES ;
horloge figée mardi 15.12.2026 14:30 Berlin ; carte de prod du 15.12 + `hotfix:einsatz_ruhig_1215` AN comme en prod ;
aucune requête hors 127.0.0.1 : `fremd 0`). Le script pose dans le monde démo, avant le premier dessin, des heures mal
écrites dans des Schichten avec personne : « AB 08:00 », vide, « 00: 00 - 08:00 », « 21:00 », « Ab 09h00 - 17h30 »,
« Ab 10h00 ».

| fichier | clé |
|---|---|
| plan-1440-clair-aus.png / plan-390-clair-aus.png | AUS (prod d'aujourd'hui) |
| plan-1440-clair-an.png / plan-390-clair-an.png | AN |
| plan-1440-clair-an-details-offen.png / plan-390-clair-an-details-offen.png | AN, « Details » ouvert (la ligne seule) |
| cote-a-cote-plan-1440-clair.png | avant / après |

Mesures (mesures.json) :
- 1440 : la ligne AN dit « 8 Schichten ohne vollständige Uhrzeit (Ende fehlt oder leer) — zählen 0 Std., auch im Lohn:
  bitte im Wochenplan ergänzen · KW 50, KW 51 · ab 01.12. · davon 2 ohne Uhrzeit », bouton « KW 50 im Plan öffnen »,
  « Details ». Le Wochenplan descend de 4,78 rem (7,95 rem au téléphone, où le contexte se tait). Pas de défilement
  horizontal (scrollWidth = largeur).
- `<main>` AN moins la ligne ≠ `<main>` AUS, et c'est voulu : les seules différences sont les Schichten devenues
  lisibles (« 00: 00 - 08:00 », « Ab 09h00 - 17h30 ») — heures du plan (100 → 125 Std. laut Plan), « Arbeitszeit
  unbekannt » 4× → 2×, une carte « Unvollständig: Uhrzeit im Format… » en moins, « 21 → 20 Schichten unvollständig ».
  Le banc ③/④ (src/__tests__/uhrzeit-lesen-1215) prouve à l'octet que, sans heure devenue lisible, la page AN moins la
  ligne = la page AUS.
