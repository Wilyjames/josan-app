# Interrupteur `urlaub:prorata_fiche_1224` : enregistrer « Urlaub/J. » sur la fiche garde la part de l'année

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume. Sans `verwaltung:ad4_urlaub_anteilig` et `verwaltung:urlaub_saisie_fest`, elle ne change rien.

## Pour le Chef
Une personne entrée le 1er octobre avec 24 jours par an a droit à 6 jours cette année-là ; aujourd'hui, enregistrer « Urlaub/J. » sur sa fiche lui en donne 24.

Qui : une personne qui entre ou sort dans l'année, au prochain enregistrement de « Urlaub/J. ». Sens : **moins** de jours pour ces nouveaux enregistrements. Aucun montant du mois ne bouge.

## Règle
Le prorata se calcule sur « Urlaub/J. » (`docs/schalter/verwaltung-ad4-urlaub-anteilig.md`), et un nombre écrit dans le compte passe avant lui. La fiche écrivait aussi son nombre dans le compte : le prorata disparaissait. AN : l'année d'une entrée ou d'une sortie, la fiche n'écrit plus rien dans le compte.

## Avant et après (personne inventée, Eintritt 01.10.2026, « Urlaub/J. » 24)
| Après l'enregistrement de la fiche | Nombre au compte | Droit 2026 montré |
|---|---|---|
| AUS | 24 | 24 |
| AN | aucun | 6 |

## Les comptes déjà écrits
Aucun ne change tout seul. Personal › Urlaub montre au-dessus de la table la personne, l'année, le nombre du compte et la part calculée, avec « Zum Konto ». Un nombre convenu exprès peut rester : la ligne dit « bitte prüfen ». Pour revenir au prorata, vider « Anspruch » dans le compte. La liste reste tant que les deux nombres diffèrent.

## Quand allumer
Avant le passage d'année : le report de 2026 se calcule sur le nombre du compte, et un compte passé à 2027 ne montre plus son année 2026 dans la liste.

## Banc
`src/modules/verwaltung/__tests__/urlaub-prorata-fiche-1224.test.jsx`.

## Revenir
Retirer la clé.
