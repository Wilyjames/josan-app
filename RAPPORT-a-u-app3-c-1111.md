# RAPPORT a/u-app3-c-1111 — 2e fenêtre App.jsx, wagon c (audit material, Lohn L26 et L28)

Branche tirée de la prod 32i @c15b37dde7. Elle a fusionné la prod jusqu'à la 32q (d191601795) et m1/ba-05-suite @9f534f827a (train 34, source de verbrauch30Je). App.jsx en remplacements seuls (22520 lignes).
Audits : docs/AUDIT-1111/material.md et lohn.md. Écarts tenus avec les lignes d'A.u-app1 (15754, 1484, 3020) : 7, 12 et 12 lignes.

## Fait
| Faute | Correction (App.jsx) | Banc |
|---|---|---|
| E1 (MAJEURE) | l.15409 et l.15761, `onPlanMengeAendern` : le plan garde son TOTAL (`max(0, ancien + sortie − reste)`). | u-app3-1111/audit-material-e1-d7-c7-app |
| D7 (MAJEURE) | l.15766 : MaterialLage reçoit une ligne par Material et Baustelle (la plus récente). | idem |
| C7 (MINEURE) | l.3008 : `await seedeDemoMaterial()`. l.1472 : `.catch(...)`, comme seedeDemoChat et seedeDemoDateien. | idem (4 rouges sur la prod, 5/5 ici) |
| material-4 / material-6 | l.15508 : `stornoMatAlle` et `stornoMat` (filtré sur `week.tag`). l.15926 et 15930 lisent la liste entière. l.15776 : verbrauch30 = `verbrauch30Je` (modules/material/bestandslage.js, M1 ba-05) sur les mouvements « verbrauch » — UNE source ; `undefined` tant qu’ils ne sont pas lus. Import sur la l.734 existante. | u-app3-1111/audit-material-alt-app |
| L26 | l.16451 `toggleAb` : « abgerechnet » ne bouge plus dans un mois clos (même garde que « LO setzen ✓ »). l.16746 : la case a `disabled` et un `title`. | u-app3-c-1111/l26-abgerechnet-monat-zu (copie VERTE sans skip du banc M2) |
| L28 | l.16451 `toggleAb` : derrière `read_from["lohn.ma_uuid_eindeutig"]="ein"`, le même interrupteur que le serveur (AUS = comme avant). La fiche se cherche par étages : actifs, puis inactifs, puis supprimés. Une seule fiche donne son id ; aucune ou plusieurs → refus, rien n'est écrit. | u-app3-c-1111/l28-toggleab-ma-uuid-schalter : 5 rouges → 5 verts |

Interrupteurs : `lohn.ma_uuid_eindeutig` (fiche client docs/schalter/lohn-ma-uuid-eindeutig-app.md, qui renvoie à la fiche serveur). Pourquoi : L28 touche la paie et refuse un geste entre homonymes.
L26 refuse un geste dans un mois que la paie a déjà fermé : c'est la même garde que « LO setzen ✓ » sur la même ligne, sans interrupteur, sur ordre du chef.

Transposition (commit séparé 2cec8e0cf9) : le témoin de sim5-x04 lit la nouvelle forme de l'écriture.
Bancs : aucun `.rouge` ni `skipIf` (la copie `.rouge` de L26 est remplacée par sa version verte).

## En attente
- 025-F4 (reporté du wagon 7) et L27 (derrière AUS, fiche) : quand lotc-fusion sera en prod (ligne voisine de P067-3).


## Suite entière (12.11, base 33b ed6b4c7ad0, avec la garde ; env -u VITE_SUPABASE_*)
Transpositions : l09-s206-5 (fcc027ed31 : seedeDemoMaterial est async en prod, il est rattrapé aux deux sites par C7, et useDemo attend 7 semis) ; agenten-responsive-bestand-radar-warnung (edc53137dd : l'ancre suit `stornoMatAlle`, material-4).
Rouges restants, aucun ne vient de c : 8 déjà rouges sur la 33b (audit-knopf, gs0-d1, heritage, sceaux-morts, p027, p067, p047, v10.oeil sans dist/). 4 artefacts de m1/ba-05-suite, déjà rouges sur sa tête 03c1cd677a seule (kontrollen ①, leser-anker-poser ⑬, liens ⑦⑨ sur les lignes de material/repository.js, w2 carte echtzeit). r1-nachzug ② : dépassement à 20 s sous charge, vert seul (17,8 s sur c, 17,9 s sur la 33b).

## POINT D'ARRÊT
Voir le RENDU (bus et chef).
