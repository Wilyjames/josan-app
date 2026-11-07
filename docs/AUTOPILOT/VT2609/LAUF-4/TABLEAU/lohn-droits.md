# Lot lohn-droits — LAUF 4 (B.lohndroits, PRIO 0)

Branche `coord/lohn-droits`, depuis a1f95e4a4 (à rebaser sur la prod du train 23).
Audit : coord/audit-lohn @ 9643f0321 (volet-droits.md) et @ 31057f91f (volet-reste.md).
Relecteur : C.aud-lohn. Migrations (NON posées ; la coordination pose, staging d'abord) :

| Migration | Point | Objet |
|---|---|---|
| 20261107152500_lohndroits_d1_monatsabschluss_projektion | L-D1 | spec `state:monatsabschluss` : + azkEinbehalten, ausgleich, bereitsAusgezahlt.jeMitarbeiter (betraege_lesen) ; bereitsAusgezahlt.brutto (summen_lesen) |
| 20261107152600_lohndroits_d2_monatsabschluesse_daten | L-D2 | **à poser AVANT la 1re clôture** : trigger qui retire les EUR par personne de `monatsabschluesse.daten` (+ reprise des lignes) |
| 20261107152700_lohndroits_d3_kraftstoff_konto | L-D3 | trigger `trg_17_lohndroits_kraftstoff_konto` : Gutschrift MA seulement = rebooking exact d'un Nachreichen |
| 20261107152800_lohndroits_d45_vorschuss_genehmigt | L-D4/L-D5 | `app_state_vorschuss_garde` : un Vorschuss décidé/retenu ne bouge plus sans le droit ; genehmigt → abgezogen = schreiben.lohn_abzuege |
| 20261107152900_lohndroits_d6_lohnabzug_monat_sperre | L-D6 | `lohnmonat_geschlossen()` + trigger : pas de retenue Kraftstoff nouvelle/déplacée/changée sur un mois clos |
| 20261107153000_lohndroits_d8_bueroabschluss_projektion | L-D8 | spec `state:bueroabschluss` : + ausgleich |
| 20261107153100_lohndroits_d9_datei_urteil_alte_form | L-D9 | `app_state_datei_urteil` depuis la D-2 de B.doku (115000) + l'ancienne forme sans drapeau |

| Date | Tête | État |
|---|---|---|
| 07.11.2026 | 3c49e0b8d | Bancs d'audit 9 rouges → verts (droits) + reste ①②②b verts ; témoins 31 ; mutants 33 SQL, 32 tués, 1 équivalent (D3-f). Voisins : bancs du miroir, de la Kraftstoff, des Anträge, des pièces, rechte/ ; Rückweg 27.10 adapté (ohneLD1). |
| 07.11.2026 | (ce commit) | RENDU — merge de la prod t23 dcccbfb32 (sans conflit, aucun objet commun) ; patch-id 232ddcf7a378 sur dcccbfb32. Bancs lot 106/106. Arbre t23 + droits-fuites ce17d6730 + 140300 + doku-d123 + lot : df/ + anrufen + audit 283/284 (zz-rv-t5 t4 : fichier d'une autre session), rechte/ 195/196 (rollen-inventar : r8Testkonten.js, rouge sur la prod), voisins 89/91 (2 w4 : mondes « sans df » sans 140300, verts sans df). Mutants 33 SQL : 32 tués, 1 équivalent. App.jsx 22520, non touché. |
| 07.11.2026 | (ce commit) | RENDU 2 (relecture A.rel-paie 20261106T234153Z-…-hcvl) — L-D45-T : Vorschuss par l'ancien OU le nouveau typ, typ et montant d'un genehmigt réservés ; L-D6-R : mois clos = ni retrait ni passage vers/depuis storniert (vorgeschlagen → bestaetigt reste) ; lohnmonat_geschlossen(p_monat, p_vor) pour demo:. Bancs rel-paie 7/7 (rouges sur c3af610d6), rel-paie + lot 106/106 ; mutants +8 : 7 tués, R45-c équivalent (projection). Merge de f05ae3cac. Voisins Anträge/Kraftstoff 34/34 ; df/ + anrufen + audit 298/299 (zz-rv-t5 t4). |
| 07.11.2026 | (ce commit) | RENDU 3 (rejeu C.aud-lohn, verdict 043912Z) — L-D6-R : si `lohnabzuege` n'est plus un tableau (clé ôtée, null, objet), refus dès que l'ancienne liste porte un mois clos. Banc juge rejeu-ld6-liste-weg 6/6 (2/6 sur c3910b217), rel-paie + lot 112/112 ; mutants RW-a tué, RW-b équivalent (le contrôle « sort de la liste » refuse aussi). Fusion + droits-fuites-t23 91bd8d7e3 + d772bf88e : df/ + anrufen + audit + rel-paie 304/305 (zz-rv-t5 t4) ; voisins Kraftstoff 28/28. |
