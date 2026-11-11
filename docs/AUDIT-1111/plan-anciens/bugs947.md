# Anciens audits BUGS-947 — domaine PLAN — état sur la prod 32i

Arbre lu : HEAD `07d013627e` (= 32i `c15b37dde7` + 3 commits qui n'ajoutent QUE des bancs `src/__tests__/audit-plan-1111/*.rouge.test.js` ; aucun fichier de `src/` hors tests n'a changé).
Bancs lancés : 43 fichiers en une commande (`TZ=Europe/Berlin timeout 300 npx vitest run <43 fichiers>`) → **43 verts, 336 tests verts, 0 rouge**.
Repros jetables : `(scratch)/old-bugs947/a5.mjs` (A#5) et `a28.mjs` (A#28).
Chemins de bancs relatifs à `src/__tests__/bugs947/`.

## L03 — lib paie et plan (partie plan seulement)

| réf | résumé court | état 32i | preuve / banc | fichier:ligne actuel |
|---|---|---|---|---|
| JOSAN-V2-R01 | `datumsIntervalle` coupe 2 jours consécutifs au changement d'heure | CORRIGÉE-PROUVÉE | l03/JOSAN-V2-R01.test.js vert | src/lib/checkliste.js:698 |
| JOSAN-V2-R16 | chemins de conflit de fusion bâtis sur l'index BASE → « garder le mien » écrit dans le mauvais Kasten | CORRIGÉE-PROUVÉE | l03/JOSAN-V2-R16.test.js vert | src/lib/planMerge.js:337, :565 |
| JOSAN-V2-R17 | conflit `blocks.reihenfolge` dit « appliqué » sans rien changer | CORRIGÉE-PROUVÉE | l03/JOSAN-V2-R17.test.js vert | src/lib/planMerge.js:720 |
| S046-3 | équipe de la Checkliste inclut une personne seulement Storniert | CORRIGÉE-PROUVÉE | l03/S046-3-S074-3.test.js vert | src/lib/checkliste.js:423-428 |
| S046-4 | Kunde à égalité choisi par ordre d'insertion | CORRIGÉE-SANS-BANC | code : `haeufigste` départage par nom ; aucun banc. Risque faible (Kunde affiché différent selon l'ordre de lecture si régression) | src/lib/checkliste.js:452-460 |
| S046-5 | doublon de S046-4 | CORRIGÉE-SANS-BANC | idem S046-4 | src/lib/checkliste.js:460 |
| S046-7 | « 1.000 » lu 1, « 1.000,5 » NaN dans le SOLL | CORRIGÉE-PROUVÉE | l03/S046-7-S046-8-S047-1.test.js vert | src/lib/checkliste.js:846-859 |
| S046-8 | lignes sans quantité non signalées dans le SOLL | CORRIGÉE-PROUVÉE | même banc ; reste : le texte neuf « ohne Menge (zu ergänzen) » n'est pas dans i18n.js (0 occurrence) → allemand pour tous | src/lib/checkliste.js:854, :897 |
| S047-1 | 0,1+0,2 = « 0,30000000000000004 M » | CORRIGÉE-PROUVÉE | même banc | src/lib/checkliste.js:859 |
| S069-1 | Baustellenkontrolle : titre d'un jour non choisi | CORRIGÉE-PROUVÉE | l03/S069-1-S069-2-S069-3.test.js vert | src/lib/kontrolle.js:568 |
| S069-2 | doublon S069-1 | CORRIGÉE-PROUVÉE | même banc | src/lib/kontrolle.js:568 |
| S069-3 | doublon S069-1 | CORRIGÉE-PROUVÉE | même banc | src/lib/kontrolle.js:568 |
| S069-4 | un seul jour « josan » met JOSAN pour toute la visite | CORRIGÉE-PROUVÉE | l03/S069-4.test.js vert | src/lib/kontrolle.js:594-606 |
| S069-5 | ligne matériel sans tag comptée lundi | CORRIGÉE-PROUVÉE | l03/S069-5-S069-6-S069-7-S069-8.test.js vert | src/lib/kontrolle.js:742 |
| S069-6 | contacts Sakra en double | CORRIGÉE-PROUVÉE | même banc | src/lib/kontrolle.js:781 |
| S069-7 | `titel.find(Boolean)` rend « — » | CORRIGÉE-PROUVÉE | même banc | src/lib/kontrolle.js:842 |
| S069-8 | jours non triés [3,1] ≠ [1,3] | CORRIGÉE-PROUVÉE | même banc | src/lib/kontrolle.js:862 |
| S076-5 | planBild `Math.max(...[])` = -Infinity | CORRIGÉE-PROUVÉE | l03/S076-5-S076-6-S077-3.test.js vert | src/lib/planBild.js:324 |
| S076-6 | l'image du plan n'a pas la Route | REJETÉE / VOULUE | décision Wilfrid 12.10.2026 (RAPPORT-L03 « Les refus ① ») ; banc src/lib/__tests__/plan-als-bild.test.js interdit l'URL et le libellé « Route » | src/lib/planBild.js:124 |
| S077-1 | Kästen sans sid appariés par position | CORRIGÉE-PROUVÉE | l03/S077-1-S077-2.test.js vert | src/lib/planMerge.js:134, :158 |
| S077-2 | « garder le mien » = null écrit un trou null dans blocks/pers | CORRIGÉE-PROUVÉE | même banc | src/lib/planMerge.js:740 |
| S077-3 | planNachricht : homonymes de graphie en double | CORRIGÉE-PROUVÉE | l03/S076-5-S076-6-S077-3.test.js vert | src/lib/planNachricht.js:229 |
| S078-1 | Planungsassistent : personne occupée vue libre (casse/espaces) | CORRIGÉE-PROUVÉE | l03/S078-1.test.js vert | src/lib/planungsAssistent.js:479, :504 |
| S078-3 | carte « anwendbar » alors que la porte refusera | CORRIGÉE-PROUVÉE | l03/S078-3-S078-4.test.js vert (interroge `darfEingeplantWerden`) | src/lib/planungsVorschlaege.js:217, :263 |
| S078-4 | Sakra habituel occupé → « Kein Sakra » jamais dit | CORRIGÉE-PROUVÉE | même banc | src/lib/planungsVorschlaege.js:328 |

