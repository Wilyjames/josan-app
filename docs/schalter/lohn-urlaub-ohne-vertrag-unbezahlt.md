# Interrupteur `lohn:urlaub_ohne_vertrag_unbezahlt` — pas d'Urlaub payé sans Vertragsart (BA06-B2)

**Position par défaut : AUS.** C'est une règle de PAIE : A bascule après preuve (PROTOCOLE §5).
Origine : M1.ba-03b (bus 64ai), faute BA06-B2 ; Wortlaut 153 (seul le Vollzeit a droit aux absences payées
de type Krank ; un contrat inconnu n'est pas un Vollzeit).

## Ce qu'il change (src/lib/vertrag.js, `absenzBezahlt`, seul)
| Cas | AUS (aujourd'hui, inchangé) | AN |
|---|---|---|
| Urlaub d'un Mitarbeiter **sans Vertragsart** (champ `vertrag` vide) | payé | **pas payé** |
| Urlaub d'un Mitarbeiter avec une Vertragsart | payé | payé (inchangé) |
| Krank, UP, Feiertag, Büro… | inchangés | inchangés |
| Une case réglée dans `sd.absenzRegeln[""]` | elle décide | elle décide (lue avant la règle) |

Le montant payé change pour les seuls Mitarbeiter sans Vertragsart qui ont un Urlaub dans un mois recalculé.
Aucun chiffre déjà enregistré ne bouge : les clôtures et les instantanés restent tels quels.

## Bascule et retour arrière
Variable de build `VITE_LOHN_URLAUB_OHNE_VERTRAG_UNBEZAHLT=an` (Vercel → Environment Variables → redéployer).
**Retour arrière** : supprimer la variable (ou mettre `aus`) et redéployer. Le calcul redevient exactement celui d'aujourd'hui.
Dans un banc : `urlaubOhneVertragUnbezahltSetzen(true|false)`, lecture `urlaubOhneVertragUnbezahlt()` (src/lib/vertrag.js).

## Avant de basculer (preuve)
1. Compter, en comptages seulement, les Mitarbeiter actifs sans Vertragsart dans les Stammdaten.
2. Pour ceux-là, compter les jours d'Urlaub dans les mois ouverts. S'il n'y en a aucun, rien ne bouge.
3. Sinon, faire d'abord poser la Vertragsart manquante (par l'app, jamais par SQL). Un Mitarbeiter sans contrat
   est une fiche incomplète, pas un cas de paie à trancher par l'interrupteur.

## Bancs
- src/__tests__/l-refus-9b/ba06-b2-urlaub-ohne-vertrag.test.js : AUS et AN, avec les contre-preuves
  (Vollzeit inchangé, Krank inchangé, case réglée prioritaire, AUS par défaut).
