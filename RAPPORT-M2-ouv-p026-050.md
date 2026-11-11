# RAPPORT M2.ouv-p026-050 — fautes OUVERTES et « pas dans ce train » des parcours 026–050 (11.11, 18:40Z–19:25Z)

Prod jugée : 32b @59df7dbdb8 (rejeu des bancs), puis 32c @145305cc56 (wagons recalés ; 32c ne change qu'une migration de chat). Un TMPDIR/BANK_TMP neuf par banc. Bancs : `src/__tests__/preuves-1111/` et `parcours-0NN-1111/` de cette branche.

## Wagons (tous depuis la prod, merge-tree 32c propre, build 0)
| wagon | tête | faute |
|---|---|---|
| m2/zero-p034-02-stueck-1111 | 5abfb60815 | P034-02 MAJEUR (Material, Stück coupé) — reprise de 74df546614 (M1, sans wagon) |
| m2/zero-p047-f4-info-1111 | 28e0d3d21e | P047-F4 (cloche, info non lue estompée) — épingle n344 ⑨ réécrite, accord M2 |
| m2/zero-p037-f3-kopf-1111 | 012804ca8f | P037-F3 part module (bouton Dispo-Team sans vue Team) |
| m2/zero-preuves-p026-050-1111 | 328277a0ef | 49 bancs verts entrent dans l'arbre (fautes PROUVÉES) |

## Vertes sur la prod (PROUVÉES ici ou confirmées)
026-2 · 026-3 · P027-1…8 · P028-2 · P028-3 · P029-1/2/4/5 · P030-1/2/4/5 · 031-F1/F3/F7 · P032-1/2/3/4/5/6 · 033-F1…F6 · P034-01 · P035-2/3 · P036-F1/F2/F3 · P037-F1 (par p047-team-schirm ①, même ligne KommTeam.jsx:444) · P039-1…6 · P040-01/04/05/06 · P041-V1/V2/V3/V4 (banc neuf)/V5/V6 · P042-1…5 · P044-1…4 · 046-1/3/4/5/6/7 (046-3/4/6/7 par la reprise corr-verwaltung 13/13) · P047-F1 · P048-2/3 · 049-F1/F3 · 050-F3/F4/F4b (banc du propriétaire l-revue-d)/F5/F6/F7/F9.

## Encore en prod
- Correctif en prod derrière un interrupteur AUS (décision de bascule à A) : 026-1 (part module, tuer_nachtschicht_ende), P029-3 (entscheidungen:nur_recht), P030-3, 043-1 (kasten_kraftstoff_betrag), P040-02 part Anträge (suche:antraege_nur_antr).
- Correctif HORS de la prod (pas dans ce train) : 026-1 part App, 026-4, 031-F2 (PAIE), 031-F4/F5/F6, P035-1, P037-F2/F4/F5 (rev-dispoteam baadfc43dd), P037-F3 part App, P038-1/2 (rev-statistik 026f34636a), P039-7 (rev-fahrgemeinschaft d55091c573), P040-03, 041-V7, 046-2, 047-F2/F3, P048-1, 049-F2, 050-F1/F2/F8, P028-1 (part lib, a/l-p083).
- Sans correctif : P040-02 part Rechnungen (src/lib/globalSuche.js) → A.chef-lib ; P037-F6 (src/lib/smart/startTag.js:135, sans banc) → A.chef-lib ; P045-1 serveur ③ (app_state_eigen_schreiben 42501) → M2.chef-serveur-2.
- Non tranché par banc : P032 sonde (cassée sur un geste de fichier ; P032-1/3/5 tenues par rev-ln), P037 sonde (cassée, délai), P037-F6 (pas de banc écrit — reste à faire).

## Rouges de la prod vus en passant (pas à moi, déjà pris)
audit-schirm-rendu (kraftstoff), audit-knopf-ohne-grund, agenten-datumfeld, n340, wortlaut-459 — rouges sur la prod 32c nue.
