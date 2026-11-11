# RAPPORT — a/rev-koordination-1111 (poste n°31, M1.r31, propriétaire de `src/modules/koordination/**`)

## Reprise (11.11, 04:49Z) — tête trouvée 70719f19d1
Bancs rejoués à la tête, codes nus :
- `src/__tests__/rechte/rollen-inventar-wache.test.js` : 13/13, code 0
- `src/modules/koordination` + bancs koordination de `src/__tests__` : 91 fichiers, 1000 tests, code 0

## Lot 1 (wagon r31-1) — R6 relu et corrigé, 066-F3 vérifié
### R6 — `logic.js` (`berichtAnlageNachgereichtNotifs`)
- Trouvé à la relecture : la tête 70719f19d1 ne nommait plus de rôle (garde verte) mais RETIRAIT au Qualitätsmanagement
  la cloche de la pièce nachgereicht, qu'il reçoit en prod (train @ac82d59cc9 : `berichtLeser(schreibRechte).map(…)`,
  et `berichte_lesen` contient ce profil par défaut). Réduction de ce qu'un profil reçoit → interdit sans interrupteur.
- Corrigé (8a29e86ef) : la place lit le DROIT `berichte_lesen` (`berichtLeser` → `schreibRollen` de roles.js, appelée,
  non modifiée) ; aucun rôle nommé. L'alignement sur la cloche du rapport (décision du 07.10) est prêt derrière
  l'interrupteur `koordination:anhang_glocke_wie_bericht`, AUS par défaut → rien ne change en prod.
  Fiche : `docs/schalter/koordination-anhang-glocke-wie-bericht.md`.
- Pourquoi (PROTOCOLE §5) : « ce qui RÉDUIT ce qu'un profil voit … se livre derrière un interrupteur AUS ».
- Banc : `src/__tests__/rev-koordination-1111/r6-anhang-glocke-profil-fuer-profil.test.js` — chaque profil de
  `DROLE_LABEL` × (standard + `berichte_lesen` donné à chaque profil), AUS = liste de prod, EIN = cloche du rapport.
  Avant : code 1 (3 rouges sur 34). Après : code 0 (34/34).
- `scripts/rechte/rollen-inventar-bestand.json` et `src/lib/roles.js` : non touchés. Aucun droit manquant.

### 066-F3 — `components/GfCockpit.jsx:337`
- Déjà corrigée sur la branche (61c87d237) avec la ligne exacte du parcours (`npl.map((x) => ({ title, person, id }))`,
  l.356 garde le compte). Banc : `src/__tests__/rev-koordination-1111/f3-nicht-planbar-nennt-die-person.test.jsx`, vert.
- Le banc `.rouge` du parcours (`kompass-nicht-planbar-ohne-namen.rouge.test.js`, branche a/parcours-066-1111) n'est pas
  repris : son deuxième cas fige en dur la forme d'avant (`npl.length`) et resterait rouge par construction.

### Train
- `git merge origin/coord/train-ecrans-5` @ac82d59cc9 (train 29) → c022d94c5, sans conflit.

### Bancs du lot (codes nus, après fusion du train)
- R6 + mod-koordination-10 + rollen-inventar-wache : 3 fichiers, 49 tests, code 0
- koordination entier + bancs koordination/parcours-066 de `src/__tests__` + garde : 93 fichiers, 1048 tests, code 0
- 131 fichiers voisins (tout banc hors module qui lit `koordination/`) : 2304 tests, code 0
- eslint sur les fichiers touchés : code 0

## Migrations
Aucune.

## Interrupteurs (AUS par défaut)
- `koordination:loeschen_nur_poseur` (cc8a516515) — docs/schalter/koordination-loeschen-nur-poseur.md
- `koordination:anhang_glocke_wie_bericht` (8a29e86ef) — docs/schalter/koordination-anhang-glocke-wie-bericht.md

## Fautes hors périmètre (décrites dans src/__tests__/rev-koordination-1111/HORS-PERIMETRE.md)
X1 App.jsx:6078 · X2 todo/teamAufgabe.js:80 · X3 styles.js:12270 — à router sur le bus (lot 2).

## Lignes Co-Authored-By (règle §7, signalée par le chef)
Les commits 8a29e86ef et 2f9a3f353 (poussés) portent « Co-Authored-By: Claude <noreply@anthropic.com> » (sans
identifiant de modèle), comme les commits antérieurs de la branche. Laissés tels quels (aucune réécriture, aucun
force-push). Les commits suivants n'en portent plus.

## POINT D'ARRÊT (SAUVEGARDE §8, 11.11 08:50Z — arrêt sur ordre du chef de relève)
- Lot 1 (wagon r31-1) RENDU sur le bus et au chef : tête 2f9a3f353b, R6 vert, 066-F3 vérifié, train 29 fusionné.
- Rien en cours dans l'arbre de travail (aucun WIP de code).
- Fautes REÇUES sur le bus, NON traitées, NON acquittées (boîte M1.r31) :
  1. `20261111T040441Z-M2_p-gf-c-M1_r31-bw7y` — FAUTE PR-gf-c-05 Koordination : Unteraufgaben et Anhänge écrits en
     liste entière — deux gestes du même écran se défont (collision ; à corriger dans koordination, banc rouge avant).
  2. `20261111T040445Z-A_q-f22b-M1_r31-ohv4` — FAUTE F22b eslint bancs koordination : 1 erreur.
- Fautes hors périmètre revérifiées sur la tête (toujours présentes), NON encore routées sur le bus, bancs `.rouge`
  à écrire : X1 `src/legacy/App.jsx:6078` (→ A.u-app2) · X2 `src/modules/todo/teamAufgabe.js:80` (→ M1.c-divers1) ·
  X3 `src/styles.js:12270` (→ A.u-styles). Texte et correction : src/__tests__/rev-koordination-1111/HORS-PERIMETRE.md.
- Reste du poste : traiter les 2 fautes reçues ; router X1–X3 ; revue écran par écran (fonction, serveur, lenteur,
  collisions, CSS 390/820/1440) de TeamleiterBereich, GfCockpit, Entscheidungsfeld, BerichtLeser ; `npx eslint
  src/modules/koordination` (code 0 au dernier passage sur le module, l'erreur F22b est dans un banc).
