# fix-r3 · TB.2 · A+2b r3 et FIX10 r2 (verdict k97p) · 25.11.2026

Aucun push, aucun message bus, aucune pose, aucune écriture en base.

## Têtes
- tb2/a2b (/home/user/tb2-a2b) : **672475afcc** (sur 03ead9c5b2)
- FIX10 (/home/user/tb2-fix10) : **990f5344f5** (sur eb1fb47c25)

## Empreintes md5
- migration 20261125330000_tagesbericht_hinweis_angaben.sql : **d23eb8209a7953fde52209b8e6f22059** (avant : 7b6c77ee5684…)
- inverse 20261125330000_tagesbericht_hinweis_angaben_inverse.sql : **326b7ea7e05a316817f7707b04ff8f7b** (inchangé)
- Aucun md5 n'est épinglé dans le dépôt (ni manifeste, ni banc, ni fixture). Le manifeste
  (manifest-abweichungen.json) liste des objets : les signatures sont inchangées, donc il ne bouge pas.

## Ce qui a changé
- A1 : `bestaetigen(p_fassung)` garde ses contrôles 42501 (module non installé, puis datenschutz_konto),
  puis lève toujours 22023 « Veraltete Fassung – bitte die Seite neu laden. ». Rien n'est écrit.
  L'inverse rend déjà le corps de 100000 mot pour mot, il n'a pas changé. En-tête de la migration et ⑤ réécrits.
- A2 : « Verstanden » envoie `angaben.fassung`. La Fassung affichée est la même.
  L'échéance de la carte (`faellig`) garde, elle, le max.
- A5 : quand « Verstanden » est désactivé, le motif s'affiche en `<p class="tb-datenschutz-grund">` sous le bouton,
  avec title et aria-describedby. Trois motifs : « Wird gespeichert … », « Der Hinweistext wird geladen … »,
  « Der Hinweistext konnte nicht geladen werden – bitte die Seite neu laden. ».
- A4 : `key={version}` est retiré. Le formulaire garde son stand d'origine.
  - Si la saisie n'est pas modifiée, ou si elle est déjà égale au stand neuf, il suit la version neuve.
  - Sinon il garde la saisie et affiche ANGABEN_NEUER_STAND avec le bouton « Gespeicherten Stand laden ».
    « Speichern » envoie la version d'origine : PT409, puis « Neu laden ».
  - « Neu laden » (PT409) remet le formulaire à zéro, comme avant.
- A3 : pas de code. La fiche docs/schalter/tagesbericht-datenschutz.md dit l'ordre « Client zuerst, dann
  Text-Migration ». Le contrat est aligné.
  À noter : le commentaire de konstanten.js:89 dit encore « la migration est posée avant le code ». Je ne l'ai pas
  touché (consigne « pas de code »).
- F1 : TagesberichteTeam marque `aktiv:false`. StammEditor écarte ces comptes, sauf s'ils sont déjà connus du Stamm
  (zuordnungen ou personen).
- Hors périmètre, noté seulement : `.btn-ghost:hover` global (styles.js:1246, primDeep 4,20:1 sur fond clair teinté)
  touche tous les autres `.btn-ghost`.

## Tests (flock banc.lock, --maxWorkers=1)
- A+2b, 10 fichiers, **776/776 verts** (a2b-2.log) : datenschutz-hinweis, hinweis-angaben, hinweis-angaben-pglite
  (la migration, l'inverse aller-retour), datenschutz-pglite, repository, styles, ansichten, team-cockpit,
  audit-knopf-ohne-grund, audit-schirm-rendu.
  Le 1er passage (a2b-1.log) avait 1 rouge dans styles.test : le motif utilisait `.tb-stand-grund`, qui appartient
  à §17. Corrigé avec la classe propre `.tb-datenschutz-grund`.
- FIX10, 3 fichiers, **50/50 verts** (fix10-1.log) : stamm-editor, team-kalender, audit-knopf-ohne-grund.
- Banc navigateur abbrechen-kontrast-hover : **2/2 verts** (browser-1.log). Lancé seul, après les autres.
- eslint : aucune erreur neuve. Les erreurs restantes (react-refresh, preserve-manual-memoization) existaient déjà.

## diff --stat
### tb2/a2b 672475afcc
 docs/schalter/tagesbericht-datenschutz.md          |  3 +-
 docs/tagesbericht/VERTRAG-STUFE-A.md               |  9 ++--
 .../__tests__/datenschutz-hinweis.test.jsx         | 39 +++++++++++++++++-
 .../__tests__/hinweis-angaben-pglite.test.js       | 30 ++++++++++----
 .../__tests__/hinweis-angaben.test.jsx             | 38 ++++++++++++++++-
 .../tagesbericht/components/DatenschutzHinweis.jsx | 27 ++++++++++--
 .../tagesbericht/components/HinweisAngaben.jsx     | 48 +++++++++++++++++-----
 src/styles/tagesbericht.js                         |  1 +
 ...20261125330000_tagesbericht_hinweis_angaben.sql | 17 +++++---
 9 files changed, 178 insertions(+), 34 deletions(-)
### FIX10 990f5344f5
 src/modules/tagesbericht/__tests__/stamm-editor.test.jsx  | 14 ++++++++++++++
 src/modules/tagesbericht/__tests__/team-kalender.test.jsx | 13 ++++++++++++-
 src/modules/tagesbericht/components/StammEditor.jsx       |  4 +++-
 src/modules/tagesbericht/components/TagesberichteTeam.jsx |  9 +++++++--
 4 files changed, 36 insertions(+), 4 deletions(-)
