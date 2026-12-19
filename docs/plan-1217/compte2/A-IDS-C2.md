# A-IDS-C2 — corrections de l'audit final (A1–A34, A37) : déjà faites chez le compte 2 ?

Fenêtre C2-A-IDS (lot I74, COORDINATION 2), 19.12.2026. Source : `docs/plan-1217/audit/CORRECTIONS-AUDIT.md` (reprise/plan-1217).
Consigne C1 : ne rien refaire. Une ligne déjà faite chez nous reçoit son sha. **Aucun correctif écrit ici.** Paie : chemins seulement, rien d'ouvert.

## Méthode (script, rien de deviné)

1. `git ls-remote origin 'refs/heads/reprise/c2-*'` : 146 têtes, toutes fetchées.
2. Les commits COMPTE2 hors `pose-1218-m` (279) : recherche par motif dans les **messages** (`--grep`) puis dans le **contenu des diffs** (`-G`), avec un ou plusieurs identifiants par A-id :
   - A1 `mitAudit104` ; A2 `dossierSpeichern|vorpruefen` ; A5 `rahmen|mitRahmen` ; A6 `folgewochen` ; A7 `nachEntscheidungAntworten` ;
   - A9 `rueckkehr|slotBelegung` ; A10 `vertraege.js|neuberechnen` ; A11 `anwendungPruefen` ; A13 `"chefin"` ; A14 `für alle Bereiche` ;
   - A16 `schluesseNachQuellen` ; A20 `Widerspruch` ; A21 `niveau 5` ; A22 `domaene` ; A23 `661|765` ; A25 `namenRegel` ;
   - A27 `abweichungAnlegen` ; A30 `Glossar` ; A32 `k1_zweiter|zweiter` ; etc.
3. Chaque candidat a été relu sur son diff : il compte seulement s'il fait **ce que la ligne A demande**.
4. `git grep` sur les 146 têtes pour les appelants, les patchs `besoins/**` et les fiches.
5. `git merge-base --is-ancestor <sha> origin/reprise/pose-1218-n-essai` (e1a1bffb40) : la ligne est-elle déjà dans l'essai n ?
6. Pour chaque ligne trouvée, le banc qui la prouve a été joué **sur sa tête c2**, seul, `--maxWorkers=1`, en UTC puis en Europe/Berlin, avec `grep -E 'failed|skipped|:: *$'`.

Légende : **OUI** = fait chez c2 · **PARTIEL** = le correctif c2 existe mais le geste demandé (appelant, écran) manque · **non** = pas chez c2.

## Tableau

