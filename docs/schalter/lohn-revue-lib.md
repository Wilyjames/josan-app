# Interrupteur `lohn_revue_lib` — trois règles de paie de la revue lib (audit lib G1, G5, G6)

**Position par défaut : AUS.** Ce sont des règles de PAIE : A bascule après preuve (délégation de Wilfrid, PROTOCOLE §5).
Un seul interrupteur (décision A.chef-lib, 11.11) : il remplace les trois noms provisoires `lohn_minute_streng`,
`lohn_abwesenheit_rund2`, `lohn_zuschlag_negativ_streng` (jamais déployés). Aucun autre fichier ne le lit : format.js
(A.l-f12) et tarifZahl.js (A.l-revue-d) ne touchent qu'à l'affichage.

## Ce qu'il change (src/lib/lohn.js seul)
| Règle | AUS (aujourd'hui, inchangé) | AN |
|---|---|---|
| **G5 / P031-F2** — minute > 59 (`netMinutes`, `istTagVersatz`, `zuschlaegeFuer`) | « 07:60 » se lit 08:00, « 15:75 » 16:15, et se paie | la saisie est impossible : 0 minute payée, aucune majoration, aucun décalage de jour |
| **G1** — arrondi d'une absence payée (`kategorienLohn`) | `Math.round(x*100)/100` : 14,03 € × 5,5 h = 77,165 → **77,16 €** | `rund2` (format.js, BLANC-O4-PAIE-04, le demi vers le haut) → **77,17 €** |
| **G6** — Zuschlag au pourcentage négatif (`zuschlagZahlt`) | « -10 % » paie : une ligne de Zuschlag NÉGATIVE (retenue) | « % > 0 » comme écrit au-dessus de la fonction : pas de ligne. Les règles en €/h ne changent pas |

Les trois changent un montant payé (G5 : heures payées → 0 ; G1 : + 0,01 € par ligne d'absence à demi-centime exact ;
G6 : une retenue disparaît). Aucun chiffre déjà enregistré ne bouge (clôtures et instantanés restent tels quels) ; seuls
les calculs refaits après la bascule suivent les règles.

## Bascule et retour arrière
Variable de build `VITE_LOHN_REVUE_LIB=an` (Vercel → Environment Variables → redéployer).
**Retour arrière** : supprimer la variable (ou `aus`) et redéployer — le calcul redevient exactement celui d'aujourd'hui.
Dans un banc : `lohnRevueLibSetzen(true|false)`, lecture `lohnRevueLib()` (src/lib/lohn.js).

## Avant de basculer (preuve)
1. G5 : chercher dans les semaines ouvertes les Uhrzeit à minute > 59 (Diagnose ou export) : elles passeraient de N h à 0.
   Le refus à la SAISIE (champ Uhrzeit) devrait être en place avant, pour qu'aucune Schicht ne tombe silencieusement à 0 h.
2. G1 : recalculer un mois ouvert dans les deux positions (Lohnnachweis, Firmenkosten, Büro-Lohn lisent `kategorienLohn`) :
   seules des lignes d'absence à demi-centime exact bougent, de + 0,01 €.
3. G6 : compter (lecture, en comptages) les règles de Zuschlag actives à `proz` < 0 : s'il n'y en a aucune, rien ne bouge.

## Bancs
- src/__tests__/l-revue-c-1111/lohn-schalter-minute.test.js (G5, AN et AUS)
- src/__tests__/l-revue-c-1111/lohn-schalter-g1-g6.test.js (G1, G6, AN et AUS)
- src/__tests__/l-revue-c-1111/lohn-revue-lib-aus-gleich.test.js (AUS = la paie de la tête du train, sur le monde de démo)
