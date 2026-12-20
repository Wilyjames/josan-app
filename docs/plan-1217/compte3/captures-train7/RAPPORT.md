# Captures du train 7 — profil chefin, 1440 et 390 (ordre n°110, 20.12.2026)

Code : prod `d427e8be69`, **rendu local** (jamais le site de prod) ; toute requête réseau est coupée et comptée (0).
Données **inventées** : les mondes de banc (copie V2, bandeau « alle Daten erfunden ») ; aucune base lue.
Script : `scripts/c3-train7-captures-1220/captures.test.jsx`. Il reprend tel quel la scène du banc
`src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx` et lui ajoute Dossier et Assistent. Lancé par
`scripts/paie-tout-lancer.sh` (mode tout, autorisé par C3 sous les ordres n°80-82) : le code de paie est seulement assemblé,
jamais lu ni modifié par la fenêtre. Outil copié dans l'arbre de travail, non commité.

Carte des clés : les clés « an » de la prod (`CLES-PROD-1330.tsv`) + les clés des fiches arrivées avec le train 7
(`af681c95c5..d427e8be69`). En sont retirés les écrans qui restent OFF par décision (Krise, Vergleich, Szenarien, Steuerung,
Modi, Stadt), Projekte, events_factures, fristen_fragil, Ergebnis, ainsi que `concept:v2_echte_daten_1217`, pour que la copie
inventée s'affiche.

| Écran | 1440 | 390 |
|---|---|---|
| Lage (V2LageKopf) | lage-chefin-1440.png | lage-chefin-390.png |
| Zeit (Wochenplan V2 + Zeit) | wochenplan-chefin-1440.png | wochenplan-chefin-390.png |
| Dossier (V2Dossier) | dossier-chefin-1440.png | dossier-chefin-390.png |
| Assistent (AssistentFrage, question « Sollen wir die neue Baustelle annehmen? ») | assistent-chefin-1440.png | assistent-chefin-390.png |

Contrôle avant écriture, sur le texte de chaque écran : 5/5 verts. Aucun « € », aucun motif d'absence, aucun
« undefined/NaN/[object », aucune erreur de page, aucune requête réseau. Les seuls noms sont ceux du monde de banc
(« Mitarbeiter X », « Baustelle A/B », « R-A »). L'Assistent cite des titres de sections des Handbücher : aucun montant.

Constats sur le code de la prod (rien n'a été corrigé ici) :
- `src/modules/v2/ansicht/zeitluecken1220/WissenAm.jsx:13` : titre en français « Passé: damals gewusst, heute bekannt »,
  sous `concept:v2_wissen_am_1220` (an). Cette carte n'apparaît qu'avec les données réelles : elle ne figure donc pas
  sur ces captures.
- Zeit · « Liste zur Bezugszeit » : « 1 Zeilen zur Bezugszeit » (pluriel avec 1).
