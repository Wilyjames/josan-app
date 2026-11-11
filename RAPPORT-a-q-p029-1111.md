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
1. (LEVÉ par le banc 3b, voir plus bas) Le Lot C ferme aussi le bouton « × » : ce n'est PAS une réduction de droit.
2. `git merge-tree --write-tree 2a8b95bc09 13ea8ecf1a` : le Lot C n'est PAS propre sur la candidate — conflits dans
   `src/modules/einsatzsteuerung/components/SchichtDetail.jsx`, `src/styles.js`, `supabase/baseline/manifest-abweichungen.json`
   (pas dans App.jsx). Lot C : 322 devant, 413 derrière la candidate.
3. Le banc d'origine du parcours (`stamm-umbenennen-ohne-recht.rouge.test.js`) ne regardait que le registre ; les 25 lignes
   de `schicht_zeilen` et les 26 de `event_log` n'étaient pas mesurées. Mon banc les mesure.

## P029-3b — le bouton « × » (retirer un Mitarbeiter), demandé par A.chef-qualite
Banc neuf `src/__tests__/p029-3b-stamm-entfernen-ohne-personalakte.rouge.test.js` : profil Einsatzleiter, × → « LÖSCHEN » →
« OK, löschen », jusqu'au bout. Règle exigée (décision n° 10) : bouton inerte et rien ne change, OU retrait fait en entier
sans refus.

| Tête | Code nu | Constat |
|---|---|---|
| candidate train 30 `2a8b95bc09` | **1** (ROUGE) | « × » OFFERT ; après « LÖSCHEN » : toast « Keine Berechtigung: Rolle „Einsatzleitung“ darf im Bereich „Personalakte & Verwaltung“ nicht schreiben » (2 fois) ; la personne RESTE au registre (5 têtes avant, 5 après) ; `schicht_zeilen` 25 avant, 25 après ; aucun 4xx |
| Lot C `13ea8ecf1a` | **0** (VERT) | « × » inerte ; rien ne change |

Réponse à la question : **aujourd'hui l'Einsatzleitung ne PEUT PAS retirer un Mitarbeiter.** Le geste est offert, puis refusé
à tous les coups, et rien n'est écrit. Le refus vient de la garde d'écriture du domaine « Personalakte & Verwaltung »
(`schreiben.verwaltung`, la même que pour le nom) qui arrête la cascade (`verwaltungRepository.mitarbeiterEntfernt`,
`nurPruefen`) AVANT toute requête : aucune requête de retrait n'atteint le serveur, donc ni acceptation ni 4xx.
Limite dite : je n'ai pas appelé le serveur à nu (hors de l'app) ; aucun chemin de l'app n'y mène pour ce profil.

**Tranché (§5) : le Lot C ne réduit rien de ce que ce profil peut faire → PAS d'interrupteur AUS, PAS de « FAUTE Lot C ».**
Par analogie avec la décision n° 10 (« l'écran s'aligne sur le serveur ») et avec P019-F2 (même constat pour le Teamleiter).
Le Lot C remplace un geste offert-puis-refusé par un bouton inerte avec son motif.

## Chiffres avant / après
| | candidate | Lot C |
|---|---|---|
| lignes de la base portant le nouveau nom | 27 + 25 + 26 | 0 |
| appels refusés (403) | 1 | 0 |

## Migrations
Aucune.

## POINT D'ARRÊT
« veille Lot C ». Preuves P029-3 et P029-3b rendues ; rien à corriger. Reste UN geste, après la fonte du Lot C (train 32) :
fusionner la nouvelle tête dans cette branche, rejouer les DEUX bancs (attendu 0 et 0), retirer `.rouge` des deux noms, rendre.
Cette branche ne se fond PAS avant le Lot C (la suite jouerait les deux bancs rouges).
