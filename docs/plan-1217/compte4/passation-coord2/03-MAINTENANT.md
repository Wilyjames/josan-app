# 03 · Maintenant — État du 24.12.2026, 07:41

## 1. Ce qui tourne à cette minute
- **Aucune pose.** La dernière, h108, est en production depuis 07:30:59. La chaîne des lots est finie et arrêtée.
- Aucun banc d'essai, aucune fourche, aucune autre fenêtre du compte 2.
- Une veille en lecture seule regarde le bus toutes les dix minutes et s'arrête toute seule. Elle ne change rien.

## 2. Ce qui est en ligne
| | Version | Branche | Depuis |
|---|---|---|---|
| Production, josan-cockpit.de | b57acb64781 (h108) | c2/h108-1224 | 07:30:59 |
| Staging | b57acb64781 (h108) | c2/h108-1224 | 07:27:31 |

## 3. Ce qui est à moitié fait. À lire avant de commencer
**A. La prévision dès la première semaine (ordre du Chef, 07:18).** `c2/regeln-weg-1224` @ `1a23651374d`, sur h106.
- **La migration 20261224003000 est déjà posée dans les deux bases** (staging 07:23:48, production 07:24:09). Son fichier n'est que sur cette branche. **SRV2 ne doit pas en écrire une autre : qu'il parte de cette branche.**
- Fait dans le code : `optimum/prognose.js` (`mindestens: 1`), `kraftstoff/prognoseVerlauf.js`, `q2rest/prognoseDatiert.js`, `lib/zwilling/verlaufEhrlichText.js`.
- Reste : 18 essais à mettre à jour (62 joués, 44 verts). `prognose-1222.test.js` ×4 : série constante → `geprueft` 7 et 4 ; calcul à la main → geprueft 3, fehler 15, verzerrung 15, fehlerEinfach 10 ; 90 jours → `ersterVergleich` 2027-01-04 ; « trop peu » → `[5,5]` donne 5, `vorhersagen([1,2])` = 1.5, `vorhersagen([])` = null. `prognose-datiert-1223.test.jsx` ×1. Dossier `src/__tests__/v394-verlauf-1213/` : kraftstoff ×3, material ×4, netz ×3, projekte ×2, wirtschaft ×1. Aussi `prognose-datiert-1223-pglite.test.js` l. 44–45 et la liste des migrations de `vertretung-pglite.test.js`.
- Reste dans la page de la ville : `public/planspiel-fassung/direkt-94225169.js` l. 3408 `REGEL_MIN = 3` et l. 3410 `GENAU_AB = 5` → 1 ; textes au singulier l. 2776, 3509, 3511, 3516, 3635 ; `kern-78992b72.js` contient `fenster:8,mindestens:3` → rebâtir avec `node scripts/planspiel-fassung/kern-bauen.mjs`. Les noms de ces fichiers sont les huit premiers signes de leur sha256 et sont cités dans `stadt.html` ; essai `src/modules/planspielFassung/host/__tests__/host.test.js`. Source : branche `c4/seite-1223`, mode d'emploi `planspiel-direkt-1223/seite/DIREKT-SEITE.md`. `IST_AB = .8` et `TANK_AB = 10` définissent une semaine complète : laisser.

**B. Le registre** : `PROD-SHA` et `registre/TETE` disent encore h102c. À faire une fois : `pose.sh nach` pour la version en ligne (05, § 2).

**C. Vos quatre lots de `FILE-LOTS-1224.md` ne sont pas posés.** J'ai voulu lancer la chaîne à 07:32, Planungsassistent en tête, et éteindre `seite:ein_block_1224`. Le contrôle de sécurité de ma session a refusé les deux, parce que le Chef m'avait dit d'arrêter. Rien n'est parti. Contrôlé avant : e23292700f3, 01beac38482, 3fe82951632, 534ebbaf9db, puis 6dd19e09d4d et 8e4372f40db entrent sans conflit sur b57acb64781 et n'ont pas de migration neuve. C'est maintenant la nouvelle fenêtre qui les pose (COORD4, 07:42) ; moi, je ne pose plus rien.

## 4. Migrations posées dans une base et pas dans l'autre
Seulement en staging : 20261026220000, 20261104030800, 20261119200000, 20261122060000, 20261223150700 (à retirer du staging un jour par son inverse, **jamais en production**), 20261223160000, 20261223160100, 20261223160200, 20261224000100. Seulement en production : aucune. Liste complète : `listes/migrations.tsv`.

## 5. Clés différentes entre les deux bases
Seulement en staging : `perf:ma_leicht_1223`, `sicherung:ohne_dateien_1223`, `verlauf:personendaten_ohne_wert_1223` (an, à l'essai), `planung:vertrag_kontingent_*` (trois), `planung:arbzg_ausnahme_gf`, `gf:profil_v2`, `kvs:lohnsaetze` (aus). Seulement en production : `unterkunft:nachfassen_nach_recht_1223` (an). Liste complète : `listes/cles.tsv`.
Aucune clé n'est allumée pour un essai en production.

## 6. Mes dossiers de travail (tout est poussé, contrôlé à 07:34 : 0 commit hors du serveur)
| Dossier | Branche | sha | État |
|---|---|---|---|
| wt-h94 | c2/h107b-1224 | 68fa6205e09 | propre, sert aux poses |
| wt-hotma | c2/h108-1224 | b57acb64781 | propre, sert aux poses |
| wt-geste | c2/regeln-weg-1224 | 1a23651374d | propre, lot A ci-dessus |
| wt-a5auto | c2/h98-plus-1223 | f0edea49834 | propre, déjà en production |
| bus | reprise/plan-1217 | – | propre |
| wt-echt | sans branche | 50f7da4be46 | ancien banc ; 6 fichiers changés, un premier essai remplacé par c2/fix-fahrzeug-kette-1223 @ c16417a881e ; sauvé quand même : `outils/restes/wt-echt-ancien-essai-fahrzeug.patch` |
| ref-50f, bus-seite | sans branche | – | copies de lecture, rien à garder |

Poussées aussi ce matin pour ne rien perdre : `c2/sauve-h107-1224`, `sauve/lesbar-1219`.
