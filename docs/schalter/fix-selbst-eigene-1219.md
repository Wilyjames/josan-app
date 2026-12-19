# `fix:selbst_eigene_1219` — les lignes « eigene » suivent le niveau comme les autres

Empfehlung: an (COORD, 19.12, paquet allumage)

**Profil** : Kein neuer Bildschirm: Geschäftsführung (`chefin`) und Administrator (`master`) sehen in Zwilling-Steuerung › Selbstständigkeit die eigenen Katalogzeilen mit dem Niveau ihres Bereichs; Projekte bleibt bei 2, kein Lohn. Rechte unverändert.

* **Clé SERVEUR** (read_from), lue par `public.zwilling_selbst_eigene_an()` — entrée dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = hier : au niveau 4, les actions du catalogue écrites par la propriétaire
  (`zwilling_katalog.herkunft = 'inhaberin'`) restent à 2 (« schlägt vor ») ; l'aperçu les compte « eigene ».
* AUDIT-SELBST D4 (plan 1217, 19.12.2026, fenêtre V2-SELBST, arbitrage COORD 05:36Z : « tout automatique sauf paie et
  Projekte »). Migration `20261219660000_selbst_eigene_1219.sql` ; inverse `supabase/rollback/20261219660000_selbst_eigene_1219_inverse.sql`.
  COORD l'allume seulement après son relevé prod (nombre de lignes « eigene »).

## Ce que fait la clé AN
* Une ligne « eigene » prend sa ligne réglée (expert), sinon le niveau de son Bereich, sinon le global — comme toute ligne.
  Un Stopp de son Bereich l'arrête donc aussi ; une ligne « eigene » de Projekte reste à 2 (Bereich Projekte).
* La même règle dans les trois calculs : `zwilling_selbst_stufe_mit` (une ligne), `zwilling_autonomie_stufen` (l'ensemble,
  120800), `zwilling_selbst_vorschau` (l'aperçu de la page : plus de motif « eigene »).
* Plafonds inchangés : paie 1 ou 2, Stufe 5, Geld hors clé maîtresse. Aucune table, aucune donnée, aucun droit.

## Retour (Rückweg)
Mettre la clé sur AUS dans `app_config.read_from` : immédiatement, les lignes « eigene » reviennent à 2. Pour retirer la
migration : l'inverse (corps d'avant à l'octet), clé AUS.

## Bancs
* `src/__tests__/audit-selbst-1219/selbst-eigene-d4-pglite.test.js` (AUS d'hier ; AN niveau du Bereich/global, aperçu,
  Stopp ; ligne = ensemble AUS et AN ; l'inverse à l'octet).
