# material:miete_glocke_server_1130 · notation:stellungnahme_erinnerung_1130

- **Clés** : `app_config.read_from["material:miete_glocke_server_1130"]` et
  `app_config.read_from["notation:stellungnahme_erinnerung_1130"]` — allumées : `"an"`. Absentes ou autre valeur : AUS.
- **Lecteur** : `public.l2_fristen_glocken_ticken(timestamptz)` (migration `20261130110000_l2_fristen_glocken_server.sql`),
  job pg_cron `l2-fristen-glocken` (`41 * * * *`). Aucun lecteur dans le navigateur.
- **Suppose** : `waechter_uhr.aktiv = true` (le schalter des cloches serveur, allumé en prod depuis le 20.11). Sinon le tick rend `aus`.
- **État à la livraison** : AUS (clés neuves, M3 lot L2, 30.11.2026).
- **Manque comblé** :
  - C15 · Mietmaterial : l'onglet « Miete » montre « Rückgabe fällig » et la liste « Kaution offen », mais aucune cloche ne part.
  - C39 · Stellungnahme : la demande au MA part une fois ; sans réponse, personne n'est relancé.

## AUS (défaut)
Comme avant : le tick lit l'heure, ne lit aucun magasin, ne pose et ne retire aucune cloche de ces familles.

## AN
- **Miete** (`state:material.miete`, lu seulement) → `dispo:material` :
  - `material_miete_rueckgabe_faellig` (wichtig) de J-3 au jour J (« bald ») puis une seconde après J (« überfällig ») ;
    le signal « Baustelle beendet » reste à l'écran seul (il lit le plan) ;
  - `material_miete_kaution_offen` (wichtig) 14 jours après le retour confirmé, Kaution > 0 non erstattet, **sans montant**,
    et **seulement** chez les comptes qui ont `material.miete_geld`.
- **Stellungnahme** (`state:notation.stellungnahmen`, lu seulement) — affaire « offen », MA nommé, sans réponse, Schuldfrage non tranchée :
  - 3 jours (Berlin) après l'ouverture → `ma:<id>`, `stellungnahme_erinnerung` (wichtig), même ziel que la demande ;
  - 7 jours → `dispo:<profil qui l'a ouverte>`, `stellungnahme_ohne_antwort` (info), ziel `notation`.
- Pose de 07:00 à 19:59 (Berlin), une fois par fait (`on conflict do nothing` : ni doublon, ni résurrection).
- Retrait (`zurueckgezogen_am`, jamais de DELETE) dès que le fait cesse : rendu, archivé, date déplacée, Kaution erstattet,
  réponse, clôture, Schuldfrage tranchée, MA retiré. Source illisible : aucun balayage.
- Une date impossible (2026-02-30) ou un instant illisible ne fait sauter que SA ligne (`_l2_tag`, `_l2_berliner_tag`,
  même juge que `mieteTag` à l'écran) : le tick et l'autre famille continuent.
- Sous `waechter:glocken_recht = an` : le retour ne va qu'aux comptes `schreiben.material`, la relance Dispo qu'aux comptes
  `schreiben.notation`. Le MA reçoit toujours SA relance.

## Ce qui ne change pas
Aucune donnée métier écrite, aucun droit, aucune fonction existante (`waechter_uhr_ticken`, `dokumente_ablauf_pruefen`
intouchées), rien de la paie. Prod 30.11 : 0 location, 0 Stellungnahme — l'allumage ne sonnerait rien aujourd'hui.

## Preuve
`src/__tests__/m3-l2-1130/l2-fristen-glocken-pglite.test.js` (AUS, AN, parité avec l'écran, idempotence, retrait, nuit, droits).

## Retour arrière
Retirer les valeurs. Complet : `supabase/rollback/20261130110000_l2_fristen_glocken_server_inverse.sql`.
