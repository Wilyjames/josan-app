# `fix:selbst_stopp_deckel_1219` — le Stopp d'un Bereich est un plafond absolu

Empfehlung: an (COORD, 19.12, paquet allumage)

**Profil** : Wer in Zwilling-Steuerung › Selbstständigkeit einen Bereich stoppt (Geschäftsführung `chefin`): der Stopp deckelt auch Expertenzeilen und Netz-Stufen dieses Bereichs. Kein Lohn, Rechte unverändert.

* **Clé SERVEUR** (read_from), lue par `public.zwilling_selbst_stopp_deckel_an()` — entrée dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = hier : sous un Stopp de la Selbstständigkeit (niveau du Bereich = 1), une ligne réglée en expert
  (`zwilling_autonomie`) garde son niveau, et un niveau Netz posé sur un pas ou un Ablauf (`netz_motor_stufen`) l'emporte.
* AUDIT-SELBST D2 (plan 1217, 19.12.2026, fenêtre V2-SELBST, arbitrage COORD 05:36Z). Migration
  `20261219670000_selbst_stopp_deckel_1219.sql`, **bâtie sur `20261219660000` (D4)** : à poser après elle.
  Inverse `supabase/rollback/20261219670000_selbst_stopp_deckel_1219_inverse.sql`.

## Ce que fait la clé AN
* Bereich à 1 (bouton Stopp de la page, porte `zwilling_selbststaendigkeit_setzen`) → plafond 1 pour tout ce qui en dépend :
  `zwilling_selbst_stufe_mit` (une ligne, même réglée en expert), `zwilling_autonomie_stufen` (le même calcul en ensemble),
  `zwilling_selbst_vorschau` (l'aperçu de la page) et l'enveloppe `vernetzung_stufe` (pas, Katalogzeile, Ablauf, chaîne :
  `wirksam` ≤ 1, `deckel_quelle` « selbst_stopp »).
* Les lignes de réglage ne sont jamais touchées : « Wieder starten » / « Rückgängig » rend exactement l'état d'avant.
* Le Stopp Pupitre (`planspiel:pupitre_stopp_1217`, table `zwilling_bereich_stopp`) reste prioritaire (0).
* Un autre Bereich n'est pas touché ; Lohn n'a pas de Bereich ici ; aucune table, aucune donnée, aucun droit.
* Fenêtre VERNETZUNG prévenue : `vernetzung_stufe` (l'enveloppe de 450000) est redéfinie ; `vernetzung_stufe_basis` intacte.

## Retour (Rückweg)
Mettre la clé sur AUS dans `app_config.read_from` : immédiatement, le comportement d'hier. Pour retirer la migration :
l'inverse (corps d'avant à l'octet : 660000 et 450000), clé AUS.

## Bancs
* `src/__tests__/audit-selbst-1219/selbst-stopp-deckel-d2-pglite.test.js` (AUS les deux trous ; AN plafond ligne, ensemble,
  Katalogzeile, Ablauf ; Terrain intouché ; Rückgängig ; Pupitre prioritaire ; l'inverse à l'octet).