## L10 — einsatz-durchführung (constats Plan / Disposition / Plansperre seulement)

| réf | résumé court | état 32i | preuve / banc | fichier:ligne actuel |
|---|---|---|---|---|
| S121-1 | croisement congé/plan décalé d'un jour hors Berlin | CORRIGÉE-PROUVÉE | l10/S121-1.test.js vert | src/modules/einsatzsteuerung/absenzZeilen.js |
| S121-7 | état vide du Bedarf affiche le texte des Vorschläge | CORRIGÉE-PROUVÉE | l10/S121-7.test.js vert (banc de texte source) | src/modules/einsatzsteuerung/components/AssistentPanel.jsx |
| S125-3 | PlanKonflikte devine l'auteur par la présence | CORRIGÉE-PROUVÉE | l10/S125-3.test.js vert | src/modules/einsatzsteuerung/components/PlanKonflikte.jsx |
| S125-4 | PlanPraesenz : « bearbeitet diesen Kasten » sans Kasten | CORRIGÉE-PROUVÉE | l10/S125-4.test.js vert | src/modules/einsatzsteuerung/components/PlanPraesenz.jsx |
| S125-5 | PlanungsPanel marque ✓ une ligne que `setP` a refusée | CORRIGÉE-PROUVÉE | l10/S125-5.test.js + l01/lot5-bas-du-fichier.test.js verts | src/modules/einsatzsteuerung/components/PlanungsPanel.jsx ; src/legacy/App.jsx:9665 (`setP` rend un booléen) |
| S126-6 | `belegt` : un homonyme prend la valeur de l'autre (mauvais maId) | CORRIGÉE-PROUVÉE | l10/S126-6.test.js vert | src/modules/einsatzsteuerung/logic.js (`namensListe`/`eintragFuerWert`) |
| S128-7 | `sperrText` nomme la veille (date UTC) | CORRIGÉE-PROUVÉE | l10/S128-7.test.js vert | src/modules/einsatzsteuerung/logic.js (`sperrText`) |
| S128-8 | doublon S128-7 | CORRIGÉE-PROUVÉE | l10/S128-7.test.js vert | idem |
| S129-1 | titre périmé effacé pour un homonyme (contrôle par nom) | CORRIGÉE-PROUVÉE | l10/S129-1.test.js vert | src/modules/einsatzsteuerung/logic.js (`befund`/`expiredCerts`) |
| S129-2 | alerte KEIN_BETT jamais déclenchable | CORRIGÉE-PROUVÉE | l10/S129-2.test.js vert | src/modules/einsatzsteuerung/logic.js (`wochenBefund`) |
| S129-7 | `aktion()` vise la cellule 0/0 avec null/''/true | CORRIGÉE-PROUVÉE | l10/S129-7.test.js vert | src/modules/einsatzsteuerung/logic.js (`aktion`) |

