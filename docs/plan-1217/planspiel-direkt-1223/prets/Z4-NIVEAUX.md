# Z4 → COORD2 — les cinq réglages de la paie (24.12)

**Pourquoi.** RECETTE a joué les cinq ordres : l'exécution est bonne, mais les clés seules ne donnent aucun ordre. L'app demande le niveau 3, le serveur répond « Stufe zu hoch » : ces cinq Abläufe n'ont pas de réglage, il compte 1.

## Ce qui doit exister (table `public.zwilling_ablauf_stufe`)

| Ablauf | Ce que c'est | Niveau |
|---|---|---|
| `DL.lohn.kraftstoffAbzugEntscheiden` | Abzug aus dem Kraftstoff | 3 |
| `DL.lohn.fuhrparkAbzugEntscheiden` | Abzug aus dem Fuhrpark | 3 |
| `DL.lohn.vorschussAbziehen` | Vorschuss abziehen | 3 |
| `DL.lohn.klaerungFall` | Geklärten Fall freigeben | 3 |
| `DL.lohn.sammelFreigabe` | Lohn freigeben | 3 |

3 = le Zwilling prépare, **une personne dit Ja**. C'est le plafond de la paie : 4 est refusé par le serveur.
Abschluss et DATEV restent des propositions : ne rien régler.

## Ordre
1. **D'abord un oui du Chef.** La fiche `docs/schalter/vernetzung-wirkung-1217.md` dit : `vernetzung:wirkung_lohn_1217` reste éteinte « manuell, auf Wunsch des Chefs ». Ce fichier n'est pas ce oui.
2. Clés : `vernetzung:kette_1217` (déjà allumée), `vernetzung:wirkung_lohn_1217`, `zwilling:lohn_kette_1223`. Sans la deuxième, le serveur refuse le réglage (0A000).
3. Les cinq réglages, par la Geschäftsführung (ci-dessous).

## Où ça se règle
**Rien à écrire en base.** Clés allumées, la Geschäftsführung ouvre la feuille du **Lohn-Monat** (Zwilling → Abläufe) : « Für diese Abläufe ist nichts eingestellt: … », bouton **« Vorbereiten lassen »**. Un geste règle ceux qui manquent, avec son nom et le motif au Verlauf. Joué dans l'app montée : cinq lignes à 3, `quelle = 'eigen'`, le premier ordre attend son Ja aussitôt.

Porte utilisée, inchangée : `zwilling_ablauf_stufe_setzen(p_ablauf, p_stufe, p_grund)`.

**L'Administrator ne peut pas le faire** : le serveur n'accepte que la Geschäftsführung (42501), et la Zwilling-Steuerung n'a pas de domaine « Lohn », l'Administrator n'y a que « Ansehen ». Un bouton vers cette page n'aurait mené nulle part. L'Administrator et la Lohnbuchhaltung lisent donc : « Die Geschäftsführung stellt das hier im Lohn-Monat ein. » Aucun droit n'a changé. Si le Chef veut que l'Administrator règle aussi, c'est une décision de droit : à lui de la prendre.

## Retour
Un niveau 0 ou 1 par la même porte, ou la clé `vernetzung:wirkung_lohn_1217` éteinte : plus aucun départ.

## Code
Branche `c4/zwilling-lohn-1223`, `zwillingNeu/ablaeufe/lohnStufen.js`, banc `lohn-stufen-1223.test.js`.
