# fix:fahrzeug_ohne_tuev_datum_1224 — Fahrzeuge: ohne TÜV-Datum kein Vorschlag

**Clé** : `read_from["fix:fahrzeug_ohne_tuev_datum_1224"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/modules/v2/ressourcen/ohneTuevDatum1224.js`, appelé par `lesen/fahrzeugeLesen.js` et `fuhrpark/planBedarf.js`.

**Profil** : kein eigener Bildschirm. Wirkt für alle Profile, bei denen die App ein Fahrzeug vorschlägt (Lage, Ersatzplan, Planspiel, Zwilling, Fuhrpark « Bedarf »). Kein neues Recht.

**Retour / Rückweg** : clé absente, illisible ou ≠ « an » → le calcul d'avant. SQL : `update public.app_config set value = value - 'fix:fahrzeug_ohne_tuev_datum_1224' where key = 'read_from';`

**Empfehlung: an** — Ordre de COORD du 24.12. Proposer un véhicule dont personne ne connaît le TÜV n'est pas sûr.

## Pourquoi
La règle du Fuhrpark ne refuse qu'un TÜV expiré. Sans date, elle ne dit rien, et le moteur proposait ce véhicule (vu cinq fois en production).

## Ce que fait la clé AN
- Un véhicule sans date de TÜV n'est plus donné à une équipe qui ne l'a pas. Motif affiché : « TÜV-Datum fehlt, das Fahrzeug wird nicht vorgeschlagen ».
- L'équipe qui le conduit déjà le garde. Rien n'est retiré à personne, aucune affectation n'est changée.
- Le choix à la main dans le Fuhrpark reste possible. Dès que la date est saisie, le véhicule est de nouveau proposé.

## Standardwerte
Aucune valeur à régler.

## Bancs
`src/modules/v2/ressourcen/__tests__/ohne-tuev-datum-1224.test.js`
