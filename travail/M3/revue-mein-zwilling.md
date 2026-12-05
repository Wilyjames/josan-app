# Relecture indépendante — « Mein digitaler Zwilling » (R17), par M11, 05.12

**Verdict : GO sur 8425b97434** (mise à jour 05.12 ~16:00Z).

- Historique : NON sur d2cf5ab701 pour un seul rouge causé par le lot (plus bas). 8425b97434 le corrige, et rien d'autre ne change.
- Delta d2cf5ab701..8425b97434 : un seul commit, un seul fichier, `tb-ersatz-bericht-tag.test.jsx`, 2 lignes, et seulement des ajouts :
  - le lecteur `MZ` lit `docs/tagesbericht/MEINZWILLING-APP-PATCH.md`, qui existe, avec le même extracteur que les autres couches ;
  - la chaîne gagne `posen(…, MZ(app.basisZeilen))` après MOBILB, et le libellé « + MEINZWILLING » ;
  - l'assertion `.toBe(true)` reste entière : aucune borne relevée, rien de retiré.
- Rejoués sur 8425b97434, en UTC puis en Berlin : tb-ersatz-bericht-tag, app-kopplung, erfassungs-stand, mein-zwilling-1205 (client), m10-mein-zwilling-1205 (pglite et Chromium). 6 fichiers, **120/120** dans chacun des deux fuseaux.
- Le balayage complet, kontrollen, manifeste et build de d2cf5ab701 restent valables : la tête ne change qu'un banc.
- Le rapport R17 est maintenant à jour : tête 8425b97434, bancs remplis, l.719 paresseuse.
- 8de73ed3ef (prod du train 23) est absent de la branche à dessein, sur consigne de M3 de la fusionner à la pose (R17, 15:59Z). La preuve 137 A vaut donc pour la prod e3873c04c0 ; à la pose, il faudra la refaire sur 8de73ed3ef. GO pour **8425b97434**.

## Le rouge bloquant (sur d2cf5ab701 — corrigé en 8425b97434)
- `src/modules/todo/__tests__/tb-ersatz-bericht-tag.test.jsx` l.415 : l'assertion « App.jsx = base + A10 + … + GESPRAECH2 + MOBILB » énumère les couches `_patchStand` et ne connaît pas la couche MEINZWILLING [719, 6129].
  - Rouge dans le balayage, en UTC **et** en Berlin, puis rejoué seul : rouge en UTC et en Berlin sur d2cf5ab701, vert sur la prod e3873c04c0.
  - Correctif attendu : ajouter la couche MEINZWILLING à la chaîne `posen(…)` et au libellé, comme MOBIL-B l'a fait en ef7a74d1cf (2 lignes). Il n'y a ni borne à relever ni assertion à retirer ; le banc dit vrai, il ne connaît simplement pas la couche.

## Bancs (balayage 931 fichiers, TZ=UTC puis TZ=Europe/Berlin, l'un après l'autre)
- UTC : 11121/11319, 9 fichiers rouges. Berlin : 11308/11319, 2 fichiers rouges.
- Rejoués seuls, puis comparés à la prod e3873c04c0 :
  - tb-ersatz-bericht-tag : **causé par le lot** (voir plus haut) ;
  - lauf4 banc-last, banc-spielen, banc-befunde, banc-doublon, rappels p72-d1-20 (UTC seulement) : garde « TZ=Europe/Berlin attendu » ou tests sautés hors Berlin ; identique sur la prod ;
  - t45-bestand-niedrig, netz-perf-1202, netz-eskalation-deckel-1204 (UTC) et netz-signal-schwelle-1204 (Berlin) : mesures de temps sous charge pendant le balayage parallèle ; **verts rejoués seuls**. Aucune borne touchée.
- lauf4 `kontrollen --pruefen` : 0. `db-manifest vergleich` : 0 écart (2715 acceptés).
- Build factice (4 `VITE_SUPABASE_*` factices) : build 0, `dist/assets` = 140, 0 domaine réel dans dist/ ; dist/ non commité.

## Preuve 137
- **A** : le journal donne la prod e3873c04c0 (train 22), contenue dans d2cf5ab701 ; les bancs plus haut ont tourné après la fusion.
- **B** : avec le delta du train 22, le recouvrement se limite aux registres (ETAT-CIBLE, manifest-abweichungen, liens lauf4 régénérés) et à vertretung-pglite (NACH gagne seulement 20261205112300). Unions relues, aucune ligne de la prod perdue, aucune migration de la prod numérotée après 20261205112300.
- **C** : à faire par M3 à la pose (corps de fonction en staging et en prod).

## Liste de contrôle M3
- **Filtre serveur** : `tagesbericht_mein_zwilling_lesen()` est stable, security definer, `search_path ''`. Elle appelle d'abord `tagesbericht_konto()`, ce qui donne 42501 pour un module éteint, un anonyme, un profil absent ou inactif, ou un non-Büro. Ensuite, une clé ≠ `an` donne 55000. Migration md5 5dda2701b2af2864492a4c7b1ad6027e.
- **Pas de données d'autrui, ni de réglages, ni d'argent ni de paie** :
  - Schritte et Signale excluent paie et geld (`netz_schutz_klasse_von` et `netz_schutz_klassen`), et les Signale aussi `vorrat_ist_lohn`.
  - La Vertretung ne rend ni uuid ni grund : seulement le nom affiché et le rang.
  - Banc ⑦ : aucune table de paie lue (analyse statique, puis tables renommées).
- **Gestes** : seulement `ablaufGesten.weitergeben` et `auftragUebernehmen`, des RPC existants. Rien n'est écrit par la lecture.
- **État vide** : propre, et un échec de lecture affiche « nicht gelesen », jamais une liste vide.
- **Clé AUS = hier** : pas d'entrée de menu ni de navigation, aucun RPC. L'écran est en chargement paresseux (l.719), donc le module n'est pas même chargé.
- **Migration et inverse** : l'inverse renvoie 55000 tant que la clé est `an`, puis supprime la fonction. Il est testé (⑥).
- **App.jsx** : seules les lignes 719 et 6129 diffèrent de la prod. La couche `_patchStand` MEINZWILLING est posée, et `app-kopplung`/`erfassungs-stand` ne gagnent que cette couche. (Le rapport R17 dit encore « import statique » pour l.719 ; la tête a un import paresseux.)
- **Banc des droits** : mein-zwilling-pglite vert, UTC et Berlin.
- **Captures** : 12, données inventées. J'en ai relu 4 moi-même, qui couvrent les 3 profils, 390/1280 et clair/sombre (fuhrpark 390 clair, fuhrpark 1280 sombre, material 390 sombre, leer 1280 clair). Pas de débord, pas de héros, aucun chiffre d'argent ni de paie, contraste correct.

## Remarques non bloquantes
1. Les Aufträge suivent la règle G1 (`tagesbericht_auftrag_sicht`), plus large que « les fonctions du jour ». C'est cohérent avec l'écran Aufträge d'aujourd'hui, mais à savoir.
2. Un dossier dont une étape est stornée montre encore ses autres étapes ouvertes, alors que `netz_leitstand` saute le dossier entier.
3. (Réglé en 8425b97434 : le rapport R17 est à jour.)
