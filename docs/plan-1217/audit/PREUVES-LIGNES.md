# C2-PREUVES-LIGNES (I53) — preuves fichier:ligne recalées

Base : `reprise/c2-integration-1219` @fb60f911a4 + `reprise/c2-audit-revue-1219` @3d5b0e770f (rapport `AUDIT-REVUE-1219.md`).
Seules les références fichier:ligne ont changé. Le texte des règles et les verdicts restent tels quels. Aucun code source n'a été touché.
Banc : `src/modules/v2/auditreste/__tests__/preuves-lignes-1219.test.js`, 33 tests verts en UTC et à Berlin. Il vérifie que la référence est dans le rapport, que le fichier et la ligne existent, que la ligne contient le motif attendu, et que l'ancienne référence a disparu.

## Corrigées (les 16 de la revue, plus les 4 lignes §08.5 qu'elle cite à part)

| Rapport:ligne | Exigence | Ancienne preuve | Preuve recalée | Motif vérifié |
|---|---|---|---|---|
| AUDIT-08:73 | 8.5 options 30/90 j | `strategie.js:81-132` (fichier de 69 l.) | `strategie.js:18-20`, `:46-69` | `OPTION_ARTEN`, `strategieVergleich` |
| AUDIT-08:74 | 8.5 date de disponibilité | `strategie.js:88` | `:25`, `:64` | `o.verfuegbarAb`, « ab ${o.verfuegbarAb} » |
| AUDIT-08:75 | 8.5 recrutement jamais confirmé | `:94`, `:124` | `:31`, `:61` | `bestaetigt: false, fiktiv: true` |
| AUDIT-08:76 | 8.5 besoin collectif | `:94`, `:125` | `:31`, `:62` | `anonym`, « keine Einzelperson » |
| AUDIT-14-15:54 | 14.3 n° 1 droits | `ausfuehren.js:142 → tore.js:107-108` | `ausfuehren.js:69 → tore.js:95, :109` | `torPruefen`, `recht !== true` |
| AUDIT-14-15:58 | 14.3 n° 5 portes | `ausfuehren.js:92-155` (fichier de 92 l.) | `:35-36, :71-77` | `haende`, `haende[op.geste]` |
| AUDIT-14-15:59 | 14.3 appel sans réponse | `:116-125` | `:11-12, :46-51` | `nachsehen`, « ein Mensch prüft » |
| AUDIT-14-15:65 | 14.4 reprise partielle | `wiederaufnahme.js:183-188, :203-219` (fichier de 74 l.) | `:19, :38-53` | « Anderes Bett », `teilStand`, `ausgesetzt` |
| AUDIT-14-15:66 | 14.4 renoncement | `:230-239` | `:65-74` | `verzichten` |
| AUDIT-14-15:67 | 14.4 annulation | `:191-196` | `:26-31` | `wasRueckgaengig` |
| AUDIT-18-20:53 | R06 | `sechs-versuche.test.js:124` | `:126` | describe « (R06, R42–R43) » |
| AUDIT-18-20:85 | R38 | `:76` | `:78` | « ② L0 R38 » |
| AUDIT-18-20:86 | R39 | `:56`, `:85` | `:57`, `:87` | describe « (R01, R37–R39) », « ② L0 R39 » |
| AUDIT-18-20:87 | R40 | `:99` | `:101` | describe « (R40–R41) » |
| AUDIT-18-20:88 | R41 | `:99` | `:101` | idem |
| AUDIT-18-20:91 | R44 | `:156` | `:158` | describe « (R10, R44–R45) » |
| AUDIT-18-20:92 | R45 | `:156`, `:175` | `:158`, `:177` | « ② L0 R45 » |
| AUDIT-18-20:93 | R46 | `:188`, `:203` | `:190`, `:205` | describe « (R46–R47) », « ② L0 R46 » |
| AUDIT-18-20:94 | R47 | `:188`, `:210` | `:190`, `:212` | « ② L0 R47 » |
| AUDIT-18-20:102 | R55 | `zeit.test.js:197` | `:201` | « 13.5 / R55 » |

Le décalage réel dans `sechs-versuche.test.js` est de +1 avant la ligne 72 et de +2 après (deux lignes ajoutées par C2-CITATIONS 380c901d96), et non de « +2 à +4 ». Chaque preuve garde la même cible : le `describe` reste le `describe`, le `it` reste le `it`.

## À revoir

Aucune. Pour les 16 preuves, le code qui soutient la règle est toujours présent.

## Hors des 16 : autres références périmées, signalées et non corrigées (hors périmètre du lot)

| Rapport:ligne | Référence | Constat |
|---|---|---|
| AUDIT-08:55 | `strategie.js:122` | le fichier a 69 lignes (le coût se trouve en `:59`) |
| AUDIT-14-15:57 | `wiederaufnahme.js:203-219` (verdict MANQUE → corrigé) | le fichier a 74 lignes (`teilStand` va de `:38` à `:54`) |
| AUDIT-18-20:48 et :84 | R01, R37 : `sechs-versuche.test.js:56`, `:72` | décalées de +1 (`:57`, `:73`) |
| AUDIT-13:11, :34, :54 | `zeit.test.js:163-207`, `:168`, `:197` | même décalage que R55 (C2-CITATIONS a ajouté 10 lignes) |