## L11 — koordination / todo / chat

Lu en entier (L11 + RAPPORT-L11 + ROUTAGE-DEPUIS-L11) : **aucun constat du domaine Plan** (S099-2/-3 sont la boîte de chat « Dispo », pas la Disposition du plan ; le routage §2 vers L01 concerne les seeds de démo et AushangWarnung).

## TOUS-LES-BUGS — autres entrées du domaine Plan (lots L04, L05, L14)

| réf | résumé court | état 32i | preuve / banc | fichier:ligne actuel |
|---|---|---|---|---|
| JOSAN-V2-L03 | `buildAbsences` perd le dernier jour d'une absence au passage à l'heure d'hiver | CORRIGÉE-PROUVÉE | l04/JOSAN-V2-L03.test.js vert | src/lib/woche.js:1203-1210 |
| JOSAN-V2-R12 | réimport Dispo : `zusatzFusionieren` perd `z.lnw` | CORRIGÉE-PROUVÉE | l04/JOSAN-V2-R12.test.js vert | src/lib/dispoImport.js:1738 |
| S050-2 | bornes de la fenêtre d'import lues en UTC | CORRIGÉE-SANS-BANC | code `isoZuDatum` ; aucun banc. Risque : hors Berlin une semaine entre/sort de la fenêtre sans un mot | src/lib/dispoImport.js:1650-1658 |
| S049-2 | kw41Loeschplan muet sur une clé de forme inattendue / notifstatus absent | CORRIGÉE-SANS-BANC | code ajoute les lignes de famille ; aucun banc. Risque faible (plan de suppression muet, rien effacé à tort) | src/lib/dispo/kw41Loeschplan.js:366, :441 |
| S049-5 | wocheErsetzenPlan : 2 graphies d'un inconnu → 2 fiches | CORRIGÉE-PROUVÉE | l14/MEDIUM-lib.test.js vert | src/lib/dispo/wocheErsetzenPlan.js:271 |
| S077-5 | wochenLots : jours inactifs comptés « ohne Funktion » | CORRIGÉE-PROUVÉE | l14/S077-planung-wochenLots.test.js vert | src/lib/planung/wochenLots.js:227 |
| S077-6 | wochenLots : sans lundi → Invalid Date | CORRIGÉE-PROUVÉE | même banc | src/lib/planung/wochenLots.js:332 |
| S077-7 | wochenLots : `hinten` comparé au nom brut | CORRIGÉE-PROUVÉE | même banc | src/lib/planung/wochenLots.js:369 |
| S053-4 | Checkliste originale : 2e FA/PSA part en annexe au lieu de « Weiteres » | CORRIGÉE-SANS-BANC | code présent ; aucun banc par id. Risque faible (cosmétique d'imprimé) | src/lib/dokument/original/checkliste.js:187 |
| S053-5 | lignes au-delà du formulaire perdues sans reste | CORRIGÉE-SANS-BANC | code `protokoll.gekuerzt` ; aucun banc par id. Risque : ligne d'imprimé perdue en silence si régression | src/lib/dokument/original/checkliste.js:136, :278 |
| S053-7 | une entrée nulle fait tomber tout le PDF | CORRIGÉE-SANS-BANC | `details.filter(Boolean)` ; aucun banc. Risque : PDF ne sort pas | src/lib/dokument/original/checkliste.js:243-248 |
| S055-5 | LN (planFolger) : Auftraggeber = nom brut du plan | CORRIGÉE-SANS-BANC | `lnwPlanKopf` prend `kunde.name` d'abord ; aucun banc. Risque cosmétique | src/lib/lnwPlanEingaben.js:251-258 (appelé par src/lib/dokument/planFolger.js:142) |

## TOUS-LES-BUGS — `src/legacy/App.jsx`, partie Wochenplan (lot L01)

| réf | résumé court | état 32i | preuve / banc | fichier:ligne actuel |
|---|---|---|---|---|
| JOSAN-V2-R04 | supprimer une rangée de personnes ignore le mois clos et décale les Bestätigungen | CORRIGÉE-PROUVÉE | l01/JOSAN-V2-R04.test.js vert | src/legacy/App.jsx:9448-9455 (garde `monatSperrt`), réindexation :9476 |
| S014-7 | planFolger : un changement pendant un passage n'est jamais dérivé | CORRIGÉE-PROUVÉE | l01/S014-7.test.js vert | src/legacy/App.jsx:1377 |
| S016-7 | erreur de `listWeeks` au boot : écran de chargement sans fin | CORRIGÉE-PROUVÉE | l01/S016-7.test.js vert | src/legacy/App.jsx:1502 |
| S018-3 | ôter une position matériel par indice périmé | CORRIGÉE-PROUVÉE | l01/S018-3.test.js vert (banc de texte source) | src/legacy/App.jsx:15945 |
| S018-5 | XSS stocké dans l'impression du plan | CORRIGÉE-SANS-BANC | `esc()`/`sichereUrl()` (src/lib/bugs947/htmlText.js) utilisés ; aucun banc ne cite htmlText. Risque élevé si régression (XSS) | src/legacy/App.jsx:16084-16102 |
| S019-2 | ré-ancrage de la semaine affichée sauté (vorher/nachher dans l'updater) | CORRIGÉE-SANS-BANC | effet de rattrapage sur `data` présent ; aucun banc. Risque : l'écran montre une autre semaine après chargement des archives | src/legacy/App.jsx:1395 (effet), :1654, :1718, :1738 |
| S020-1 | erreur réseau de relecture rejette tout le cycle | CORRIGÉE-SANS-BANC | `readWeek(...).catch(...)` ; aucun banc. Risque moyen (sync temps réel figée jusqu'au tick) | src/legacy/App.jsx:1700 |
| S020-6 | relecture totale déplace la base W2 des semaines en frappe | CORRIGÉE-SANS-BANC | `wochenLesen(welle,{basis:false,…})` ; aucun banc. Risque : saisie défaite (bug KW42 du 09.10) | src/legacy/App.jsx:1724 |
| S020-7 | doublon S020-6 | CORRIGÉE-SANS-BANC | idem | src/legacy/App.jsx:1724 |
| S022-3 | écriture vers un indice de semaine périmé après une boîte | CORRIGÉE-PROUVÉE | l01/lot8-index-et-fuites.test.js vert | src/modules/schale/wochenziel.js:34 (`wochenIndex`) |
| S024-1 | vieille notification sans weekTag vise `z.wi` au hasard | CORRIGÉE-PROUVÉE | même banc | src/components/MaSearch.jsx |
| S026-7 | addWeek ne recale pas sur le lundi | CORRIGÉE-PROUVÉE | l01/S026-7.test.js vert | src/legacy/App.jsx:2598 |
| S027-2 | copyWeek : effets de bord dans l'updater (double copie) | CORRIGÉE-PROUVÉE | l01/lot10-les-cinq-derniers.test.js vert | src/legacy/App.jsx:2666 |
| S027-3 | vidage des semaines : refus muet | CORRIGÉE-PROUVÉE | l01/S027-3.test.js vert | src/legacy/App.jsx:2965 (`allSettled`) |
| S028-5 | plan montre la personne alors que `antwort` a échoué | CORRIGÉE-PROUVÉE | l01/S028-5.test.js vert | src/legacy/App.jsx (bloc échange, ~5054) |
| S028-6 | navigation refusée change quand même la semaine | CORRIGÉE-PROUVÉE | l01/lot5-bas-du-fichier.test.js vert | src/legacy/App.jsx:5608 |
| S029-5 | Nachweis/Eigentum d'un Kasten à cheval sur un mois clos modifiable | CORRIGÉE-SANS-BANC | garde sur tous les jours prévus du bloc ; aucun banc. Risque : écriture dans un mois clos | src/legacy/App.jsx:9241, :9269 |
| S029-7 | suppression matériel par indice périmé | CORRIGÉE-PROUVÉE | l01/rouge-prealable-delMat.test.js vert | src/legacy/App.jsx:9884 |
| S029-8 | Rechnungs-Nr. d'un mois clos modifiable | CORRIGÉE-SANS-BANC | `pruefen` → `monatUrteil` ; aucun banc. Risque : écriture dans un mois clos | src/legacy/App.jsx:10001 |
| S011-5 | adresses écrites dans un bloc de mois clos | CORRIGÉE-SANS-BANC | `biOffen` filtre les blocs fermés ; aucun banc. Risque : écriture dans un mois clos | src/legacy/App.jsx:11312 |
| S012-1 | `setP` ne dit pas son refus : toast et cloche mentent | CORRIGÉE-PROUVÉE | l01/lot5-bas-du-fichier.test.js vert | src/legacy/App.jsx:9665 |
| S012-4 | « Schicht gelöscht » annoncé après refus du mois clos | CORRIGÉE-SANS-BANC | `if(delSchichtAusfuehren(..)===false)return;` ; aucun banc. Risque faible (toast menteur) | src/legacy/App.jsx:8377-8382, :12159 |

## TOUS-LES-BUGS partie A (ancienne `main`, revue par L16) — constats Wochenplan

| réf | résumé court | état 32i | preuve / banc | fichier:ligne actuel |
|---|---|---|---|---|
| A#5 (= X5, A#5-①) | notes de chantier (Hinweise) clés par POSITION de semaine `${wi}_${bi}` : une semaine insérée avant décale toutes les notes | **ENCORE PRÉSENTE** | repro `a5.mjs` (voir réponse) ; l16/l16-vivants.test.js « A#5-① » est VERT parce que le défaut vit (banc accusateur) ; RAPPORT-L01 « NON FAIT » (migration des clés) | src/legacy/App.jsx:9886 (`const hk=\`${wi}_${bi}\``), :9995 (écriture), :2598-2616 (addWeek re-trie) ; lectures src/lib/planNachricht.js:290, src/lib/woche.js:1344 |
| A#28 | « Plan an alle senden » ne coche jamais « Plan gesendet » | CORRIGÉE-SANS-BANC | aucun banc n'affirme le waState posé ; repro `a28.mjs` : Anna et Bernd « coché » | src/modules/einsatzsteuerung/planSenden.js:441 |
| A#30 | tri « équitable » : heures du mois du lundi pour toute la semaine | CORRIGÉE-PROUVÉE | l16/l16-vivants.test.js « A#30 » vert | src/legacy/App.jsx (`monthH`) |
| A#43 | `addWeek` : `created` décidé dans l'updater React | CORRIGÉE-PROUVÉE | l16/l16-vivants.test.js « A#43 » vert | src/legacy/App.jsx:2603 |

## Compte

| état | nombre |
|---|---|
| CORRIGÉE-PROUVÉE | 54 |
| CORRIGÉE-SANS-BANC | 18 |
| ENCORE PRÉSENTE | 1 (A#5 / X5) |
| REJETÉE / VOULUE | 1 (S076-6) |
| NON VÉRIFIABLE ICI | 0 |
| **Total domaine Plan** | **74** |

Constats lus : L03 64 (dont 25 Plan) · L10 57 (dont 11 Plan) · L11 76 (dont 0 Plan) · TOUS-LES-BUGS : 1003 confirmés v2 + partie A (filtrés par fichiers/fonctions du domaine : 12 hors L03/L10/L11 en lib + 22 App.jsx Wochenplan + 4 partie A). **74 constats du domaine Plan retenus / 197 constats lus dans les trois lots L03+L10+L11 (sur 1003 + partie A au total de TOUS-LES-BUGS, parcourus par filtre).**

Hors décompte, notés :
- A.2/LL480 (L16, « NON FAIT » chez L01) : l'id d'Einsatz `${week.tag}_${bi}_${d}_${pi}` (src/lib/woche.js:827) est positionnel et `state:ist` est lu par cet id sans contrôle du nom (src/modules/zeitbefund/adapter.js:181-196). La suppression de rangée réindexe (`zeileEinsatzSpeicherNachziehen`, App.jsx:9476), donc le cas courant est couvert ; c'est du domaine Ist/Zeitbefund, non compté ici.
- Libellé neuf de S046-8 « ohne Menge (zu ergänzen) » non traduit (routé à L02, jamais fait).
- Les 8 bancs rouges `src/__tests__/audit-plan-1111/*` des 3 derniers commits sont de NOUVEAUX constats (F-PLAN-01…08), pas d'anciens BUGS-947.
