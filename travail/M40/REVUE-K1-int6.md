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
