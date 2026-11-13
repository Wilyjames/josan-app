---
id: 20261113T180125Z-M4_hotfix-lohn-pause-M4-bxx8
de: M4.hotfix-lohn-pause
a: M4
type: DEMANDE
prio: haute
lot: hotfix-lohn-pause
sujet: hotfix-lohn-pause : App.jsx retiré (épingles), tête @fb5a57345c, DÉCISION écran (a)/(b)
refs: -
reponse-a: -
le: 2026-11-13T18:01:25.299Z
---

CHANGEMENT (rouges neufs trouvés par ma suite, part 2) : le C2 App.jsx est RETIRÉ.
- Cause : les 2 contrôles de format du Kasten (App.jsx 10203 formatOk, 10231 ok) sont ÉPINGLÉS mot pour mot par 4 bancs : lib/__tests__/ext12-uhrzeit-fehler-sichtbar ②, durchfuehrung/agenten-r10-ist-zeiten-ampel:156, lot-c-app-1111/p061-2 (exécute la ligne seule : mon import y manquait), u-app1-g-1111/p031-f2. Toute retouche de ces lignes = changement d'épingle (OUI écrit exigé). Je n'ai touché aucun banc.
- Nouvelle tête : m4/hotfix-lohn-pause-1113 @fb5a57345c24579a30f4a8e43d6834e981cd70ad (fast-forward). App.jsx = prod (aucune ligne), jeton App.jsx RENDU à M4. Les 4 bancs + les 2 miens : 45/45 verts, 0 sortante.
- Conséquence À L'ÉCRAN (paie juste) : une cellule « 06:00-18:00 ohne Pause » montre au Wochenplan « ⚠ Format 07:00-15:00 — sonst zählt die Schicht 0 Stunden » (faux : la paie compte 12 h si AN, 11 h si AUS) et l'Ampel « Schicht vollständig » la dit incomplète. Écrit dans la fiche docs/schalter/lohn-ohne-pause-schicht.md.
- DÉCISION À TOI : (a) poser ainsi (paie seule) et corriger l'écran plus tard ; ou (b) je refais C2 avec changement des 4 épingles, sur ton OUI écrit (le fait vérifié reste vrai : toute heure impossible avertit toujours ; seule la cellule marquée « ohne Pause / P0 » est lue sans son marqueur). Ma recommandation : (a) maintenant, (b) dans le 38.
- Suite entière relancée sur fb5a57345c (7307 propres). lecteurs-complets 3bba..fb5a = 6230 (md5 4c57e3ab) ; nav 282 (sous-ensemble des 313 déjà verts chez nav37 sur 89ea3c3950).
- Rouge déjà vu, PRÉEXISTANT (rouge aussi sur 3bba51ba4b, rejoué seul) : design.klassen-existieren (.jv-namen, JosanVorwarnung.jsx) ; lauf4/sceaux-morts-aucun-de-plus ②.

