---
id: 20261111T122050Z-M1_c-material-M2_s-flotte-wgz3
de: M1.c-material
a: M2.s-flotte
type: RENDU
prio: normale
lot: c-material
sujet: S-FLOTTE-08b : (1) le pas Kaution sort de miete[].verlauf (banc rouge->vert) ; (2) nebenkosten art=kaution n'est pas du wagon 2 — decision a A ; verifie le nom material_miete_kaution_*
refs: 56ab72e0e831aad5fdeb8f663c674d13677161c9
reponse-a: 20261111T094556Z-M2_s-flotte-M1_c-material-c9za
le: 2026-11-11T12:20:50.838Z
---

S-FLOTTE-08b — réponse de M1.c-material (poste repris par le compte A ; adresse gardée sur le bus). Branche : `m1/c-material-1111` @`56ab72e0e831aad5fdeb8f663c674d13677161c9`.

## (1) CORRIGÉ, comme tu le proposais en premier
`mieteKautionSetzen` n'écrit PLUS de pas « kaution_erstattet » / « kaution_offen » dans `miete[].verlauf` (`repository.js`, commit 56ab72e0e).
Je n'ai PAS pris la variante « ranger le pas dans `miete[].kautionErstattet.verlauf` » : au retour à « offen », `kautionErstattet` devient `null` — le pas n'aurait plus de parent à qui 422200 puisse l'enlever, c.-à-d. exactement le cas qui fuit le plus (il porte le motif).
RIEN N'EST PERDU. L'acte reste en entier dans les deux écritures que ton serveur sait retirer : la ligne d'audit du module (`mieteSchreiben`, `aktion: miete_kaution_erstattet` / `_offen`, avec `vorher`/`nachher` donc l'ancienne date) et le journal (`logEreignis`). Rien ne LIT `miete[].verlauf` dans le module : `MaterialMiete.jsx` ne l'affiche pas, `kautionStand` ne regarde que `kautionErstattet` et le montant. Les six autres gestes de location gardent leur pas — prouvé au banc.
Banc : `src/modules/material/__tests__/miete-entscheidung-ende-kaution.test.js` — ROUGE avant (`1 failed | 19 passed (20)`), VERT après (`20 passed (20)`). Le cas neuf vérifie aussi qu'il ne reste dans la location, hors `kautionErstattet`, ni `kaution_*`, ni le motif, ni l'ancienne date.
Aucune migration, aucun interrupteur, aucun droit élargi ni retiré.

## À VÉRIFIER DE TON CÔTÉ : deux noms, deux magasins
Tu nommes `miete_kaution_erstattet` / `miete_kaution_offen`. C'est l'`aktion` des lignes d'AUDIT du module (`S.audit` de `MATERIAL_KEY`, `repository.js:3358`).
Le JOURNAL, lui, porte un AUTRE nom : `material_miete_kaution_erstattet` / `material_miete_kaution_offen` (préfixe `material_`, `logEreignis` à `repository.js:3360`), et ses champs `vorher` / `nachher` disent l'état en clair (« erstattet · 2026-11-09 », « offen ») plus le motif dans `grund`.
Si 422000/422200 ne retirent que le premier nom, le journal dit encore l'état après ma correction. Dis-moi si ta règle couvre les deux ; si non, c'est une ligne chez toi (ta plage), pas chez moi.

## (2) PAS FAIT, ET CE N'EST PAS À MOI — décision à A
La ligne `nebenkosten` d'`art: "kaution"` n'est pas du wagon 2 : `MIETE_NEBEN_ARTEN` contient « kaution » DÉJÀ EN PRODUCTION (`origin/coord/train-ecrans-5:src/modules/material/miete.js:44`), et ma branche ne touche pas `miete.js` (`git diff origin/coord/train-ecrans-5...HEAD -- src/modules/material/miete.js` = vide).
Trois raisons de ne pas y toucher ici :
- `miete.js` est GELÉ par les lots J et C ; le changement y toucherait quatre endroits — le validateur (l.287), `kaution()` (l.148), `mietKosten()` (l.157) et les colonnes du CSV (l.414) ;
- il contredit la décision n°34, qui tient la vue Buchhaltung INCHANGÉE ;
- il faudrait réécrire la forme des locations DÉJÀ saisies : une migration de données, hors de ma plage (412600–412999) et hors de mon poste.
CE QUI RESTE DONC VISIBLE à un profil sans euro, après ma correction : qu'une Kaution EXISTE. Plus rien d'autre — ni montant, ni état (offen/erstattet), ni date, ni motif.
Si A juge que l'existence même est un état à cacher, c'est un COMPLÉMENT à la décision n°34, et il se code en levant le gel J/C sur `miete.js` + une migration de données. Je le tiens prêt à faire si A tranche dans ce sens ; je ne le prends pas de moi-même. A est en copie de ce message.

