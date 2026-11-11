# RAPPORT a/q-p029-1111 — poste A.q-p029 : BLOQUANT P029-3, preuve par banc

Chef : A.chef-qualite. Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30). 11.11.2026.

## La faute (docs/PARCOURS-1111/029.md, branche a/parcours-029-1111 @34d3631e8b, ligne P029-3)
Verwaltung & System › Stammdaten › Mitarbeiter, profil Einsatzleiter : le champ « Name » est éditable ; le serveur refuse
le renommage (`rpc/mitarbeiter_umbenennen` 403, `schreiben.verwaltung` exigé) mais le nouveau nom reste dans
`app:stammdaten` et part dans les semaines du plan. La personne est coupée en deux (heures / paie sous l'ancien nom).

## Fait
- Banc neuf `src/__tests__/p029-3-stamm-name-ohne-personalakte.rouge.test.js` (navigateur local : vite + PGlite + Chromium,
  données inventées). Il exige : ① le registre garde l'ancien nom ; ② le nouveau nom n'est écrit dans AUCUNE table de
  `public` ; ③ aucun 4xx sur `mitarbeiter_umbenennen` ; témoin : la ligne du Mitarbeiter est à l'écran.
- Joué SEUL sur les deux têtes, même fichier, octet pour octet.

## Résultat — bancs et codes nus
| Tête | Commande | Code nu | Tests |
|---|---|---|---|
| candidate train 30 `2a8b95bc09` | `npx vitest run src/__tests__/p029-3-stamm-name-ohne-personalakte.rouge.test.js --reporter=json` | **1** (ROUGE) | 1 joué, 0 vert, 1 rouge (39 s) — rejoué une 2e fois : 1 |
| Lot C `origin/a/lot-c-sid-1111` @13ea8ecf1a (477154e540 en est ancêtre : `merge-base --is-ancestor` → 0) | idem | **0** (VERT) | 1 joué, 1 vert, 0 rouge (24 s) |

Constat sur la candidate (la faute EXISTE, et elle est plus large que le registre) :
- champ « Name » éditable ; `403 POST /rest/v1/rpc/mitarbeiter_umbenennen` ;
- registre : l'ancien nom a disparu, le nouveau y est ;
- nouveau nom écrit dans : `app_state` 27 lignes, `schicht_zeilen` 25 lignes, `event_log` 26 lignes (partition `event_log_2026_11` 26).

Constat sur le Lot C : champ non éditable, registre intact, aucune ligne nulle part, aucun appel refusé.

**Conclusion : P029-3 est PROUVÉ couvert par le Lot C (477154e540). Il reste OUVERT sur la candidate du train 30 :
le bloquant ne se lève qu'au train qui porte le Lot C (train 32).**

## Correction
Aucune à écrire : la preuve est verte sur le Lot C. La correction est dans `src/legacy/App.jsx` du Lot C (477154e540) :
`personalaktenDarf=darfSchreiben("verwaltung",…)` ; `upd` refuse `f==="name"` sans ce droit ; champ Name `disabled` ;
`mitarbeiterUmbenennen` n'écrit le plan (`wocheUmbenennen`) qu'après l'accord du serveur. Je n'ai rien écrit dans App.jsx.

## Tranché (PROTOCOLE §5)
- Fermer le NOM à l'Einsatzleitung ne retire aucun droit : le serveur le refuse déjà (migration
  `20261029110100_r33_mitarbeiter_umbenennen.sql`), et la décision n° 10 de DECISIONS-1111 est acquise
  (« pas d'élargissement. L'écran s'aligne sur le serveur »). Donc pas d'interrupteur AUS pour le nom.
- Nom du fichier : `.rouge` sur cette branche, parce qu'elle part de la candidate où le banc est rouge et que la suite
  ne doit pas rougir avant le Lot C. Quand le Lot C est fondu : `git mv` vers `p029-3-stamm-name-ohne-personalakte.test.js`,
  sans autre changement.

## Défauts trouvés (pas à moi : signalés au chef)
1. Le Lot C ferme AUSSI le bouton « × » (retirer un Mitarbeiter) sous `personalaktenDarf` (P019-F2). Pour le nom le
   serveur refuse déjà ; pour le retrait je ne l'ai PAS prouvé. Si le serveur accepte aujourd'hui ce retrait à
   l'Einsatzleitung, c'est une réduction de droit → interrupteur AUS (§5). À vérifier par le porteur du Lot C.
2. `git merge-tree --write-tree 2a8b95bc09 13ea8ecf1a` : le Lot C n'est PAS propre sur la candidate — conflits dans
   `src/modules/einsatzsteuerung/components/SchichtDetail.jsx`, `src/styles.js`, `supabase/baseline/manifest-abweichungen.json`
   (pas dans App.jsx). Lot C : 322 devant, 413 derrière la candidate.
3. Le banc d'origine du parcours (`stamm-umbenennen-ohne-recht.rouge.test.js`) ne regardait que le registre ; les 25 lignes
   de `schicht_zeilen` et les 26 de `event_log` n'étaient pas mesurées. Mon banc les mesure.

## Chiffres avant / après
| | candidate | Lot C |
|---|---|---|
| lignes de la base portant le nouveau nom | 27 + 25 + 26 | 0 |
| appels refusés (403) | 1 | 0 |

## Migrations
Aucune.

## POINT D'ARRÊT
Preuve rendue. Rien à corriger. Reste UN geste, après la fonte du Lot C (train 32) : fusionner la nouvelle tête dans cette
branche, rejouer le banc (attendu 0), retirer `.rouge` du nom, rendre. Poste fini sinon.
