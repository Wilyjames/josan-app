# fix:bestand_aus_bewegungen_1219 — Illesbarer Bestand: berechneter Lagerstand wird gezeigt, „aus Bewegungen berechnet“ (compte 3, 19.12.2026, décision D11(b))

**Clé** : `read_from["fix:bestand_aus_bewegungen_1219"] = "an"` — **livrée AUS** (absente). **Empfehlung: an** (lecture seule, rien n'est écrit). Clé `fix:` → pas de ligne dans `plan.js`.
Lue au client seulement par `src/modules/v2/ressourcen/bestand1219/ausBewegungen.js` (`bewegungAn`). Aucune migration, aucun serveur, aucune paie.
Décision D11(b) de COORD2 sur délégation du Chef. Base : essai 8246c9bf7d (hotfix `fix:bestand_ungelesen_1219` venu par croisement-bestand-r48).

**Profil** : kein eigener Bildschirm. Wirkt für die Disposition (Einsatzleiter, Teamleiter) in der Materialprüfung der V2 und in der gemeinsamen Bestandsansicht. Ein Mitarbeiter-Konto sieht nichts Neues.

## Ce que fait la clé AN

Quand `fix:bestand_ungelesen_1219` est AN et que le champ `bestand` de l'article est illisible, le lecteur (`lesen/materialLesen.js`) rendait `imLager = null` (« Bestand nicht gelesen »), même si `artikelStand` avait calculé un stock à partir des mouvements.
Avec ta clé AN : si `artikelStand` a calculé un stock (nombre fini) ET qu'au moins un mouvement de l'article entre dans son calcul, on garde ce stock (`imLager`), et l'article porte `imLagerQuelle = "bewegungen"`.
La vue commune (`bestandGemeinsam.js`) ajoute alors « (aus Bewegungen berechnet) » à la phrase de l'article.
Sans stock calculé (aucun mouvement) → « Bestand nicht gelesen », comme avant. `bestand` lisible → comportement inchangé.
Constat : `artikelStand` part de `bestand` = 0 quand le champ est illisible ; le stock calculé vaut donc 0 (moins ce qui est dehors, plancher 0). Le chiffre est montré tel quel, avec son libellé.

## Les 4 cas (les deux clés)

| `fix:bestand_ungelesen_1219` | `fix:bestand_aus_bewegungen_1219` | `bestand` illisible + stock calculé | `bestand` illisible, rien calculé | `bestand` lisible |
|---|---|---|---|---|
| AUS | AUS | `Number(v) \|\| 0` (avant) | idem (0) | inchangé |
| AUS | AN | identique à l'avant (rien à nuancer) | idem | inchangé |
| AN | AUS | `null` « Bestand nicht gelesen » (hotfix) | `null` | inchangé |
| AN | AN | stock calculé + « aus Bewegungen berechnet » | `null` « Bestand nicht gelesen » | inchangé |

## Standardwerte

- Mouvement compté : tout mouvement de l'article sauf `verbrauch` et `defekt_erledigt` (comme `artikelStand`). Libellé : « aus Bewegungen berechnet ». Aucun autre réglage.

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce correctif n'y touche pas).

## AUS

Clé absente, illisible ou ≠ « an » : `ausBewegungenGilt` rend faux, le lecteur garde l'expression d'avant, aucun champ en plus, aucun libellé : sorties identiques à l'avant à l'octet, quel que soit l'état de `fix:bestand_ungelesen_1219` (banc `bestand-aus-bewegungen-1219.test.js`, réf nommée `origin/reprise/pose-1218-n-essai` résolue à l'exécution ; contre-épreuves sur copies mutées).

## Rückweg

Remettre la clé à « aus » : effet immédiat, rien à défaire. Retrait complet : supprimer `bestand1219/ausBewegungen.js` et rendre aux deux fichiers (`materialLesen.js`, `bestandGemeinsam.js`) leurs lignes d'avant.
