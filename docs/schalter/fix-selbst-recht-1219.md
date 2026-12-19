# `fix:selbst_recht_1219` — la Selbstständigkeit jugée par un droit nommé, jamais par un nom de profil

Empfehlung: an (COORD, 19.12, paquet allumage)

**Profil** : Geschäftsführung (`chefin`) und Administrator (`master`, unentziehbar) über das Recht `sonder.zwilling_selbst_einstellen` (Stufe, Stopp, Rückgängig, Fälle, Ziele); im Rechte-Bildschirm einstellbar. Nie Lohn. Rechte: nach Recht statt nach Profilname.

* **Clé SERVEUR** (read_from), lue par `public.zwilling_selbst_recht_an()` — entrée dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = les portes d'hier à l'octet : Stopp, Rückgängig et « darf » de la page = `zwilling_regler_leitung = 'chefin'` ;
  Fälle = `tagesbericht_ablauf_konto() = 'leitung'` ; Ziele (Soll) = `zwilling_regler_leitung` non nul.
* AUDIT-SELBST D1 (plan 1217, 19.12.2026, fenêtre V2-SELBST, arbitrage COORD 05:36Z : « master a toujours tout ; droit
  jamais par nom de rôle »). Migration `20261219650000_selbst_recht_1219.sql` ; inverse
  `supabase/rollback/20261219650000_selbst_recht_1219_inverse.sql`.

## Le droit
`sonder.zwilling_selbst_einstellen` (rechte_katalog, Gruppe « Steuerung ») : « Stellt die Selbstständigkeit des Zwillings
ein (Stufe, Stopp, Rückgängig), liest die Fälle je Bereich und setzt die Ziele (Soll). Nie Lohn. » Semé UNE fois, 1:1 sur les
porteurs d'aujourd'hui : Geschäftsführung et Administrator ; `unentziehbar` : master. Réglable ensuite à l'écran des droits.

## Ce que fait la clé AN
* `zwilling_selbst_darf(uid)` = compte du bureau (`zwilling_konto_profile` non vide) ET le droit nommé (`hat_recht_fuer`).
* Cinq portes sur ce seul droit : `zwilling_selbststaendigkeit_lesen` (« darf »), `_setzen` (Stopp), `_zuruecknehmen`
  (Rückgängig), `v2_selbst_faelle` (Fälle), `zwilling_regler_soll_setzen` (Ziele). Tout autre compte : 42501.
* Le client ne change pas : il montre les gestes selon `darf` rendu par le serveur. Limite : le bouton « Soll setzen »
  suit `darf_regeln` (Regler, inchangé) — mêmes porteurs que la saat ; un droit donné à un autre profil ouvre la porte
  serveur des Ziele, pas encore ce bouton.

## Retour (Rückweg)
Mettre la clé sur AUS dans `app_config.read_from` : chaque porte juge comme hier, immédiatement. Pour retirer la
migration : l'inverse (corps d'avant à l'octet, fonctions neuves et droit retirés), clé AUS.

## Bancs
* `src/__tests__/audit-selbst-1219/selbst-recht-d1-pglite.test.js` (AUS d'hier porte par porte ; AN chefin + master ;
  le droit décide — donné, retiré ; l'inverse à l'octet).
