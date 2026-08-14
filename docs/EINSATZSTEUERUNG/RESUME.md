# CAPSULE — Einsatzsteuerung 360°

**Étape** E0 SOCLE · **Unité** U0.1 (l'identifiant sur la Schicht) · **TICK OUVERT**
Prochain défaut libre : **n152** (la série vient du dépôt, elle ne repart pas de 1)

## Ce que U0.1 doit prouver
Deux Mitarbeiter portant le même nom : le coût et la note tombent sur le bon.
Écrire les deux (nom + `maId`), lire l'identifiant d'abord, retomber sur le nom
pour les semaines anciennes. **Aucune migration** des semaines enregistrées.

## Déjà prouvé (chiffres, pas adjectifs)
- `src/modules/einsatzsteuerung/logic.js` écrit — pur, 119 lignes.
- Banc `__tests__/u0-1-maid-auf-der-schicht.test.js` — 8 familles F1→F8.
- eslint sur les 7 fichiers touchés : **EXIT=0** (lu nu, pas au travers d'un tube).
- Suite, tentative 1 : **ROUGE, 6 échecs** — 2 trouvailles réelles, corrigées :
  ① `unpackWeek` inventait `maId:""`/`abMaId:""` sur des cellules qui n'en
     avaient jamais eu → cassait l'invariant « aller-retour sans perte ».
     Corrigé : les identifiants ne sont restitués que si `x.length>4`.
  ② trois motifs allemands neufs sans leurs 5 traductions (I6) → ajoutés
     dans `src/i18n.auto.js` (fr/en/tr/pl/ro), et la phrase interpolée
     « N Mitarbeiter heißen so » est devenue une phrase FIXE + `anzahl`.
- Tentative 2 en cours (tâche `bcnwcyfoc`).

## Fichiers modifiés, non commités
`src/modules/einsatzsteuerung/logic.js` (neuf) · `.../__tests__/u0-1-…test.js` (neuf)
`src/lib/woche.js` (pack/unpack, index 4-5) · `src/lib/vortag.js` (2e porte d'écriture)
`src/lib/demoData.js` · `src/data/repositories/planung.js` (3e chemin, sidecar backend)
`src/i18n.auto.js` · `src/legacy/App.jsx` (appel seulement : setP, delP, Tag leeren,
addP, noteChip, teamKost)

## Action suivante exacte
1. lire `$SCRATCH/vitest.log` — le code de sortie **nu**, jamais au travers d'un tube.
2. si vert : `npm run deploy` en tâche de fond, puis g6 (`?cb=<BUILD>`, vérifier que
   le chunk chargé est bien `index-<BUILD>.js`), puis g7 mesure à l'écran.
3. commit d'une seule unité, français sans accents.

## Navigateur
Aucun onglet ouvert. Profil d'origine à restaurer : **aucun changement de profil
n'a encore été fait**. Cible : https://josan-cockpit.de

## Gardes armées par cette unité
**G8** (l'homonyme reçoit le coût/lit/note d'un autre) — banc F1, F3, F5.
Effet de bord assumé : `teamKost` lisait `gemeldet ∥ abgerechnet`, à l'envers de la
convention maison (`weekEinsaetze` : `abgerechnet ∥ gemeldet`). Aligné en passant,
à mesurer à l'écran avant d'en faire un défaut numéroté.

## Trois derniers commits
a5bc798 capsule autopilot : TEST 52 clos, curseur 53, TEST 53 arme
9ab6311 DEFAUT n151 : un conducteur sans permis, accepte sans un mot
801e767 capsule : TEST 52 en cours, les trois pas exacts pour trancher la synchro
