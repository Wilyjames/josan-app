# V2-TERRAIN · LOT 1 — concept 10.5 « Terrain et téléphone » (trou T3 de C26)

Branche reprise/v2-terrain-1218 (depuis reprise/pose-1217-k @ 76c59a76b5). Clé **concept:v2_ecran_terrain_1217**, livrée AUS.
Fiche : docs/schalter/concept-v2-ecran-terrain-1217.md. Code : src/modules/v2/ansicht/terrain/**.

## ADAPTATION
| Concept | App aujourd'hui | Ce qu'on fait |
|---|---|---|
| 10.5 / 1.3 : le collaborateur reçoit seulement ce qui le concerne | Confirmation versionnée : bestaetigung/logic.js `statusFuer` (geaendert + aenderungen, neueVersion, uhrzeitAlt), hooks.js `useBestaetigung` | Carte « Was sich für dich geändert hat » sur Heute ; source = useBestaetigung (même requête que le Plan), lecture seule |
| Confirmer / signaler / clarifier / consulter | Boutons du Plan (MaPlan.jsx), ouverts par `q.onSchicht({weekTag, block, tag})` | Chaque Meldung a UNE action qui ouvre la Schicht dans le Plan ; la V2 ne confirme ni n'affecte rien |
| Action hors connexion « en attente d'envoi », jamais verte | File d'écritures lib/storage.js `ausstehendeSchreibungen`, `aufSchreiben` | Meldung « Wartet auf Senden » en tête si une clé conf/conf2 attend ; jamais comptée confirmée |
| Réponse sur une version dépassée (12.3) | `statusFuer` → `offen` + `neueVersion` | Meldung « Neue Fassung » |
| Pas de coûts, pas d'absences des collègues | — | Liste blanche des champs (maModell `nurEigenes`) ; Leitung : motif privé → « Eine Person ist nicht verfügbar », montants retirés |
| Une main, connexion lente, texte + icône | jetons --tp/--st | Cibles ≥ 2.75rem, une colonne, mot + icône à chaque état ; aucune requête de plus |
| Leitung en déplacement | Lage (Leitstand.jsx, GF/Admin), Wochenplan (planHost.jsx, Dispo) ; verdicts `useV2Verdikte` | « Heute auf den Baustellen » : cartes du jour < 48rem, même id ; gestes existants « Schichten prüfen » (Unbestätigt) et « In der Lage / Im Wochenplan » |
| 10.7 états | — | Hors ligne (texte, dernier stand daté), source non lue (« noch nicht vollständig geprüft » + Erneut prüfen), zéro réel |

## Hôtes (voie C22 : ligne existante complétée, aucune ligne ajoutée)
- src/modules/ma-design/MaHeute.jsx : ligne `const held = …` ; import sur la ligne `DeinStandKette` (la garde K2 fixe la ligne MeinZwillingPlatz).
- src/modules/v2/ansicht/V2LageKopf.jsx : ligne `return <Inhalt …/>` + ligne d'import V2Dossier (LOT 2 : Leitstand.jsx rendu à l'octet, exigé par le banc ecrans-echt-1218 de V2-RACCORD ; les cartes de la Lage suivent donc aussi la clé de la Lage).
- src/modules/v2/ansicht/planHost.jsx : ligne du rendu + ligne d'import.
- src/__tests__/design.klassen-existieren.test.js : la feuille terrain/stil.js ajoutée à la ligne des feuilles V2 (même ligne).
AUS : `v2TerrainHeld` / `v2TerrainLeitungDazu` rendent l'élément de l'hôte LUI-MÊME (même objet) → app identique.

## Envoi / notification
Aucun. Pas de proposition : la carte vit dans l'app ; les relances existantes (bestaetigung, cloche) restent seules à notifier.

## Tests
- terrain-1218.test.jsx : 22/22 UTC et Berlin.
- terrain-1218-chromium.test.js : 4/4 UTC et Berlin (390, 768 × clair, sombre ; gestes ; hors ligne simulé par context.setOffline ; 0 requête, 0 erreur).
- Voisins des hôtes : voir etat/V2-TERRAIN.md.
- Build factice : 139 assets (aucun chunk neuf, imports statiques), 0 hôte.

## Limites connues (LOT 2)
- Les jours d'absence accordée ne sont pas retirés de « Antwort erwartet » (MaPlan passe `ausser` depuis woche.js, fichier interdit de lecture) : le hook rend `offene` sans ce filtre. À brancher par l'hôte si la coordination l'accorde.
- Teamleiter/Einsatzleitung : cartes dans le Wochenplan (Dispo) et la Lage ; pas d'autre point d'entrée téléphone.
- src/modules/v2/zeit/__tests__/zeit.test.js « AUS = l'app identique » : ROUGE déjà à la base (design.klassen-existieren cite src/modules/v2/ansicht/stil.js) — trou T1 confié à ROUGES ; mes hôtes importent par chemin relatif (« ../v2/… ») et ne sont pas vus par ce garde : à inscrire dans sa liste d'hôtes admis (MaHeute.jsx, Leitstand.jsx, planHost.jsx).
- Incident de règle : 20 lignes de src/lib/woche.js (schnappschuss) ont été lues par erreur pendant l'exploration ; rien n'en est utilisé ni modifié.

Captures : docs/plan-1217/v2-terrain/captures/ (20 : MA, hors ligne, non lu, réponse locale, Leitung ; 390/768 clair/sombre).
