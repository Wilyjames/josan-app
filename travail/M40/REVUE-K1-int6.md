# REVUE K1 — intégration 6 finale (m10/a-integration-6-1204)

- **SHA relu : `51df857101cbe219761a66774424211174c359b6`** (déclaré « P8-int6-pret » 13:23Z, relayé par M3 dans inbox/M3/20261205T132351Z).
- Relectrice indépendante K1 (compte M10). K1 n'a écrit ni l'int6, ni ses lots, ni D77/D78. Je n'ai rien corrigé et rien poussé sur la branche relue.
- Périmètre : tout ce qui est venu après la relecture R17 (d78e40c894 → 51df857101) : 10 commits de P8 et les résolutions de ses 9 merges. S'y ajoute la preuve 137 sur la prod du journal (front 2a6dfe85c4 ; base + 100700 + 100800 + 100000 + 100100…100500 + 100900…100920 + 101100).

## Verdict : **NON**, à cause d'un seul constat bloquant (K1-1). Le reste tient.
Une fois K1-1 corrigé, je relis seulement le delta : la garde de 201960⁻¹, le banc a16 ⑤ et g6. Le verdict sera rendu sur la nouvelle tête.

## Constats

**K1-1 (BLOQUANT) : 101300⁻¹ puis 201960⁻¹ efface sans bruit D3 et D8 du lot 2 de M12, qui est en prod avec sa clé AN.**
- La garde D78 de `supabase/rollback/20261204201960_…_inverse.sql` refuse seulement **tant qu'un corps porte un md5 posé par 101300** (`md5 in (…)`). Après 101300⁻¹, les 4 corps sont ceux de M12. La garde laisse donc passer, et l'inverse remet les corps d'**avant M12** (20261130020000, 200100, 20261130160100, 200110).
- Résultat : D3 (date JJ.MM.AAAA) et D8 (« Fahrzeug ») disparaissent alors que `fuhrpark:glocke_lot2_1205` est **AN** en prod depuis 11:20Z. Les inverses de M12 eux-mêmes, 100200⁻¹ et 100910⁻¹, refusent 55000 sous cette clé. 201960⁻¹ contourne donc leur garde. C'est la classe de défaut de la décision 120 (« inverses qui effacent ») et de D77.
- **Preuve PGlite** : sonde K1 temporaire, jamais commitée et retirée. Monde entier du dépôt, `fuhrpark:glocke_lot2_1205` = an, `zwilling:signal_regler_1204` absente, transaction annulée. Résultat identique en **UTC et en Europe/Berlin** :

  | étape | [marque M12 D3/D8, ligne T6a] sur les 4 _fz_* |
  |---|---|
  | après la pose (201960 + 101300) | [oui, oui] ×4 |
  | contrôle : 100200⁻¹ sous la clé M12 AN | **55000** (la garde de M12 mord) |
  | après 101300⁻¹ | [oui, non] ×4 (= M12, correct) |
  | après 201960⁻¹ | **passe sans erreur** → [non, non] ×4 (M12 effacé) |

- Le banc **a16 ⑤** (d5ac5e2efe, dernier `it`) **photographie ce défaut comme attendu** : après INV2 puis INV, il exige les corps de `QUELLE`, c'est-à-dire d'avant M12. g6 ② ne le voit pas, parce que sa chaîne à rebours joue aussi les inverses du train20 juste après ceux de l'int6, et que l'état final redevient cohérent.
- D78 demandait la « forme D77 b ». D77 b (200140⁻¹, bien faite par P8 en c295f1b69e) refuse tant que le corps **≠** celui que la migration a posé. Pour 201960⁻¹, P8 a écrit l'inverse : un refus si le corps **∈** l'ensemble 101300. Ce n'est pas la même garde.
- Correction proposée (à décider par M3) : la garde de 201960⁻¹ prend la vraie forme D77 b. Elle refuse 55000 tant qu'un des 4 corps n'est pas **exactement** celui posé par 201960 (3084f477…, 4b18b35e…, 7caa3ef6…, ae0e140d…). Ou bien, pour un corps égal à celui de M12 (1568457f…, 8a37bec8…, 763d7d9b…, 3d330714…), on le laisse en place, puisque c'est déjà l'état d'avant 201960 dans l'ordre de pose réel. Le dernier `it` de a16 ⑤ change alors d'attente : c'est une assertion à relire. Les fichiers de migration ne changent pas, seul le fichier de rollback change. **La pose elle-même ne joue aucun inverse : K1-1 ne touche pas la prod tant qu'on ne fait pas de retrait.** Mais un retrait de l'int6 fait selon sa propre fiche (101300⁻¹ puis 201960⁻¹) casserait le lot 2 de M12 en prod.

