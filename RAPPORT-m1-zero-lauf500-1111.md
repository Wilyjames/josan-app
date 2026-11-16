# RAPPORT — M1.zero-lauf500 (11.11.2026)

Branche `m1/zero-lauf500-1111`, depuis la tête 32b `a/train-32b-assemblage-1111` @40765e9346.

## Rouge traité
`src/__tests__/lauf500.familie10.test.js` — « S238 · Vorschuss déduit DEUX FOIS · le REPOSITORY est idempotent : la 2e coupe du même mois est refusée ».
Cause : PR-lohn-c-01 (c-antraege-2, db6622ce85, fonte 68a9193116). Déjà remis au vert sur le 32b par A.chef-train (e33ca5e070), mais seulement en changeant la regex.

## Décision M1 (contrat)
**Le module a raison.** Après la 1re coupe, l'Antrag est `abgezogen`. Une 2e coupe ne relève donc pas d'un refus de droit (« nicht genehmigt ») : c'est un fait accompli. Le second Lohnbüro, qui travaille sur un écran périmé, doit lire « bereits im Lohn <mois> abgezogen (<montant>) ».
Le module ne change pas. Le banc suit le contrat et le resserre :
- le refus reste exigé, avec le **motif exact** : `bereits im Lohn 2026-08 abgezogen (500,00 €)` (le mois et le montant, pas seulement `.*`) ;
- **nouvelles assertions** sur l'invariant : après le refus, le magasin garde `status = abgezogen`, **une seule** entrée dans `abzuege`, une somme de **500 €** (pas 1000), et **une seule** notification `vorschuss_abgezogen` au Mitarbeiter.
Aucune assertion n'est retirée.

## Preuves
- Contre-épreuve : la garde « abgezogen » de `timeline.js` a été neutralisée un instant, et le cas passe ROUGE (`… but got 'nicht genehmigt (Umgesetzt)…'`). Module restauré ensuite.
- Bancs `src/modules/antraege` + `src/modules/lohn` + lauf500.familie10 : 3911/3912. Le seul rouge est `lohn/__tests__/agenten-r02-schirm-panne-und-tastenschlag.test.js` (« SAIN — les cinq sources… »), **déjà rouge sur la tête 32b nue** (40765e9346, rejoué dans un worktree propre). C'est une lecture de texte du stockage (src/lib), donc pas ce lot : faute à **A.chef-lib**.
- Build : 0.