| A-id | fait chez c2 ? | sha | branche | banc | résultat (UTC / Berlin) |
|---|---|---|---|---|---|
| A1 | **OUI (patch)** : le montage écran demandé est le raccord n°40. `tagesbericht/index.js` passe MeinZwilling par `mitAudit104(mitV2Mz(…))`, 2 lignes complétées, MeinZwilling.jsx épinglé non touché. Le module : `4ba33dd918` | `9c68d4e0bc` (patch 40) · `4ba33dd918` (module) | `reprise/c2-raccords-c1-1219` · `reprise/c2-audit-10-4-1219` | `v2/audit104/__tests__/audit-10-4.test.jsx` (joué) ; `raccord-audit104-1219.test.jsx` 5/5 (cité du LISEZ-MOI : il demande l'arbre n + delta c2, non rejoué) | 25/25 · 25/25, grep 0 |
| A2 | non | — | — | — | — |
| A3 | non (FAIT C1 81487c2748) | — | — | — | — |
| A4 | non | — | — | — | — |
| A5 | **PARTIEL** : le correctif `mitRahmen` existe (`gedaechtnis/rahmenZeilen.js`, clé v2_audit_14_15_1219, déjà dans n-essai). Mais aucune tête c2 n'enveloppe les `return` de `anschluss/assistent.js` : le cadre n'est toujours pas affiché | `7f773f1b30` | `reprise/c2-audit-14-15-1219` | `v2/dossier/__tests__/audit-14-15-1219.test.js` | 11/11 · 11/11, grep 0 |
| A6 | non (`assistent.js:88` `folgewochen: null` identique sur les 146 têtes) | — | — | — | — |
| A7 | non (`nachEntscheidungAntworten` dans aucun diff c2) | — | — | — | — |
| A8 | non | — | — | — | — |
| A9 | non : `rueckkehr.js` est né chez c2 (`cc7122dbab`, F30, dans n-essai), mais aucun appelant c2 (`mitRueckkehr` / `rueckkehrErkennen` seulement dans une fiche) | — | — | — | — |
| A10 | **OUI** : un seul moteur 16.8. zeit délègue à `anschluss/neuberechnen` (F29), puis `neuBewertung168` pur (I55, remplace 9b3f90e410 dans POSE-N-DELTA ⑤) | `9b3f90e410` + `78ea7ad721` (tête `1e0c4e75f3`) | `reprise/c2-168-appelant-1219` | `v2/zeit/__tests__/neuberechnen-1219.test.js` · `v2/zeit/__tests__/purete-168-1219.test.js` | 13/13 · 13/13 et 17/17 · 17/17, grep 0 |
| A11 | non (`anwendungPruefen` dans aucun diff c2) | — | — | — | — |
| A12 | **PARTIEL** : 2 des 5 clés (audit_14_15_1219, neuberechnen_1219) figurent dans l'ordre d'allumage **c2**. audit16_1218, perf:lauf_worker_1218 et g7_vorpruefung_1218 sont au compte 1. Les fichiers `allumage-pose-*.md` de C ne sont pas touchés | `4131c4860a` | `reprise/c2-allumage-pose-n-1219` | `scripts/c2-allumage/pose-n.test.mjs` | 11/11 · 11/11, grep 0 |
| A13 | **OUI (moteur + patch)** : porteur = type de signal V2 (signalPlan), la GF seulement à l'échéance ; `audit12.js` + raccord n°4 (`anschluss/signale.js`, 6 lignes complétées). Écart avec la ligne A : destinataires tirés de **signalPlan**, pas de role_permissions (à trancher par C1) | `2dec4196a6` (n°71, vague 6) · `9c68d4e0bc` (patch 04) | `reprise/c2-audit-12-1219` · `reprise/c2-raccords-c1-1219` | `v2/propagation/__tests__/audit12-1219.test.js` (joué) ; `raccord-audit12-1219.test.js` 5/5 (cité, non rejoué) | 15/15 · 15/15, grep 0 |
| A14 | non : relevé seulement (AUDIT-RESTE-C2 l. 33, `6fc8265c8a`), sans correction | — | — | — | — |
| A15 | non | — | — | — | — |
| A16 | **PARTIEL** : `zeit/audit13.js` `schluesseNachQuellen` est né chez c2 (dans n-essai), **sans appelant**, et aucun raccord c2 | `5563575f1d` | `reprise/c2-audit-13-1219` | `v2/zeit/__tests__/zeit-audit13-1219.test.js` | 10/10 · 10/10, grep 0 |
| A17 | pris par une autre fenêtre c2 (REPONSES 01:18) | — | — | — | — |
| A18 | **OUI (moteur + patch)** : `was` = titre allemand du fait + « geändert: … » (même commit et même raccord que A13) | `2dec4196a6` · `9c68d4e0bc` | idem A13 | idem A13 | 15/15 · 15/15 |
| A19 | **PARTIEL** : `zwilling:chat_ereignis_1219` ajoutée à `docs/schalter/ETAT-CIBLE.json` (F55). Les 21 clés absentes des `allumage-pose-*.md` restent à C | `fe03034fb6` | `reprise/c2-f55-reste-1219` | `src/__tests__/m2-t12/t12-etat-cible-pglite.test.js` · `v2/kanal/__tests__/chat-ereignis-1219.test.jsx` | 6/6 · 6/6 et 8/8 · 8/8, grep 0 |
| A20 | **PARTIEL** : AUDIT-13 nomme l'oubli « aucun détecteur de contradiction » ; aucun détecteur branché chez c2 | `5563575f1d` | `reprise/c2-audit-13-1219` | idem A16 | 10/10 · 10/10 |
| A21 | non | — | — | — | — |
| A22 | **OUI (patch)** : « domaine réel des verdicts » au lieu de `domaene: "personal"` (raccord n°4 sur `anschluss/signale.js`) | `9c68d4e0bc` (patch 04) + `2dec4196a6` | `reprise/c2-raccords-c1-1219` | `raccord-audit12-1219.test.js` 5/5 (cité, non rejoué) · audit12-1219 (joué) | 15/15 · 15/15 |
| A23 | non (`selbst.js` compte 1) | — | — | — | — |
| A24 | non (FAIT C 0a0caa03ae) | — | — | — | — |
| A25 | non (aucun diff c2 sur personal/motor.js ou personenLesen.js) | — | — | — | — |
| A26 | non (FAIT C1 d08329d8d9) ; voisin c2 sans le même correctif : C2-POPULATION | — | — | — | — |
| A27 | non (FAIT C1 1fcba352ae) | — | — | — | — |
| A28 | **PARTIEL** : les 5 clés c2 (vergleich_1219, messen_1219, ecran_nutzen_1219, niveau4_1219, ecran_zeit_1219) sont dans ALLUMAGE-POSE-N-C2. k1_zweiter_1218 et g7_vorpruefung_1218 sont au compte 1, absentes | `4131c4860a` | `reprise/c2-allumage-pose-n-1219` | `scripts/c2-allumage/pose-n.test.mjs` | 11/11 · 11/11 |
| A29 | non (FAIT C 0a0caa03ae) | — | — | — | — |
| A30 | non | — | — | — | — |
| A31 | non (FAIT C1 490baa21b3) ; voisin c2 non fusionné : PilotBranche `00d2f3c3b2` (17.3/17.4 sur l'écran Pilot), à ne pas fusionner en double | — | — | — | — |
| A32 | non : c2 a seulement prouvé le défaut serveur B K1 550000 (`0697a99276` it.fails, patch `8854ee019e` 506205) ; pas d'écran | — | — | — | — |
| A33 | non : la recette c2 sur l'essai n (`fe47a2084c`, RECETTE-POSE-N-ESSAI.md) est « tout allumé », pas R01–R60 | — | — | — | — |
| A34 | non (COORD, à la pose) | — | — | — | — |
| A37 | **OUI** : (1) la fiche `docs/schalter/concept-v2-neuberechnen-1219.md` existe chez c2, absente de n-essai parce que la branche n'est pas fusionnée ; complétée par `8af77792f2`. (2) ETAT-CIBLE `zwilling:chat_ereignis_1219` : voir A19 | `9b3f90e410` (fiche) · `8af77792f2` (complétée) · `fe03034fb6` (ETAT-CIBLE) | `reprise/c2-168-appelant-1219` · `reprise/c2-sens-essai-n-1219` · `reprise/c2-f55-reste-1219` | `scripts/c2-fichen/__tests__/pruefen.test.js` sur c2-sens-essai-n @97cf805a8b · t12-etat-cible (voir A19) | 6/7 · 6/7. **Le rouge n'est pas A37** : `pruefen.mjs --check` signale une seule fiche, `concept-v2-bestaetigung-verantwortlich-1219.md` (« Rückweg: App identisch »). La fiche neuberechnen passe |

## Ce qu'il faut retenir pour le compte 1

- **Déjà faits chez c2, à prendre plutôt qu'à refaire** :
  - A1, A13, A18, A22 : patchs 40 et 04 de `c2-raccords-c1-1219` @9c68d4e0bc, plus `c2-audit-12` 2dec4196a6, déjà prévu en vague 6 (n°71) ;
  - A10 : `c2-168-appelant-1219` @1e0c4e75f3 ;
  - A37 : fiche neuberechnen arrivée avec A10, ETAT-CIBLE avec `c2-f55-reste-1219`.
- **PARTIEL** (A5, A12, A16, A19, A20, A28) : le moteur ou la part c2 est là, le geste demandé à C1 reste à faire.
- Rien ici ne touche la paie.
