# fix:v2_tuev_je_tag_1223 — Fahrzeuge: der TÜV gilt bis zu seinem letzten Tag, nicht für den ganzen Zeitraum

**Clé** : `read_from["fix:v2_tuev_je_tag_1223"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/modules/v2/ressourcen/tuevJeTag1223.js`, appelé par `v2/anschluss/lesen.js`.

**Profil** : kein eigener Bildschirm. Wirkt für alle Profile, bei denen die V2 die Fahrzeuge prüft (Lage, Planspiel, Zwilling, « Wenn? »). Kein neues Recht.

**Retour / Rückweg** : clé absente, illisible ou ≠ « an » → le calcul d'avant, sortie identique à l'octet. SQL : `update public.app_config set value = value - 'fix:v2_tuev_je_tag_1223' where key = 'read_from';`

**Empfehlung: an** — lecture seule. Corrige des véhicules annoncés gesperrt alors que leur TÜV vaut encore ce jour-là.

## Pourquoi
Le TÜV était jugé une seule fois, à la fin de l'horizon. Un véhicule dont le TÜV finit le jeudi manquait dès le lundi.

## Ce que fait la clé AN
- Le véhicule sert jusqu'à la fin du dernier jour de son TÜV. La règle est celle de l'app (`fahrzeugNutzungssperre`), jour par jour, à Berlin.
- Une Schicht de nuit qui dépasse ce dernier jour est refusée : à minuit, le véhicule n'a plus le droit de rouler.
- TÜV déjà passé au premier jour : gesperrt, comme avant. TÜV valable après l'horizon : rien ne change.

## Standardwerte
Aucune valeur à régler.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ressourcen/__tests__/tuev-je-tag-1223.test.js`
