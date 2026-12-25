# zwilling:ersatz_server_schreibt_1225 — Der Server setzt den Ersatz selbst ein, wenn kein Büro offen ist

**NE PAS ALLUMER. Ordre du Chef, 25.12.2026, 13:18 : la planification n'est jamais automatique. Le serveur prépare l'Ersatz, l'Einsatzleitung l'inscrit.**

**Clé** : `read_from["zwilling:ersatz_server_schreibt_1225"] = "an"` — **livrée AUS** (absente). Lue par la fonction de bord `zwilling-ersatz` et par les portes de la migration 20261224017200. Elle ne compte que si `zwilling:ersatz_server_1224` et les exécuteurs du Zwilling sont « an ».

**Profil** : kein eigener Bildschirm. Kein neues Recht : seul le service peut appeler ces portes, aucun compte n'est emprunté.

**Retour / Rückweg** : clé absente ou ≠ « an » → rien n'est réservé ni écrit, l'app fait comme avant. SQL : `update public.app_config set value = value - 'zwilling:ersatz_server_schreibt_1225' where key = 'read_from';` Ce qui est déjà inscrit se reprend par « Rückgängig ». Inverse : `supabase/rollback/20261224017200_zwilling_ersatz_schreibt_1225_inverse.sql`.

**Empfehlung: aus** en production, jusqu'à ce que la comparaison sur le projet de test soit sans écart.

## Ce qu'elle fait
- L'app reste première. Cinq minutes après la fin du délai, si aucun bureau n'a pris l'ordre, le serveur le réserve par la même réservation que l'app : jamais deux écritures.
- Il relit le plan et juge avec les règles de l'app. Un Stopp retient l'ordre.
- Il inscrit en une fois : la case nommée par l'ordre, le dossier « Ersatz », trois lignes du Verlauf, la fin de l'ordre. Tout sous « Wily (automatisch) », avec l'heure. La porte ne peut rien changer d'autre dans le plan.
- « Rückgängig » est celui de l'app, dans la Zwilling-Steuerung.
- Un refus finit l'ordre avec la phrase de l'app, sans nom. Une source pas lue : l'ordre est rendu tout de suite, le serveur réessaie dix minutes plus tard.
- Aucun message ne part : c'est « Plan senden » qui l'annonce.

## Mettre en place (COORD, projet de test seulement)
1. Migration 20261224017200 (après 016200). 2. Redéployer `zwilling-ersatz` (version 2026-12-25.2). 3. La clé.

## Standardwerte
Aucune valeur à régler. Cinq minutes d'attente et dix minutes entre deux essais sont fixes.

Banc : `src/__tests__/zwilling-nacht-1224/ersatz-schreibt-pglite.test.js` ; dans l'app montée : `SCHREIBT=1 node scripts/zwilling-nacht-1224/viele.mjs`.
