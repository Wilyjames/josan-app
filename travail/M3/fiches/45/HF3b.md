# 45 HF3.b — LE REFUS JOUR PAR JOUR, AVEC MOTIF, SUR LA TANK-ANFRAGE

## Énoncé exact, et sa source
Renvoyé au 45 par **ma-b**, dans la fiche de clé de HF3.a, mot pour mot :
« L'ordre proposait, **en option et seulement si elle restait petite**, un vrai **refus par jour, avec motif**. Elle ne l'est pas : un refus par jour n'est pas une affaire d'écran. Il faudrait un champ par jour dans ce que `annehmen` écrit, une décision sur ce que le Mitarbeiter lit (un motif par jour, ou un seul pour l'ensemble), et la porte serveur devrait juger ces motifs — donc une migration et un banc PGlite. C'est un lot à part. **Écrit ici pour plus tard, comme l'ordre le demande.** »
Source : `docs/schalter/kraftstoff-tage-vor-annehmen.md`, section « Ce qui n'est PAS fait, et pourquoi », sur la branche de HF3.a **@7af77e2b2b** (16.11.2026, 17:44).

## Ce qui est DÉJÀ fait au 44 (HF3.a), et qu'il ne faut pas refaire
`kraftstoff:tage_vor_annehmen` (ÉTEINTE) montre le choix des jours **avant** « Annehmen ». C'est **l'interface seule** : « Aucune règle de montant ne change, aucune porte non plus ; `annehmen` juge comme avant et refuse de toute façon un jour non demandé. » Porte : `src/modules/kraftstoff/tageVorAnnehmenSchalter.js`. Banc : `hf3b-tage-vor-annehmen.test.jsx`.
**HF3.b est l'autre moitié** : non plus montrer, mais **refuser un jour en disant pourquoi**.

## Lieux du code, au gel 8b2c35a640
- `src/modules/kraftstoff/repository.js:1282` — `async annehmen({ anfrageId, betragFreigegeben, notiz, bearbeiter, freigegebenFuer = null, fahrtenFreigegeben = null, … })` : **c'est ici que le champ par jour manque**. Aujourd'hui `freigegebenFuer` est une LISTE de jours accordés — elle dit ce qui passe, jamais pourquoi le reste ne passe pas.
- `src/modules/kraftstoff/repository.js:1345` et `:1384` — ce qui est **écrit** et le texte du Verlauf ; les deux devront porter le motif.
- `src/modules/kraftstoff/components/LeitstandAnfragen.jsx:193` — l'appel : `freigegebenFuer: (a.baustellen && a.baustellen.length) ? [...nurFuer] : null`.
- côté serveur : les RPC Kraftstoff, `supabase/migrations/20260717200002_p3_kraftstoff_rpcs.sql` — la porte doit juger les motifs, sinon le refus n'est qu'un texte d'écran.
- côté Mitarbeiter : ce qu'il lit de sa demande (à décider, voir ci-dessous).

## ⚠ LA DÉCISION QUI MANQUE, ET QUI N'EST PAS LA MIENNE
Avant toute ligne de code, **une question de métier doit être tranchée par le propriétaire** : le Mitarbeiter voit-il **un motif par jour refusé**, ou **un seul motif pour l'ensemble** ? Les deux sont défendables et ils ne donnent pas la même table, pas le même écran, pas la même migration. Coder avant la réponse, ce serait inventer la règle — exactement ce qu'on vient de refuser de faire sur P73, SM-09 et KS-16.
**Second point à trancher** : un motif de refus est-il visible du salarié tel quel (texte libre du bureau), ou faut-il une liste fermée de motifs ? Un texte libre dans ce que le MA lit est un endroit où un nom de tiers peut tomber.

## Clé AUS neuve proposée
`kraftstoff:tage_refus_je_tag` — **ÉTEINTE**. AUS : `annehmen` écrit exactement ce qu'elle écrit aujourd'hui (pas de champ neuf, **pas même vide** — la leçon de `verlauf:buero_maid`, où « aucun champ » et « champ vide » ne sont pas la même chose pour les lecteurs).
Fiche de clé à écrire : `docs/schalter/kraftstoff-tage-refus-je-tag.md`.
⚠ Une clé client ne suffira pas : la porte serveur juge. Il faudra une clé **et** une migration, posée par **A.mig via M4** — jamais d'ici.

## Banc ROUGE à écrire
1. **PGlite, le vrai banc du lot** : le bureau refuse un jour avec motif ; la porte serveur **accepte** le motif et le garde ; un motif sur un jour **non demandé** est refusé.
2. écriture — clé AUS : l'objet écrit par `annehmen` est **identique au bit près** à celui d'aujourd'hui ; `Object.hasOwn(écrit, "<champ neuf>") === false`.
3. écriture — clé AN : le motif est attaché au bon jour, et **seulement** au jour refusé.
4. lecture MA — le salarié voit le refus de SON jour, et **aucun nom de tiers, aucun texte d'un autre dossier**.
5. Verlauf — la ligne du journal dit le refus sans recopier une donnée de paie.
Chacun doit **rougir d'abord** sur le défaut qu'il prétend couvrir.

## droits : aucun
Aucune clé de droits, ni `roles.js`, ni le catalogue. Le refus par jour est une donnée de dossier, pas un droit : qui a le droit de décider aujourd'hui (`entscheidungsRechtFehler`, repository.js:1286) garde exactement le même droit demain.

## reprise
**À INSTRUIRE AVANT DE CODER** : la question « un motif par jour, ou un seul pour l'ensemble ? » au propriétaire. Tant qu'elle n'a pas de réponse écrite, ce lot ne se code pas.