**K1-2 (à écrire au §5, ne bloque pas) : transitoire entre 201960 et 101300.** 201960 n'a pas de garde de base. En prod, elle écrase les corps de M12 (clé AN) jusqu'à ce que 101300 passe. Si 101300 échoue (garde 55000 ou erreur), la prod garde les corps sans D3/D8. Les seuls appelants sont les crons `fuhrpark-*` (4 h et 5 h UTC, minutes 0, 9, 19, 27, 39), et les `_fz_*` ne sont exécutables par personne. Les deux fichiers passent donc sans difficulté dans une même fenêtre %15 (minutes 2 à 13), hors 4 h et 5 h UTC. Conseil pour M3 : les jouer **dans une seule transaction**, ou avoir 101300⁻¹ / 201960⁻¹ prêts. En cas d'échec de 101300, rejouer **100200 et 100910** remet M12. Ne pas utiliser 201960⁻¹ (K1-1).

**K1-3 (OK) : preuve 137 A.** 2a6dfe85c4 (train21) et 6edf9df64a (29-bis) sont ancêtres de la tête, et les lots 29 et 32 aussi. Les 18 migrations hors prod = les 16 de l'int6, 101100 (dans la prod mais pas dans le front train21, ce qui est normal : lot « migration seule ») et 101300. 101100 et son inverse sont **à l'octet** ceux de 6edf9df64a. Mes bancs ont tourné après la dernière fusion (ci-dessous).

