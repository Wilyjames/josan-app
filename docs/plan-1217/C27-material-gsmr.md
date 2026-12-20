# C27 — GSM-R → std-gmsr (PRIORITÉ 1, 18.12.2026)

Branche `reprise/c27-material-gsmr-1218` (depuis pose-1217-k 84201a787f).

## Livré
- `scripts/dispo/material-rattacher.mjs` : rattache les lignes `--von` (nom exact ou clé de comparaison) à `--artikel`
  (artikelId + nom de l'inventaire, précision gardée) ; `--ergaenzen=<bloc>:<jours>:<menge>` remet une ligne aux jours
  qui n'en portent pas ; `--kasten=<texte>` refuse un autre bloc. Patron de woche-ersetzen-tabellen : lecture
  plan_woche_lesen, essai sans `--anwenden`, sauvegarde fichier relue, akteur + trace à blanc, photo
  `backup:material-rattacher:<ts>` relue, plan_woche_schreiben (empreintes, Kasten par Kasten), copie KV (version),
  trace `plan_material_zugeordnet` (relue, secours), relecture, retour `--wiederherstellen=<ts> --anwenden`. Aucune cloche.
- `src/lib/materialGsmr1218.js` + `materialName.js` : clé `fix:material_gsmr_1218` (AUS) — AN : « Orange-GSMR » range
  sous la clé `gsmr` (import Excel futur). Fiche `docs/schalter/fix-material-gsmr-1218.md`. Manifeste + index régénérés.

## Preuves
- Banc `src/__tests__/c27-material-rattacher-pglite.test.js` : 6/6 UTC, 6/6 Europe/Berlin.
  Constat : plan_woche_schreiben juge Kasten par Kasten — un Kasten changé par un autre garde le sien ; l'outil le
  dit à la relecture (rc 1) et une relance finit.
- Staging, semaine de test 06.09-12.09.27 (Kasten R9-DUP-K1, compte de test master) : ajout 7 lignes rc 0, relance
  « rien à faire », retour depuis la photo rc 0, semaine revenue.
- Prod, essais SANS écriture : KW50 11 lignes « GSM-R » (10 déjà std-gmsr), KW51 19, KW52 0 + 7 ajouts bloc 4
  « Mühlberg · Infrago, 22:00 - 06:00 ».
- Photo prod `backup:woche-ersetzen:2026-12-18T19-06-02-890Z` (la 19-04-45-023Z n'existe pas) : bloc 4 portait
  « GSM-R » ×1 jours 0–6 ; la 19-09-02-142Z : bloc 4 vide.
