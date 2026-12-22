# fix:neue_baustelle_verfuegbarkeit_1222 — Neue Baustelle: gemeldete Verfügbarkeit lesen (RECETTE-60, D2)

**Clé** : `read_from["fix:neue_baustelle_verfuegbarkeit_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/modules/v2/ansicht/teamEcran1219/regeln1222.js`, appelé par `modell.js` du même dossier.

**Profil** : wer die Karte « Neue Baustelle » heute sieht (Recht auf den Plan). App und Planspiel (« Neuer Auftrag A/B »). Kein neues Recht.

**Rückweg** : clé absente, illisible ou ≠ « an » → le calcul d'avant. Rien n'est écrit en base.

**Empfehlung: an** — lecture seule ; la carte disait « ganzes Team frei » sans avoir lu les disponibilités.

## Pourquoi (R40, R41)
X disponible lundi seulement, Y mardi seulement : la carte annonçait 16 Std. prêtes sur 16 et l'équipe libre sept jours. Juste : 0.

## Ce que fait la clé AN
- « ja » : libre. « nein » : « nicht verfügbar ». Rien de déclaré : « Verfügbarkeit offen », donc pas compté comme prêt.
- Disponibilités non chargées : « nicht gelesen », et aucune heure annoncée (jamais un faux 0).
- L'absence acceptée et la Schicht déjà au plan restent dites en premier.

À savoir : une équipe qui ne déclare pas ses jours n'aura plus aucun jour « frei » sur cette carte. La raison est écrite à chaque jour.

## Standardwerte
Aucune valeur à régler.

**Banc** : `src/modules/v2/ansicht/teamEcran1219/__tests__/regeln-1222.test.js`, `src/__tests__/recette-60-1222/` (R40, R41) ; UTC et Europe/Berlin.
