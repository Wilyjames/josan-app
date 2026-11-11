# Interrupteur `lohn_zuschlag_negativ_streng` — un Zuschlag au pourcentage négatif ne verse rien (audit lib G6)

**Position par défaut : AUS.** C'est une règle de PAIE : A bascule après preuve (délégation de Wilfrid, PROTOCOLE §5).

## Ce qu'il change
- AUS (aujourd'hui) : `zuschlagZahlt` (src/lib/lohn.js) dit « la règle paie » dès que le pourcentage tronqué n'est pas 0 —
  donc aussi pour « -10 % » : `zuschlaegeFuer` écrit alors une ligne de Zuschlag NÉGATIVE (une retenue).
- AN : « % > 0 », comme la règle est écrite au-dessus de la fonction : un pourcentage négatif ne fait plus de ligne.
  Les règles en €/h ne changent pas (elles demandaient déjà « > 0 »).

Aucun chiffre déjà enregistré ne bouge ; seuls les calculs refaits après la bascule suivent la règle.

## Bascule
Variable de build `VITE_LOHN_ZUSCHLAG_NEGATIV_STRENG=an` (Vercel → Environment Variables → redéployer). Retour : supprimer la
variable (ou `aus`) et redéployer. Dans un banc : `lohnZuschlagNegativStrengSetzen(true|false)` (src/lib/lohn.js).

## Avant de basculer
Compter (lecture, en comptages) les règles de Zuschlag actives dont `proz` < 0 dans les Stammdaten : s'il n'y en a aucune,
la bascule ne change aucun montant.

## Bancs
src/__tests__/l-revue-c-1111/lohn-schalter-g1-g6.test.js (AN et AUS).
