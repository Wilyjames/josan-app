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
1. **La décision d'allumer : prise.** COORD4 rapporte le 24.12 (03:00 UTC) l'ordre du Chef : aucune clé ne reste éteinte sauf celles qu'il a interdites, et le concept est complet aussi pour la paie. COORD2 allume `vernetzung:wirkung_lohn_1217` après son essai en staging. La phrase « bleibt AUS » dans `docs/schalter/vernetzung-wirkung-1217.md` n'est plus à jour.
2. Clés : `vernetzung:kette_1217` (déjà allumée), `vernetzung:wirkung_lohn_1217`, `zwilling:lohn_kette_1223`. Sans la deuxième, le serveur refuse le réglage (0A000).
3. Les cinq réglages, par la Geschäftsführung (ci-dessous).

## Où ça se règle
**Rien à écrire en base.** Clés allumées, la Geschäftsführung ouvre la feuille du **Lohn-Monat** (Zwilling → Abläufe) : « Für diese Abläufe ist nichts eingestellt: … », bouton **« Vorbereiten lassen »**. Un geste règle ceux qui manquent, avec son nom et le motif au Verlauf. Joué dans l'app montée : cinq lignes à 3, `quelle = 'eigen'`, le premier ordre attend son Ja aussitôt.

Porte utilisée, inchangée : `zwilling_ablauf_stufe_setzen(p_ablauf, p_stufe, p_grund)`.

**L'Administrator ne peut pas le faire** : le serveur n'accepte que la Geschäftsführung (42501), et la Zwilling-Steuerung n'a pas de domaine « Lohn », l'Administrator n'y a que « Ansehen ». Un bouton vers cette page n'aurait mené nulle part. L'Administrator et la Lohnbuchhaltung lisent donc : « Die Geschäftsführung stellt das hier im Lohn-Monat ein. » Aucun droit n'a changé. Si le Chef veut que l'Administrator règle aussi, c'est une décision de droit : à lui de la prendre.

## R14 : la page se ferme juste après le Ja (joué le 24.12 dans l'app montée, données inventées)
**Fermé pour ces cinq ordres**, avec `c4/zwilling-lohn-1224` @ 23e5743e235. Il faut la migration `20261223462000` : elle est dans la liste de la production du 24.12, 01:37 UTC.

| Page fermée | Ce qui arrive ensuite |
|---|---|
| après le Ja, avant l'exécution : Abzug Kraftstoff, repris par la Geschäftsführung | exécuté une fois, « bestätigt von » = la personne du Ja |
| pareil : Freigabe, reprise par la Geschäftsführung | **défaut trouvé et corrigé** : hier refusée (« Rolle fehlt ») et le Ja perdu ; maintenant exécutée une fois, « freigegebenVon » = la personne du Ja |
| pareil : Freigabe, reprise par la Lohnbuchhaltung | exécutée une fois |
| pareil : Abzug Fuhrpark, Vorschuss, geklärter Fall, repris par la Geschäftsführung (joués à 03:15 UTC) | exécutés une fois ; « entschiedenVon », « abgezogenVon », « freigegebenVon » = la personne du Ja |
| pareil : reprise par un QM (joué avec l'Abzug, avant la correction) | rien, l'ordre attend |
| pendant l'exécution (réservé, rien d'écrit) | rien n'est refait tout seul : après 5 minutes l'ordre passe à « unklar » et une personne regarde |

« Zwilling » n'apparaît plus comme auteur. Sans droit Lohn, ou avant que la session ait son profil, rien n'est pris et le Ja attend. Les montants ou les personnes ont changé entre-temps : rien n'est libéré.
**Quatre yeux des heures de bureau** : réglé par Z1 (« ses propres heures » refusées, l'ordre attend la session du Ja), joué par Z1 dans l'app le 23.12 (`Z1-MEIN.md`), ses bancs sont verts ici ; je ne l'ai pas rejoué dans l'app. Ce n'est pas un des cinq ordres.

## Retour
Un niveau 0 ou 1 par la même porte, ou la clé `vernetzung:wirkung_lohn_1217` éteinte : plus aucun départ.

## Code
Branche `c4/zwilling-lohn-1224`, `zwillingNeu/ablaeufe/lohnStufen.js`, banc `lohn-stufen-1223.test.js`.