**K1-4 (OK) : preuve 137 B.** Mon croisement indépendant (fonctions définies par les migrations afd5b1e51c → 2a6dfe85c4, plus 101100, face aux migrations de l'int6) ne trouve que les 4 `_fz_*` de 201960, c'est-à-dire D78. `material_bestand_ticken` relève de D77 (200140⁻¹), avec une bonne garde (md5 ≠ 941feaa8…). Le recouvrement lot 32 × T8 (clé et catalogue) et afd5 × T15 (⑥) sont bien nommés dans le rapport. 29-bis et train21 n'ont aucun objet SQL commun.

**K1-5 (OK) : 101300 lui-même.** La garde en tête n'accepte, pour chaque corps, que M12 ou 201960 ; sinon 55000 et rien n'est écrit. Corps posés = M12 à l'octet + les lignes T6a de 201960 : c'est jugé par a16 ⑤ ①, que j'ai rejoué vert. Les droits sont réémis, il n'y a ni DELETE ni DROP. L'inverse donne 55000 sous `zwilling:signal_regler_1204` AN et rend M12 à l'octet.

**K1-6 (OK) : D77.** 200140⁻¹ refuse tant que le corps ≠ 941feaa8…. Les deux bancs de l'int5 (a1-t45 ③, t45 ⑨) ont reçu des ajouts seulement, sans assertion retirée.

**K1-7 (OK) : assertions.** La seule assertion changée est T15 ⑥, `toBe(false)` → `toBe(true)`, conforme à la décision 132 (afd5b1e51c fait que tSpeichern écrit l'ADAC). Elle devient plus forte, pas plus faible. Aucune borne n'est relevée.

**K1-8 (OK) : merges.** J'ai comparé chaque merge à l'arbre automatique (`git merge-tree`). Les écarts portent seulement sur les registres (ETAT-CIBLE, manifeste `ausstehend`, LIENS lauf4 régénérés) et sur deux listes de bancs (`ohne` de netz-echt-alles, NACH de vertretung) : ce sont des unions. netz-echt-alles gagne un `expect`. Les merges de 08fbe1140e, 92fc1205c6 et afd5b1e51c sont automatiques sans écart.

**K1-9 (OK) : intouchables et paie.** Par rapport à la prod 2a6dfe85c4, aucun changement dans src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, le CSS commun ni src/lib/lohn.js. Les migrations « paie » de l'int6 (200300, 201980) n'ont pas changé depuis d78e40c894, la tête relue par R17. Aucune migration de l'int6 n'écrit dans `read_from` : elles lisent les clés seulement.

**K1-10 (remarque) : `zwilling:schritt_steuerung_1204`.** Le rapport dit seulement « avec l'int6 posée ». Il faut ajouter la condition de M3 (STAND §7) : seulement **après la vérification par la propriétaire de `netz_schritt_steuerung_ende_katalog()`**. La clé reste AUS à la pose, et la livraison ne l'allume pas.

**K1-11 (remarque) : périmètre non rejoué par K1.** Je n'ai pas rejoué lauf4 entier, audit+design, fuhrpark 206 fichiers, deckel ⑤ mesuré ni Chromium. Je reprends ici les chiffres de P8. t45-bestand ⑦ (borne de 1000 ms) est **vert** dans mes deux passages (UTC et Berlin), en file courte.

## Bancs K1 sur 51df857101 (`--maxWorkers=1`, UTC PUIS Europe/Berlin)
- a16-signal-regler-waechter (⑤ D78 compris), g6-inverse-gardes, a16c-ordre-de-pose : **18/18 UTC**.
- lot2-d7-d8-d10 (M12), vertretung-pglite, t15-adac-bis-spiegel, netz-echt-alles, a16c-inverse-gardes, a16c-ausfuehren-marken, a16-verantwortung-motor, a1-t45-inverse-garde, t45-bestand-niedrig-server : **104/104 UTC**.
- Les 12 fichiers en Europe/Berlin : **122/122**.
- Sonde K1-1 : défaut reproduit en UTC et en Berlin (tableau ci-dessus).
- db-manifest vergleich : **0 écart** (3170 acceptés).
- Build D70 (les 4 VITE_SUPABASE_* factices) : **140 assets**. grep de dist/ : 0 sous-domaine de projet `*.supabase.co`. Les seules occurrences sont la CSP générique `*.supabase.co` et l'hôte factice. dist/ est ignoré par git, supprimé après le build, jamais commité, et aucune valeur n'a été affichée.

---
## Addendum K1 (05.12 14:06Z) : la prod a bougé après ma relecture
**K1-12 (s'ajoute au NON) : 137 A n'est plus tenue.** Le train22 est EN PROD depuis 13:30Z (journal : front **e3873c04c0**, base inchangée). 51df857101 ne le contient pas.
- La correction de K1-1 doit donc aussi fusionner e3873c04c0, puis refaire les bancs en UTC et en Berlin.
- Croisement 137 B, que j'ai fait à l'avance (2a6dfe85c4 → e3873c04c0 contre la tête int6) : **aucune migration neuve**. Le train22 ne porte que les fichiers du 29-bis (101100, son inverse, l'inverse de 000520), **identiques à l'octet** à ceux de l'int6. Il n'y a donc aucun objet SQL commun.
- `git merge-tree` donne 3 conflits, tous des registres ou des listes : LIENS-LAUF-4.json et LIENS-PLAN.json (à régénérer par les générateurs, D61), vertretung-pglite (union D59). ETAT-CIBLE, manifeste et netz-echt-alles fusionnent sans conflit, mais il faudra vérifier qu'ils ne gardent aucun doublon (t12, manifeste).
- Je relirai la nouvelle tête sur trois points : K1-1, la fusion de e3873c04c0 et les bancs.

## Addendum K1 (05.12 14:40Z) : la prod a encore bougé (lot Admin, train23)
**K1-13 (remplace la cible de K1-12) :** la prod du journal est maintenant le front **8de73ed3ef** (train23, M12 lot 3, qui contient e3873c04c0) + **102200** (lot Admin, m10/zwilling-admin-voll-1205 @9544f12474, migration seule). La prochaine tête de l'int6 doit contenir **8de73ed3ef ET 9544f12474**. C'est la même règle que pour le 29-bis (lot « migration seule »).
Croisement 137 B, que j'ai fait à l'avance contre 51df857101 :
- **Fonctions** : 100930 redéfinit `fuhrpark_fristen_ticken`, 100940 redéfinit `_mat_miete_soll`, 102200 redéfinit `tagesbericht_dialog_gf` et crée `zwilling_admin_voll_an`. **Aucune** n'est redéfinie ni appelée par les 18 migrations et inverses de l'int6. Le recouvrement SQL est **vide**. Les 4 `_fz_*` de D78 ne sont pas retouchés par le lot 3, donc les md5 de base de 101300 restent ceux de M12, lot 2.
- **Fichiers** (`git merge-tree`) : avec le train23, conflits sur LIENS-LAUF-4/PLAN (à régénérer, D61), ETAT-CIBLE.json/.md (union D59) et vertretung (union). Avec le lot Admin : ETAT-CIBLE.json/.md, vertretung et le manifeste `ausstehend` (union). Ce sont des registres et des listes seulement.
- **Clé** : `zwilling:admin_voll_1205` (AN en prod). Aucune migration de l'int6 ne la lit.
Ce que je relirai sur la nouvelle tête : K1-1, les fusions de 8de73ed3ef et de 9544f12474 (unions sans doublon, t12, manifeste), et les bancs en UTC puis en Berlin.

---
# Relecture du delta 51df857101 → 08003c70d5 (K1, 05.12 17:25Z)
- **SHA relu : `08003c70d5`** (« P8-int6-pret », inbox/M3/20261205T170841Z), en avance rapide depuis 51df857101. Commits : 5cdaf24f27 (fusion de 8de73ed3ef), 3e5f9d0d78 (fusion du lot Admin 9544f12474), 22d5e1f817 (K1-1), c98aad1ddf (g6 ② : ordre de retrait réel), 08003c70d5 (lauf4).

## Verdict : **K1-1, K1-12 et K1-13 sont LEVÉS ; la porte reste NON à cause de K1-14 (la prod a encore bougé, et la fusion à venir touche du code).**

**K1-1 levé.**
- La garde de 201960⁻¹ (voie a de M3) fait un **contrôle global avant toute écriture**. Pour chacune des 4 `_fz_*`, il n'admet que **deux corps, propres à cette fonction** :
  - le corps posé par 201960 ;
  - le corps que l'inverse rend lui-même.
  Tout autre corps donne 55000 et rien n'est écrit. Le bloc est en tête, après la garde de clé et avant tout `create or replace`.
- J'ai recalculé les md5 de mon côté, à partir des fichiers (script K1, même découpe du prosrc que les bancs) :
  - posés par 201960 = 3084f477…, 4b18b35e…, 7caa3ef6…, ae0e140d… ;
  - rendus = f2d28c96…, 0725754a…, c079743c…, b32491de… = les corps de 20261130020000, 200100, 20261130160100 et 200110 = les corps écrits par l'inverse lui-même, à l'octet.
  La provenance est écrite en commentaire.
- **Ma sonde K1-1 rejouée** (monde entier, lot2 et lot3 AN) : après 101300⁻¹, 201960⁻¹ donne **55000**, et les 4 corps de M12 restent intacts (D3/D8 présents). Résultat identique en **UTC et en Berlin**.
- a16 ⑤ : le dernier cas passe de « passe, corps d'avant M12 » à « **55000, M12 intact** ». C'est une assertion renforcée, acceptée par M3 à 16:04Z. S'y ajoutent les cas de la voie (a), qui passent tous :
  - posé ×4 → passe ;
  - rendu ×4 → passe sans rien changer ;
  - mélange → 55000, 4 md5 inchangés ;
  - corps d'une autre fonction → 55000 ;
  - deux mutants (ancienne garde, « tout corps ») font tomber la vérification.
  ①–④ ne changent pas.
- g6 ② ④ :
  - 201960⁻¹ refuse à sa place, puis la chaîne continue. Rejoué après le train20, il passe sans changer un octet.
  - PROD_ZWISCHEN reçoit 102200, 100930 et 100940, par ajout. La seule ligne retirée est la liste, prolongée.
  - Le monde SANS et le re-aller restent exigés à l'octet.

**K1-12 et K1-13 levés pour 8de73ed3ef et 9544f12474.**
- Les deux sont ancêtres de la tête.
- Résolutions comparées à l'arbre automatique : les écarts ne portent que sur LIENS-LAUF-4/PLAN, ETAT-CIBLE.md/.json, vertretung et le manifeste.
- Unions vérifiées :
  - aucune migration perdue ni en double dans vertretung ;
  - manifeste : 0 ligne perdue ;
  - JSON valides ;
  - les seules lignes ETAT-CIBLE « absentes » sont remplacées par une version plus complète : la ligne unique `zwilling:schritt_steuerung_1204` (note c, comme pour 51df857101), la ligne `netz:zurueck_garde_1205` de la prod (à l'octet ; 9544f12474 portait une version plus ancienne), et la bemerkung T1 prolongée par T1-greffe (préfixe identique).
- Intouchables et lohn.js inchangés contre 8de73ed3ef.
- **a16e** (100930 × 101300, 4 états, lot2 AN) : vert. Il couvre l'appel de `_fz_fs_soll` par `fuhrpark_fristen_ticken`.

**K1-14 (bloque la porte) : la prod est maintenant le front `4673c252db`** (train24, 16:49Z : Mein Zwilling, M9, fichiers du lot Admin ; migration **112300**). 08003c70d5 ne la contient pas.
- 137 B, croisement fait à l'avance :
  - 112300 crée `tagesbericht_mein_zwilling_lesen` (neuve). Elle n'est ni redéfinie ni appelée par l'int6 : **pas de recouvrement SQL**.
  - **Mais `git merge-tree` donne des conflits de CODE** sur `src/modules/tagesbericht/components/NetzCockpit.jsx` et `NetzRegelTest.jsx`. S'y ajoutent ANKER-APP-A-POSER, LIENS-LAUF-4/PLAN, ETAT-CIBLE.json/.md, vertretung et le manifeste.
  - Fichiers communs aussi sans conflit : dialog-pglite, tagesbericht-basis-pglite, zwilling-admin-voll-1205-pglite.
- Selon D136 et 137 B, une résolution à la main dans du code donne une **relecture obligatoire de la fusion**. Je la ferai dès « P8-int6-pret » sur la tête qui contient 4673c252db. Je relirai seulement cette fusion (les deux composants, les bancs Netz/Cockpit et Mein Zwilling, les unions) et les bancs en UTC puis en Berlin.

## Bancs K1 sur 08003c70d5 (`--maxWorkers=1`, UTC PUIS Europe/Berlin)
- Les 12 fichiers de test du delta, hors navigateur, plus a16c-ordre-de-pose, lot2-d7-d8-d10 et t12 : **15 fichiers, 194/194 UTC ; 194/194 Berlin**. Cela comprend a16 (⑤ nouveau), a16e, g6, vertretung, dialog, tagesbericht-basis, zwilling-admin-voll, lot3-serveur et l6-v2.
- Les 4 fichiers navigateur du delta (lot3-fuhrpark, assistent-format, miete-leiste, projekt-lesend ; variables factices, `BANK_TMP` dans mon scratchpad) : **25/25 UTC ; 25/25 Berlin**.
- Sonde K1-1 : 55000 et M12 intact, en UTC et en Berlin. Elle est retirée, jamais commitée.
- db-manifest vergleich : **0 écart** (3172 acceptés).
- Build D70 : **140 assets**, 0 sous-domaine de projet dans dist/ ; dist/ supprimé.
- Je n'ai pas rejoué : fuhrpark 1612, lots 456, audit+design 1284, lauf4 entier. Je reprends les chiffres de P8.

**K1-10 levé (05.12 18:45Z, ordre de la propriétaire, ETAT de M3).** Le catalogue netz_schritt_steuerung_ende_katalog() a été relu : 21 conditions, sans argent ni paie. `zwilling:schritt_steuerung_1204` s'allume juste après la pose de l'int6. Rien ne change pour la relecture. Mon verdict suivant attend toujours une tête qui contienne 4673c252db (K1-14).

---
# Relecture de la fusion du train25 (K1-14) — int6 **f7dcc0fc8d** (K1, 05.12 19:58Z)
- **SHA relu : `f7dcc0fc8d`** (« P8-int6-pret », inbox/M3/20261205T194401Z), en avance rapide depuis 08003c70d5. Commits : 7ab27d7bbb (fusion de m3/train25-1205 @9a974c34a3 = prod 4673c252db + M13 e2, NZ berichte-leer, B, M12 lot 4), 7c8a8ec6c8 (règle de M9 : le 4e ✖ passe par netzIc), f7dcc0fc8d (lauf4).
- Périmètre : seulement cette fusion et le commit 7c8a8ec6c8. Le reste de l'int6 a été relu plus haut, avec K1-1, K1-12 et K1-13 levés sur 08003c70d5. Les deux composants n'ont pas bougé dans l'int6 depuis.

## Verdict : **GO** (K1-14 levé). Il ne reste aucun constat bloquant sur l'int6.

**K1-15 (OK) : 137 A.** La prod du journal (front 4673c252db, base + … + 112300) est ancêtre de la tête, par 9a974c34a3. La tête contient **aussi** le train25 (9a974c34a3), qui n'est pas encore posé, et donc B. **Conséquence pour la pose : l'int6 ne peut partir qu'avec le train25 ou après lui.** Si M3 posait l'int6 seule, le train25 entrerait avec elle. Mes bancs ont tourné après la fusion.

**K1-16 (OK) : 137 B.** La seule migration du delta est 112300 (`tagesbericht_mein_zwilling_lesen`, neuve). Elle n'est ni redéfinie ni appelée par l'int6. Les md5 de base des 13 fonctions ne changent pas, puisqu'aucune migration de l'int6 ni de la prod n'a bougé.

**K1-17 (OK) : conflits de CODE, relus ligne à ligne.**
- **NetzCockpit.jsx.** Toutes les lignes propres à l'int6 et toutes les lignes propres à la prod (au sens « absentes de la base commune ») sont présentes dans la tête, et aucune ligne n'est nouvelle : c'est une union stricte. Les deux seules lignes de la prod remplacées sont la signature de `WasWaereKarte` et son appel. La version de l'int6 garde tous les paramètres de la prod et ajoute `lastRepo`.
- **NetzRegelTest.jsx.** Les 6 lignes en conflit (✖ ×4, ↩, ⏳/▶) sont recombinées en `glob ? <LinienIcon …/> : netzIc("…", li)`. `netzIc(e, false)` rend `e` à l'octet (netzLinien.jsx l.49-50). **Clés AUS** (`glob` = zwilling rejeu global, `li` = netz:audit_bild_1205) : chaque bouton rend la chaîne d'hier. **Sous `li` seul** : l'icône de M9, comme en prod. **Sous `glob`** : la carte premium de l'int6, comme avant la fusion. La ligne ⏳/▶ garde le cas `rechnet.global` de l'int6 dans les deux branches. 7c8a8ec6c8 applique la même forme au 4e ✖ (bloc du résultat global, propre à l'int6). « ✔ Übernehmen » n'est pas touché : c'est le reliquat connu, déjà en prod.
- **Registres et listes** : ETAT-CIBLE.md/.json ne perdent que la ligne du lot 32 (note c, ligne unique `zwilling:schritt_steuerung_1204`) et la bemerkung T1 de la prod, prolongée par T1-greffe. vertretung : aucune migration perdue, ni de la prod ni de l'int6. Manifeste : 0 ligne perdue. JSON valides.

## Bancs K1 sur f7dcc0fc8d (`--maxWorkers=1`, UTC PUIS Europe/Berlin ; variables factices, `BANK_TMP` dans le scratchpad)
- Tous les fichiers de test qui citent NetzCockpit, NetzRegelTest, netzLinien ou audit_bild (45 fichiers) :
  - hors navigateur : **33 fichiers, 951/951 UTC ; 951/951 Berlin** ;
  - navigateur : **12 fichiers, 72/72 UTC ; 72/72 Berlin**.
- zwilling-verteilung-1204-browser, seul (rouge de temps annoncé par P8 en Berlin, 1000–1037 ms pour une borne de 1 s) : **vert en UTC et en Berlin**. Aucune borne touchée. Remarque : ce banc est près de sa borne sous charge ; à surveiller, sans bloquer.
- Je n'ai pas rejoué : netz 660, audit+design 1306, lauf4, manifeste ni build sur cette tête. Ce sont les chiffres de P8. Le delta ne touche aucune migration, et manifeste et build étaient verts sur 08003c70d5.

## Pour la pose (§5), rappel des points K1
- K1-2 : 201960 puis 101300 dans la même fenêtre %15, hors de 4 h et 5 h UTC, idéalement dans une seule transaction.
- Retrait de l'int6 seule : 101300⁻¹ seulement. 201960⁻¹ refuse 55000, ce qui est voulu.
- K1-15 : l'int6 part avec le train25 ou après lui.
- K1-10 levé : `zwilling:schritt_steuerung_1204` s'allume juste après la pose (ordre de la propriétaire, 18:45Z).
